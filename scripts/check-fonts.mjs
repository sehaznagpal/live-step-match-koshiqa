import { createServer } from 'vite';
import { click, openBrowser, sleep } from './browser.mjs';

const ASKED = ['Excon', 'Helvetica Neue'];

const DRAWN = /^(Excon( Variable)?|Helvetica Neue|Helvetica|Arial)$/;

const HEADINGS = [
  '.top-bar h1', '.overview-header h3', '.shoes-header h3', '.sheet-title h2', '.takeover-line',
  '.count-badge',
  '.hour-row > span:not(:first-child)', '.shoe-button-label', '.tab-count',
  '.score', '.lead-pill strong', '.summary-header > span:first-child', '.stat > .side-you',
  '.stat > .side-opp', '.info-title h2', '.info-term strong', '.info-figure', '.info-part strong', '.info-total strong',
  '.info-fraction b', '.info-formula strong', '.info-sum > b', '.info-total-pill strong', '.shoe-pill > span',
].join(',');

const server = await createServer({ server: { port: 0 }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls.local[0];
const page = await openBrowser();
const failures = [];
const summary = new Map();
const faces = new Map();
let checked = 0;

async function check(state) {
  const texts = await page.run(`(() => {
    const shown = (el) => {
      for (let e = el; e; e = e.parentElement) {
        const s = getComputedStyle(e);
        if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
      }
      return el.getClientRects().length > 0;
    };
    document.querySelectorAll('[data-font-check]').forEach((el) => el.removeAttribute('data-font-check'));
    return [...document.body.querySelectorAll('*')]
      .filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && shown(el))
      .map((el, i) => {
        el.setAttribute('data-font-check', i);
        return {
          text: [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(),
          family: getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g, '').trim(),
          heading: el.closest(${JSON.stringify(HEADINGS)}) !== null,
        };
      });
  })()`);
  const { root } = await page.send('DOM.getDocument', { depth: -1 });
  const { nodeIds } = await page.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-font-check]' });
  const order = await page.run(`[...document.querySelectorAll('[data-font-check]')].map((el) => Number(el.dataset.fontCheck))`);

  for (let n = 0; n < nodeIds.length; n += 1) {
    const item = texts[order[n]];
    const { fonts } = await page.send('CSS.getPlatformFontsForNode', { nodeId: nodeIds[n] });
    const drawn = fonts.map((f) => f.familyName);
    checked += 1;
    for (const face of drawn) faces.set(face, (faces.get(face) ?? 0) + 1);
    const key = `${item.family} → ${drawn.join(' + ') || 'nothing drawn'}`;
    summary.set(key, (summary.get(key) ?? 0) + 1);
    const why = !ASKED.includes(item.family)
      ? `asks for ${item.family}`
      : drawn.some((face) => !DRAWN.test(face))
        ? `drawn in ${drawn.join(', ')}`
        : item.heading && item.family !== 'Excon'
          ? 'is a heading or number but does not ask for Excon'
          : null;
    if (why) failures.push(`${state}: "${item.text}" ${why}`);
  }
}

const press = async (target, wait = 900, index = 0) => {
  await click(page, target, index);
  await sleep(wait);
};

try {
  await page.size(1100, 884);
  await page.send('DOM.enable');
  await page.send('CSS.enable');

  await page.goto(base);
  await page.run('localStorage.removeItem("step-match:tip")');
  await page.goto(base);
  await sleep(2800);
  await check('Default + Torty tip');

  await press('.shoe-button');
  await check('Shoe sheet');
  await press('[role=tab]', 700, 1);
  await check('Shoe sheet, Saksham');
  await press('[role=tab]', 700, 0);
  await page.goto(base);
  await sleep(2500);
  await press('text=+50 for Saksham', 2200);
  await check('Saksham jump');
  for (const [name, opener, expands] of [
    ['Your steps', '[aria-label^="Your Steps"]', false],
    ['Your Match Points', '[aria-label^="Your"][aria-label$="Open the points breakdown"]', true],
    ['Spread Score', '[aria-label^="Your Spread score"]', false],
    ["Saksham's Match Points", '[aria-label^="Saksham\'s"][aria-label$="Open the points breakdown"]', true],
  ]) {
    await press(opener, 1600);
    await check(`${name} sheet`);
    if (expands) {
      await press('.info-toggle', 1600);
      await check(`${name} calculation`);
    }
    await press('.info-done', 900);
  }
  await press('[aria-label=Gift]', 1200);
  await check('Booster Card sheet');

  const excon = await page.run(`({
    check: document.fonts.check('700 16px Excon') && document.fonts.check('500 16px Excon'),
    loaded: [...document.fonts].some((f) => f.family.replace(/["']/g, '') === 'Excon' && f.status === 'loaded'),
  })`);
  if (!excon.check || !excon.loaded) failures.push('Excon did not load');

  console.log(`Excon loaded: ${excon.loaded}; fonts.check 500 and 700: ${excon.check}`);
  console.log(`Checked ${checked} text elements. Asked for → drawn in (elements):`);
  for (const [key, count] of [...summary].sort()) console.log(`  ${key}  (${count})`);
  console.log(`Faces that drew any text: ${[...faces.keys()].sort().join(', ')}`);
  if (failures.length) {
    console.log(`\nFAIL (${failures.length})`);
    for (const line of [...new Set(failures)].slice(0, 60)) console.log(`  ${line}`);
    process.exitCode = 1;
  } else console.log('\nPASS');
} finally {
  await page.close();
  await server.close();
}
