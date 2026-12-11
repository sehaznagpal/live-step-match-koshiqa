// A tiny headless-Chrome driver over the DevTools protocol, so the checks need no extra packages.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const CHROME = process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function openBrowser() {
  const profile = mkdtempSync(join(tmpdir(), 'step-match-'));
  const chrome = spawn(CHROME, [
    '--headless=new',
    '--remote-debugging-port=0',
    '--hide-scrollbars',
    '--no-first-run',
    `--user-data-dir=${profile}`,
    'about:blank',
  ]);
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !existsSync(portFile); i += 1) await sleep(100);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  const targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
  const socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let id = 0;
  const waiting = new Map();
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    const pending = waiting.get(message.id);
    if (!pending) return;
    waiting.delete(message.id);
    if (message.error) pending.reject(new Error(message.error.message));
    else pending.resolve(message.result);
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      id += 1;
      waiting.set(id, { resolve, reject });
      socket.send(JSON.stringify({ id, method, params }));
    });

  /** Runs an expression in the page and returns its value. */
  const run = async (expression) => {
    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };

  const size = (width, height, scale = 1) =>
    send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false });

  const goto = async (url) => {
    await send('Page.navigate', { url });
    await sleep(400);
    await run('document.fonts.ready.then(() => true)');
  };

  const close = async () => {
    socket.close();
    const exited = new Promise((resolve) => chrome.once('exit', resolve));
    chrome.kill();
    await exited;
    // Chrome's helpers can still be writing for a moment after it exits.
    rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  };

  await send('Page.enable');
  return { send, run, size, goto, close };
}

/** Clicks by CSS selector, or by exact button text when it starts with "text=". */
export const click = (page, target, index = 0) =>
  page.run(`(() => {
    const t = ${JSON.stringify(target)};
    const all = t.startsWith('text=')
      ? [...document.querySelectorAll('button')].filter((b) => b.textContent.trim() === t.slice(5))
      : [...document.querySelectorAll(t)];
    if (!all[${index}]) throw new Error('Nothing to click for ' + t);
    all[${index}].click();
    return true;
  })()`);
