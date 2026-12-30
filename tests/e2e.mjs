// Loads the extension into a throwaway headless Brave profile per language and drives
// the real YouTube page and the real popup. Needs network; override the browser with BROWSER.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const EXT = resolve(import.meta.dirname, '../extension');
const ID = [...createHash('sha256').update(EXT).digest('hex').slice(0, 32)]
  .map((c) => String.fromCharCode(97 + parseInt(c, 16))).join('');
const SHOTS = process.env.SHOTS;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function until(what, fn, timeout = 25000) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    try { last = await fn(); if (last) return last; } catch (e) { last = e; }
    await sleep(100);
  }
  throw new Error(`timeout: ${what} (last: ${last})`);
}

async function run(lang, port, label, hint) {
  const profile = mkdtempSync(join(tmpdir(), 'natural-volume-'));
  const browser = spawn(process.env.BROWSER ?? 'brave', [
    '--headless=new', '--mute-audio', '--no-first-run', `--user-data-dir=${profile}`,
    `--remote-debugging-port=${port}`, `--lang=${lang}`, `--load-extension=${EXT}`,
    '--disable-features=DisableLoadExtensionCommandLineSwitch', 'about:blank',
  ], { stdio: 'ignore', env: { ...process.env, LANGUAGE: lang } });
  const open = async (url) => {
    const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' })).json();
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => { ws.onopen = r; });
    let id = 0; const pending = {};
    ws.onmessage = ({ data }) => { const m = JSON.parse(data); pending[m.id]?.(m); };
    const cdp = (method, params = {}) => new Promise((res, rej) => {
      pending[++id] = (m) => (m.error ? rej(new Error(m.error.message)) : res(m.result));
      ws.send(JSON.stringify({ id, method, params }));
    });
    const js = async (expression, contextId) => {
      const r = await cdp('Runtime.evaluate', { expression, contextId, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description);
      return r.result.value;
    };
    return { cdp, js };
  };
  try {
    await until('browser', () => fetch(`http://127.0.0.1:${port}/json/version`));
    const yt = await open('https://www.youtube.com/watch?v=jNQXAC9IVRw');
    await until('player', () => yt.js("!!document.querySelector('#movie_player video') && typeof document.querySelector('#movie_player').getVolume === 'function'"));
    await until('settings', () => yt.js('document.documentElement.dataset.naturalVolume'));
    // An isolated world has an untouched prototype, so it sees the real element volume.
    const { frameTree } = await yt.cdp('Page.getFrameTree');
    const { executionContextId } = await yt.cdp('Page.createIsolatedWorld', { frameId: frameTree.frame.id });
    const real = () => yt.js("document.querySelector('#movie_player video').volume", executionContextId);
    const expectReal = async (what, value) => {
      let got;
      await until(what, async () => { got = await real(); return Math.abs(got - value) < 0.002; }, 4000)
        .catch(() => assert.fail(`${lang} ${what}: expected ${value}, got ${got}`));
      console.log(`ok ${lang} ${what}: ${got.toFixed(4)}`);
    };
    const set = (n) => yt.js(`document.querySelector('#movie_player').setVolume(${n})`);

    await set(50);
    await expectReal('slider 50, exponent 3', 0.125);
    assert.equal(await yt.js("document.querySelector('#movie_player video').volume"), 0.5);

    await set(100);
    await yt.cdp('Page.bringToFront');
    await until('arrow key', async () => {
      await yt.js("document.querySelector('#movie_player').focus()");
      for (const type of ['rawKeyDown', 'keyUp']) {
        await yt.cdp('Input.dispatchKeyEvent', { type, key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
      }
      await sleep(300);
      return await yt.js("document.querySelector('#movie_player').getVolume()") < 100;
    });
    await expectReal('arrow down', (await yt.js("document.querySelector('#movie_player').getVolume()") / 100) ** 3);

    await set(50);
    const popup = await open(`chrome-extension://${ID}/popup.html`);
    await until('popup', () => popup.js("document.getElementById('hint')?.textContent"));
    assert.equal(await popup.js("document.querySelector('[data-i18n=enabled]').textContent"), label);
    assert.equal(await popup.js("document.getElementById('hint').textContent"), hint);
    if (SHOTS) {
      mkdirSync(SHOTS, { recursive: true });
      await popup.cdp('Emulation.setDeviceMetricsOverride', { width: 292, height: 190, deviceScaleFactor: 2, mobile: false });
      const { data } = await popup.cdp('Page.captureScreenshot');
      writeFileSync(join(SHOTS, `popup-${lang}.png`), Buffer.from(data, 'base64'));
    }
    await popup.js("document.getElementById('enabled').click()");
    await expectReal('switched off', 0.5);
    await popup.js("document.getElementById('enabled').click()");
    await expectReal('switched on', 0.125);
    await popup.js("{ const e = document.getElementById('exponent'); e.value = 2; e.dispatchEvent(new Event('input')); }");
    await expectReal('exponent 2', 0.25);
    await yt.cdp('Page.reload');
    await until('reload', () => yt.js("document.documentElement.dataset.naturalVolume === '2'"));
    console.log(`ok ${lang} exponent survives reload`);
  } finally {
    const gone = new Promise((r) => { browser.on('exit', r); });
    browser.kill();
    await gone;
    rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}

const results = await Promise.allSettled([
  run('cs', 9391, 'Přirozená hlasitost', 'Posuvník na 50 % ztiší zvuk o 18 dB.'),
  run('en', 9392, 'Natural volume', 'The slider at 50% lowers the sound by 18 dB.'),
]);
for (const r of results) if (r.status === 'rejected') { console.error(r.reason.message); process.exitCode = 1; }
