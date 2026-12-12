// Walks every visible piece of text in both versions and every state, and fails if
// anything asks for, or is drawn in, a face other than Excon or Helvetica Neue.
// Run: npm run check:fonts   (needs Google Chrome; set CHROME_PATH if it lives elsewhere)
import { createServer } from 'vite';
import { click, openBrowser, sleep } from './browser.mjs';

const ASKED = ['Excon', 'Helvetica Neue'];
/** What may actually draw the text. Helvetica and Arial only stand in for Helvetica Neue. */
const DRAWN = /^(Excon( Variable)?|Helvetica Neue|Helvetica|Arial)$/;
/** Headings, numbers and scores: these must ask for Excon. */
const HEADINGS = [
  '.top-bar h1', '.overview-header h3', '.shoes-header h3', '.sheet-title h2', '.takeover-title',
  '.score-points', '.stat-chip', '.compact-player', '.gap-pill', '.gap-text strong', '.count-badge',
  '.hour-row > span:not(:first-child)', '.shoe-button-label', '.tab-count',
  '.v3-score', '.v3-lead-pill strong', '.v3-summary-header > span:first-child', '.v3-stat > .side-you',
  '.v3-stat > .side-opp', '.info-title h2', '.info-term strong', '.info-figure', '.info-part strong', '.info-total strong',
  '.info-fraction b', '.info-formula strong', '.info-sum > b', '.info-total-pill strong', '.v3-shoe-pill > span',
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

  for (const version of ['2', '3']) {
    const name = `v${version}`;
    await page.goto(`${base}?v=${version}`);
    await page.run('localStorage.removeItem("step-match:v3-tip")');
    await page.goto(`${base}?v=${version}`);
    await sleep(2800);
    await check(`${name} Default${version === '3' ? ' + Torty tip' : ' (Torty tip)'}`);

    await press('.shoe-button');
    await check(`${name} Shoe sheet`);
    await press('[role=tab]', 700, 1);
    await check(`${name} Shoe sheet, Saksham`);
    await press('[role=tab]', 700, 0);
    await press('text=Use');
    await check(`${name} Pick a slot`);
    await click(page, '.button-primary');
    await sleep(650);
    await check(`${name} 2× takeover`);
    await sleep(2200);
    await check(`${name} 2× live`);
    await sleep(2600);
    await check(`${name} 2× live, other label`);

    await press('.swipe-hint', 1800);
    await press('.breakdown-toggle');
    await check(`${name} Scrolled + hourly breakdown`);
    await press('.shoes-header button', 700, 1);
    await check(`${name} 2× Shoes, Saksham`);

    if (version === '3') {
      await page.goto(`${base}?v=3`);
      await sleep(2500);
      await press('[aria-label=Refresh]', 1500);
      await press('[aria-label=Refresh]', 2200);
      await check('v3 Lead changed');
      for (const [name, opener, expands] of [
        ['Your steps', '[aria-label^="Your Steps"]', false],
        ['Your Match Points', 'text=How points work', true],
        ['Spread Score', '[aria-label^="Your Spread score"]', false],
        ["Saksham's Match Points", '[aria-label^="Saksham\'s Steps"]', true],
      ]) {
        await press(opener, 1600);
        await check(`v3 ${name} sheet`);
        if (expands) {
          await press('.info-toggle', 1600);
          await check(`v3 ${name} calculation`);
        }
        await press('.info-done', 900);
      }
      await press('text=Booster Card', 1200);
      await check('v3 Booster Card sheet');
    }
  }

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
