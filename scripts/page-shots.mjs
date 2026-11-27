/**
 * Page-level layout capture + measurement for the NubiaGo / AshBak identity kit.
 * Complements scripts/visual-smoke.mjs, which only covers Storybook stories.
 *
 * Usage:
 *   node scripts/page-shots.mjs <label>            # both brands, all routes
 *   node scripts/page-shots.mjs <label> --shots=0  # measurements only, no PNGs
 *
 * Writes artifacts/layout/<label>/*.png and artifacts/layout/<label>/report.json
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const label = process.argv[2];
if (!label) {
  console.error('Usage: node scripts/page-shots.mjs <label> [--shots=0]');
  process.exit(1);
}
const wantShots = !process.argv.includes('--shots=0');
const outDir = join(root, 'artifacts', 'layout', label);
mkdirSync(outDir, { recursive: true });

const BASE = process.env.KIT_BASE_URL || 'http://localhost:5173';
const ROUTES = [
  ['brand-system', '/brand-system'],
  ['letterhead', '/letterhead'],
  ['email', '/email'],
  ['presentation', '/presentation'],
  ['commercial', '/commercial'],
  ['business-card', '/business-card'],
  ['document-covers', '/document-covers'],
  ['catalogue', '/catalogue'],
  ['reports', '/reports'],
  ['digital', '/digital'],
  ['assets', '/assets'],
  ['business-plan', '/business-plan']
];
const BRANDS = ['nubiago', 'ashbak'];

/** /business-plan is AshBak-only; BusinessPlan.tsx redirects it away for NubiaGo. */
const routesFor = (brand) =>
  brand === 'nubiago' ? ROUTES.filter(([name]) => name !== 'business-plan') : ROUTES;

/** Force LazyMount sections to realise before the screenshot. */
async function revealAll(page) {
  await page.evaluate(async () => {
    const step = window.innerHeight * 0.8;
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 90));
    }
    window.scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 250));
  });
}

async function measure(page) {
  return page.evaluate(() => {
    const card = document.querySelector('#kit-main > div');
    const main = document.querySelector('#kit-main');
    if (!main || !card) return { error: 'kit-main not found' };
    const cs = (el) => getComputedStyle(el);
    const px = (v) => Math.round(parseFloat(v) || 0);

    // Every distinct gray-* utility actually used in kit chrome, and whether it
    // resolves to a brand var or leaks to Tailwind's default palette.
    const brandGrays = new Set(['50', '100', '200', '300', '400', '500', '600', '700']);
    const leaked = new Set();
    for (const el of document.querySelectorAll('#kit-main *')) {
      for (const cls of el.classList) {
        const m = cls.match(/^(?:text|border|bg)-gray-(\d+)$/);
        if (m && !brandGrays.has(m[1])) leaked.add(cls);
      }
    }

    const groups = [...card.children]
      .filter((el) => el.tagName !== 'SCRIPT')
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        cls: [...el.classList].filter((c) => /^mb-/.test(c)).join(' ') || '-',
        mb: px(cs(el).marginBottom)
      }));

    const mbs = groups.map((g) => g.mb).filter((v) => v > 0);
    return {
      contentWidth: px(card.clientWidth - parseFloat(cs(card).paddingLeft) - parseFloat(cs(card).paddingRight)),
      mainPadX: px(cs(main).paddingLeft),
      cardPadX: px(cs(card).paddingLeft),
      mbValues: [...new Set(groups.map((g) => g.mb))].sort((a, b) => a - b),
      mbDistinct: new Set(mbs).size,
      mbSpread: mbs.length ? Math.max(...mbs) - Math.min(...mbs) : 0,
      leakedGrayClasses: [...leaked].sort(),
      groups
    };
  });
}

// Localhost-only noise: dev-tooling and print artifacts, never kit code.
const IGNORED_REQUEST = /\/(node_modules|@vite|__repl|@react-refresh)\//;

async function collectRuntime(page) {
  const state = { console: [], pageError: [], request: [] };
  page.on('console', (msg) => {
    if (msg.type() === 'error') state.console.push(msg.text());
  });
  page.on('pageerror', (err) => state.pageError.push(String(err && err.message ? err : err)));
  page.on('requestfailed', (req) => {
    if (!IGNORED_REQUEST.test(req.url())) state.request.push(`${req.url()} — ${req.failure()?.errorText ?? 'failed'}`);
  });
  return state;
}

