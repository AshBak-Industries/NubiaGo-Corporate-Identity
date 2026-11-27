/**
 * Export-parity check for the kit grey palette.
 *
 * Artboard exports render from the live DOM, so any change to a mapped grey
 * value silently changes published PNG/PDF pixels. This probes what every
 * grey step actually resolves to under each brand and compares it with the
 * value it had before the layout plan started (commit 8c2e23f~1).
 *
 *   node scripts/export-parity.mjs
 *
 * Exit code 1 means at least one grey moved, so exports are no longer frozen.
 */
import { chromium } from 'playwright';

const BASE = process.env.KIT_BASE_URL || 'http://localhost:5173';
const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700'];
const PREFIXES = [
  ['text', 'color'],
  ['bg', 'backgroundColor'],
  ['border', 'borderTopColor']
];

// Rendered before the plan: brand vars for 50/200/500/700, and Tailwind's own
// grey for 100/300/400/600, which the config did not map at all.
const EXPECTED = {
  ashbak: {
    50: '#FFFFFF',
    100: '#F3F4F6',
    200: '#E5E5E5',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#737373',
    600: '#4B5563',
    700: '#111112'
  },
  nubiago: {
    50: '#FAFAFA',
    100: '#F3F4F6',
    200: '#E5E5E5',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#737373',
    600: '#4B5563',
    700: '#1A1A1A'
  }
};

const toHex = (value) => {
  const m = value.match(/rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/);
  if (!m) return value.trim().toUpperCase();
  return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase()}`;
};

const browser = await chromium.launch({ headless: true });
let failures = 0;
let checked = 0;
let unused = 0;

for (const brand of ['nubiago', 'ashbak']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.addInitScript((b) => {
    localStorage.setItem('brand-settings', JSON.stringify({ brand: b, company: {} }));
  }, brand);
  await page.goto(`${BASE}/brand-system`, { waitUntil: 'networkidle', timeout: 90000 });
  await page.waitForSelector('h1');

  // Only measure utilities Tailwind actually emitted: a class no source file
  // uses has no rule, and probing it would report inheritance, not the palette.
  const probe = await page.evaluate(
    ({ steps, prefixes }) => {
      const emitted = new Set();
      const walk = (rules) => {
        for (const rule of rules || []) {
          if (rule.cssRules) walk(rule.cssRules);
          if (!rule.selectorText) continue;
          for (const cls of rule.selectorText.split(',')) emitted.add(cls.trim().replace(/^\./, ''));
        }
      };
      for (const sheet of document.styleSheets) {
        try {
          walk(sheet.cssRules);
        } catch {
          /* cross-origin sheet */
        }
      }
      const out = {};
      for (const step of steps) {
        for (const [prefix, prop] of prefixes) {
          const name = `${prefix}-gray-${step}`;
          if (!emitted.has(name)) continue;
          const el = document.createElement('div');
          el.className = name;
          document.body.appendChild(el);
          out[step] = { value: getComputedStyle(el)[prop], via: name };
          el.remove();
          break;
        }
      }
      return { out, theme: document.body.className };
    },
    { steps: STEPS, prefixes: PREFIXES }
  );

  const rows = STEPS.map((step) => {
    const hit = probe.out[step];
    if (!hit) {
      unused += 1;
      return `  --   gray-${step.padEnd(3)} no utility emitted (unused in source)`;
    }
    const actual = toHex(hit.value);
    const expected = EXPECTED[brand][step].toUpperCase();
    const ok = actual === expected;
    checked += 1;
    if (!ok) failures += 1;
    return `  ${ok ? 'ok  ' : 'DIFF'} gray-${step.padEnd(3)} ${actual} via .${hit.via}${
      ok ? '' : `   expected ${expected}`
    }`;
  });

  console.log(`${brand} (body.${probe.theme || 'no theme class'})`);
  console.log(rows.join('\n'));
  await page.close();
}

await browser.close();
console.log(
  `\n${checked} grey steps measured · ${failures} drift${failures === 1 ? '' : 's'} · ${unused} unused utilities`
);
process.exit(failures === 0 ? 0 : 1);
