// Dev tool: screenshot the site in headless Chrome via the DevTools protocol.
// Usage: node tools/shot.mjs --out /tmp/shots --w 1440 --h 900 --sections top,realm,about [--mobile] [--wait 1500] [--reduced] [--eval 'js to run before each shot']
// Prints console errors / exceptions so visual reviews also catch runtime bugs.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, arr) => {
    if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
    return acc;
  }, [])
);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const url = args.url || `file://${root}/index.html?shot`;
const out = args.out || '/tmp/shots';
const W = +args.w || 1440, H = +args.h || 900;
const wait = +args.wait || 1500;
const sections = (args.sections || 'top').split(',');
const prefix = args.prefix || `${W}x${H}`;
mkdirSync(out, { recursive: true });

const chrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const port = 9300 + Math.floor(Math.random() * 500);
const prof = `${out}/.chrome-${port}`;
const proc = spawn(chrome, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let wsUrl;
for (let i = 0; i < 60; i++) {
  try {
    const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
    const page = list.find((t) => t.type === 'page');
    if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
  } catch {}
  await sleep(150);
}
if (!wsUrl) { console.error('no chrome'); proc.kill(); process.exit(1); }
const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  else if (msg.method) events.push(msg);
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Runtime.enable');
await send('Page.enable');
await send('Log.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: !!args.mobile });
if (args.reduced) await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
await send('Page.navigate', { url });
await sleep(wait + 1200);

const evalJS = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

for (const s of sections) {
  if (s === 'full') {
    const hgt = await evalJS('document.documentElement.scrollHeight');
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: Math.min(hgt, 16000), deviceScaleFactor: 1, mobile: !!args.mobile });
    await sleep(wait);
    const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 });
    writeFileSync(`${out}/${prefix}-full.jpg`, Buffer.from(r.result.data, 'base64'));
    await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: !!args.mobile });
    continue;
  }
  const [sid, off] = s.split('@');
  await evalJS(`(function(){const e=document.getElementById('${sid}'); if(!e) return; window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY + ${+off || 0});})()`);
  if (args.eval) await evalJS(args.eval);
  await sleep(wait);
  const r = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(`${out}/${prefix}-${sid}${off ? '-' + off : ''}.png`, Buffer.from(r.result.data, 'base64'));
}

const errs = events.filter((e) => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(e.params.type)) || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'));
for (const e of errs) {
  if (e.method === 'Runtime.exceptionThrown') console.log('EXCEPTION', e.params.exceptionDetails.exception?.description || e.params.exceptionDetails.text, e.params.exceptionDetails.url || '', e.params.exceptionDetails.lineNumber);
  else if (e.method === 'Log.entryAdded') console.log('LOG', e.params.entry.text, e.params.entry.url || '');
  else console.log('CONSOLE', e.params.args.map((a) => a.value ?? a.description).join(' '));
}
console.log('done', sections.join(','), '->', out);
ws.close();
proc.kill();