function resetRuntime(state) {
  state.console.length = 0;
  state.pageError.length = 0;
  state.request.length = 0;
}

const report = { label, base: BASE, capturedAt: new Date().toISOString(), pages: {} };
const browser = await chromium.launch();

for (const brand of BRANDS) {
  const context = await browser.newContext({ viewport: { width: 1512, height: 1000 }, deviceScaleFactor: 1 });
  await context.addInitScript(
    ([b]) => {
      // Runs in every frame. The email previews are sandboxed srcdoc iframes with
      // an opaque origin, where any storage access throws — only the top document
      // needs the brand setting.
      if (window.top !== window) return;
      window.localStorage.setItem('brand-settings', JSON.stringify({ brand: b, company: {} }));
    },
    [brand]
  );
  const page = await context.newPage();
  const runtime = await collectRuntime(page);

  for (const [name, path] of routesFor(brand)) {
    const key = `${brand}/${name}`;
    resetRuntime(runtime);
    try {
      await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle', timeout: 45000 });
      await revealAll(page);
      const m = await measure(page);
      m.runtime = {
        console: [...new Set(runtime.console)],
        pageError: [...new Set(runtime.pageError)],
        request: [...new Set(runtime.request)]
      };
      report.pages[key] = m;
      const mbInfo =
        `content=${m.contentWidth}px mbDistinct=${m.mbDistinct} mbSpread=${m.mbSpread}px ` +
        `leakedGray=${m.leakedGrayClasses.length} runtime=${m.runtime.pageError.length + m.runtime.console.length}/${m.runtime.request.length}`;
      if (wantShots) {
        const file = join(outDir, `${brand}-${name}.png`);
        await page.screenshot({ path: file, fullPage: true });
        console.log(`OK   ${key.padEnd(26)} ${mbInfo}`);
      } else {
        console.log(`MEAS ${key.padEnd(26)} ${mbInfo}`);
      }
    } catch (err) {
      report.pages[key] = { error: String(err && err.message ? err.message : err) };
      console.log(`FAIL ${key.padEnd(26)} ${report.pages[key].error.slice(0, 90)}`);
    }
  }
  await context.close();
}

await browser.close();
writeFileSync(join(outDir, 'report.json'), JSON.stringify(report, null, 2));

const ok = Object.values(report.pages).filter((p) => !p.error);
const leaks = new Set(ok.flatMap((p) => p.leakedGrayClasses || []));
console.log(
  `\n${ok.length}/${Object.keys(report.pages).length} pages measured · ` +
    `median content width ${ok.length ? ok.map((p) => p.contentWidth).sort((a, b) => a - b)[Math.floor(ok.length / 2)] : '?'}px · ` +
    `${leaks.size} leaked gray classes`
);
console.log(`report: ${join(outDir, 'report.json')}`);

// Gate: kit chrome margins must come from the spacing scale, no raw gray
// utility may leak into chrome, and every route must render.
const SCALE = new Set([4, 8, 12, 16, 24, 32, 48, 64]);
const offScale = Object.entries(report.pages)
  .filter(([, p]) => !p.error)
  .flatMap(([key, p]) =>
    (p.mbValues || [])
      .map(Number)
      .filter((v) => v !== 0 && !SCALE.has(v))
      .map((v) => `${key}: ${v}px`)
  );
const failed = Object.entries(report.pages).filter(([, p]) => p.error);
// Gate: a route must load with no thrown error, console error or failed request.
const runtimeFaults = Object.entries(report.pages)
  .filter(([, p]) => !p.error)
  .flatMap(([key, p]) =>
    [...(p.runtime?.pageError || []), ...(p.runtime?.console || []), ...(p.runtime?.request || [])].map(
      (msg) => `${key}: ${String(msg).replace(/\s+/g, ' ').slice(0, 150)}`
    )
  );
for (const [key, p] of failed) console.log(`FAIL ${key} — ${String(p.error).slice(0, 90)}`);
for (const note of offScale) console.log(`OFF-SCALE ${note}`);
for (const leak of leaks) console.log(`LEAK ${leak}`);
for (const fault of runtimeFaults) console.log(`RUNTIME ${fault}`);

const summary =
  `\nlayout gate: ${failed.length} failed · ${offScale.length} off-scale margins · ${leaks.size} leaked gray` +
  ` classes · ${runtimeFaults.length} runtime faults`;
if (failed.length || offScale.length || leaks.size || runtimeFaults.length) {
  console.error(summary);
  process.exit(1);
}
console.log('layout gate: pass');
