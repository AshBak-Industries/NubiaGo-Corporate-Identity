# Layout / Spacing / Organisation Improvement Plan — 2026-11-27

Scope: kit chrome across all 12 routed pages, both brands (NubiaGo + AshBak).

## Decisions locked (2026-11-27)

1. **One shared layout, token-themed.** No brand-specific layout variants. AshBak vs NubiaGo differ only through existing CSS vars.
2. **Kit chrome only — artboards untouched.** Nothing inside `[data-artboard]`, `[data-bp-page]`, or the artboard JSX changes. Export output stays byte-identical; no re-baseline of the A4 300dpi specs.
3. **Foundation first, then pages.**

## Baseline measured today

Repo: 90 source files, 18,039 lines, 12 routed pages (+4 `.stories.tsx`, +`DigitalSocial.tsx` which is a section imported by [src/pages/Digital.tsx:24](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/pages/Digital.tsx#L24)).

| Problem | Measurement |
|---|---|
| Competing "space after block" values | 8 distinct `mb-*` in pages: `mb-10`×11, `mb-8`×6, `mb-14`×6, `mb-6`×3, `mb-4`×3, `mb-2`×3, `mb-3`×2, `mb-12`×2 |
| Inconsistent gutters | 19 distinct `gap-*`: `gap-2`×45, `gap-3`×30, `gap-1.5`×23, `gap-8`×22, `gap-6`×22, `gap-4`×18, `gap-10`×14, `gap-px`×9, +11 more |
| No type scale | 35 distinct arbitrary `text-[Npx]` values in pages, from `text-[7.5px]` to `text-[140px]` |
| Theme leakage into AshBak | 18 `gray-*` uses resolve to Tailwind defaults, not brand vars: `gray-600`×8, `gray-400`×4, `gray-100`×3, `gray-300`×3. Config defines only 700/500/200/50 |
| Documented scale is decorative | [src/pages/BrandSystem.tsx:41-50](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/pages/BrandSystem.tsx#L41-L50) renders a 4/8/12/16/24/32/48/64 scale labelled "8 px base · consistent multiples", but [tailwind.config.js](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/tailwind.config.js) has **no `spacing` extension** enforcing it |

### Structural defects

- **Double padding.** [AppShell.tsx:163-169](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/layout/AppShell.tsx#L163-L169): `main` is `max-w-[1220px] lg:px-12` (48px) and wraps a card that is also `lg:px-10` (40px) → **88px lost per side** at desktop before content starts.
- **Duplicated nav metadata.** All 12 pages hardcode `code="NN"` + `folder="NN_X"` in `PageHeader`, re-stating what [src/data/navigation.ts](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/data/navigation.ts) already owns. 24 literals to drift.
- **Duplicated palette.** [index.css:36-49](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/index.css#L36-L49) `:root` and [index.css:66-79](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/index.css#L66-L79) `.nubiago-theme` repeat 12 vars, and `--brand-gray-700` **disagrees**: `#111112` vs `#1A1A1A`.
- **Brand switcher bypasses context.** [AppShell.tsx:18-22](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/layout/AppShell.tsx#L18-L22) and again at [AppShell.tsx:115-121](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/layout/AppShell.tsx#L115-L121) write `localStorage` + `window.location.reload()` instead of calling the existing `switchBrand()` at [brand-context.tsx:106](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/lib/brand-context.tsx#L106). Also silently discards company edits by forcing `company: {}`.
- **Parallel primitive sets.** Business plan built its own [PlanChrome.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/business-plan/PlanChrome.tsx) (`BP_PAD = 44`, `MetricStrip`, `PanelGrid`, `SectionRule`) while stationery uses [DocumentChrome.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/documents/DocumentChrome.tsx) (`MARGIN = 64`) — two vocabularies for one job.
- **Primitives under-adopted.** ~90 `<AssetFrame>` / ~83 `GroupLabel` uses overall, but [Presentation.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/pages/Presentation.tsx) (473 lines) uses 1 of each, [DocumentCovers.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/pages/DocumentCovers.tsx) (315 lines) uses 1 `AssetFrame`, and [Reports.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/pages/Reports.tsx) hand-rolls 2 raw `<section>`s.

### Build-on list (do not reinvent)

`PageHeader` + `GroupLabel` ([ui/PageHeader.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/ui/PageHeader.tsx)), `AssetFrame` ([ui/AssetFrame.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/ui/AssetFrame.tsx)), `SectionTabs`/`TabPanel` ([ui/SectionTabs.tsx](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/ui/SectionTabs.tsx)), `LazyMount`, `button`, `badge`.

## Hard constraint

The scale-to-fit wrapper in [AssetFrame.tsx:49-66](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/ui/AssetFrame.tsx#L49-L66) and the `transform: scale()` at [AssetFrame.tsx:173-181](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/components/ui/AssetFrame.tsx#L173-L181) are preview-only; exports render from the unscaled artboard. Layout edits must stay **outside** `.asset-scale`/`[data-artboard]`. The print rules at [index.css:127-150](file:///C:/Users/5S%20Otomotiv/Desktop/CascadeProjects/NubiaGo-Corporate-Identity/src/index.css#L127-L150) depend on `.print-active` / `.asset-clip` class names — those names stay.

---

## Phase 0 — Foundation tokens (commit 1)

Everything else depends on this.

- **0.1** Add to `tailwind.config.js`: `spacing` aliases matching the already-documented 4/8/12/16/24/32/48/64 scale, plus a `type` scale for the UI sizes actually used by kit chrome (10/11/12/13/15 + the clamp heading). Artboard-internal sizes are out of scope and keep their literals.
- **0.2** Add the 4 missing gray steps (300/400/600) as brand vars so all 18 escaping uses become theme-aware; keep `gray-500`/`gray-700` as-is.
- **0.3** Delete the `:root` palette duplication, let `.nubiago-theme` be the single NubiaGo source, and resolve `--brand-gray-700` to one value. Verify the default-without-class case still renders.
- **0.4** Fix `AppShell` double padding: one outer gutter on `main`, zero horizontal padding on the inner card. Raise the measure and check the result against the 1220px cap.
- **0.5** Make `PageHeader` read `code`/`folder` from `navigation.ts` via `useLocation` — removes 24 hardcoded literals. Keep the explicit-override props for Storybook.
- **0.6** Replace both `BrandSwitcher` blocks with one component calling `switchBrand()`, preserving company edits and dropping the full-page reload.

## Phase 1 — Vertical rhythm (commit 2)

Define exactly **three** levels and make the primitives own them, so pages stop setting their own bottom margins:

| Level | Component | Spacing above | Below |
|---|---|---|---|
| Page intro | `PageHeader` | 0 | one `space-xl` (64) |
| Group | `GroupLabel` | `space-xl` | `space-md` (24) |
| Asset | `AssetFrame` | 0 | `space-xl` (64) |
| Prose/callout | new `Prose` helper | 0 | `space-lg` (32) |

Then delete page-level `mb-*` overrides rather than restacking them. Cap prose blocks at one consistent measure instead of the mixed `max-w-2xl`/`max-w-3xl`/`max-w-4xl` in chrome.

## Phase 2 — Identity core (commit 3)

`BrandSystem` (01), `BusinessCard` (06), `Assets` (11). These are the most-viewed pages and the reference for the others. Focus: swatch/spec grid gaps onto the scale, the clearspace and "metric strip" blocks, and the attribution + export-requirements tables in `Assets` which currently use ad-hoc `px-4 py-2.5` cells.

## Phase 3 — Stationery (commit 4)

`Letterhead` (02), `Email` (03), `Commercial` (05), `DocumentCovers` (07). Highest `AssetFrame` density (12 + 9 + 6 + 1). Mostly mechanical: rhythm + gutters. `DocumentCovers` needs its inline layouts lifted onto `AssetFrame` where it currently builds 1-vs-1 chrome.

## Phase 4 — Long-form (commit 5)

`Presentation` (04), `Catalogue` (08), `Reports` (09). These three under-use the shared primitives — the biggest organisation wins. `Reports` gets its 2 raw `<section>`s converted; `Presentation` and `DocumentCovers`-style grids adopt `GroupLabel` + `AssetFrame` instead of bespoke wrappers.

## Phase 5 — Digital + AshBak plan (commit 6)

`Digital` (10) + `DigitalSocial`, `BusinessPlan` (12). `Digital` is the densest page (19 `AssetFrame`, 11 `GroupLabel`, `SectionTabs`) and needs the tab/filter bar aligned to the new rhythm. `BusinessPlan` gets its 1341-line `planPages.tsx` section grouping folded onto kit chrome vocabulary — **chrome only**, `BP_PAD`/artboard internals stay frozen.

## Phase 6 — Verification (commit 7)

- `scripts/visual-smoke.mjs` currently covers **5 Storybook stories only**, no routed pages. Add a page-level screenshot pass covering 12 routes × 2 brands = 24 shots, before and after, written to `artifacts/`.
- Assert per-page that computed `margin-bottom` between sibling groups is uniform, and that no `gray-*` token resolves to a Tailwind default.
- Confirm exports unchanged: `node scripts/bp-export-test.mjs` plus one PNG per brand, diffed against the pre-change baseline.
- Check print CSS at `.print-active` and that `lg`/`md`/mobile breakpoints all hold with the new single gutter.

## Out of scope

Artboard interiors, export geometry, the `--radius: 0px` sharp-corner language, `DigitalSocial.tsx` file relocation, and any change to the brand palettes themselves.

---

# Results — 2026-11-28

Phases 0-6 landed as six commits: `8c2e23f` (0), `d894df3` (1), `afc0cf7` (2),
`78547bc` (3), `d60a341` (4), `fb36f67` (5), plus the Phase 6 verification
commit.

## What the plan got wrong

Four assumptions were disproved by reading the files rather than trusting the
survey, and the work was scoped down accordingly:

- **DocumentCovers was not hand-building chrome.** `CoverSlot` already wraps
  `GroupLabel` + `AssetFrame` + `LazyMount` for all 14 covers.
- **Its 110 px gaps were not a defect.** They are `AssetFrame`'s 64 px plus the
  `GroupLabel` block (22 px + 24 px). Measuring rendered bounding boxes, not
  wrapper margins, is what settled this.
- **Reports needed nothing.** It has 7 `GroupLabel` / 7 `AssetFrame` pairs, and
  both raw `<section>` elements (lines 193, 214) sit inside the data-page
  artboard range 179-233, so they are frozen by the export constraint.
- **Catalogue and Commercial were already clean** at page level; every literal
  in them lives inside an A4 or spread artboard.

Phase 4 therefore reduced to `Presentation` and Phase 5 to `Digital` +
`BusinessPlan`.

## Phase 0 overreach, found and reverted

Phase 0 claimed the `.nubiago-theme` redeclaration of `--brand-gray-700:
#1A1A1A` was drift and deleted it, and it mapped `gray-100/300/400/600` to new
CSS variables. Both changed exported pixels, which the plan explicitly listed
as out of scope ("any change to the brand palettes themselves"):

- `#1A1A1A` is NubiaGo's documented **Black** (`src/data/brand.ts:25`), while
  `#111112` is AshBak's **Dark Gray** (`src/data/brand-ashbak.ts:25`). The two
  brands are *meant* to differ at that step. Deleting the override pushed
  every NubiaGo `text-gray-700` — 105 uses in artboard components — to
  AshBak's near-black.
- `gray-100/300/400/600` were never brand-documented. Mapping them replaced
  Tailwind's values with the Neutral ramp at 16 artboard sites, mostly the
  AshBak business plan.

Reverted: `:root` now carries NubiaGo's own `--brand-gray-700: #1A1A1A`
(making the ":root is NubiaGo" comment finally true), `.nubiago-theme` restates
it, and the four undocumented keys are out of `tailwind.config.js` again.

## Verification

- `scripts/export-parity.mjs` (new, `npm run test:parity`) resolves every grey
  step per brand from the utilities Tailwind actually emitted: **16/16 match
  their pre-plan values, 0 drifts**. It exits non-zero on drift.
- `scripts/page-shots.mjs` gained a gate (`npm run test:layout`): route
  failures, off-scale chrome margins, leaked grey utilities and now also
  per-route console errors, uncaught page errors and failed requests must all
  be empty. **23/23 brand-route combinations pass**, median content width
  1078 px (was 1042), 0 leaked grey classes, 0 runtime faults.
- `node scripts/bp-export-test.mjs`: 17 PDF pages, cover 2480x3508, page
  595.28x841.89 pt — unchanged.
- `npm run build` succeeds; `eslint src` reports 0 errors / 35 warnings, all
  pre-existing. `.eslintrc.cjs` now ignores `storybook-static` and `artifacts`;
  without that, `npm run lint` reported 5463 problems from build output.
- `npm run test:visual`: 5 stories pass.
- Cumulative `git diff 52300c0..HEAD -- src/components` touches only
  `layout/AppShell.tsx`, `ui/AssetFrame.tsx`, `ui/PageHeader.tsx`,
  `ui/SectionTabs.tsx` — spacing and class-token substitutions above
  `[data-artboard]`, value-preserving (`mb-kit-3xl` = old `mb-16`,
  `text-kit-title` = old `text-[16px] tracking-[-0.015em]`).
- One line inside slide content changed after the plan closed:
  `presentation/slidesEnterprise.tsx:332`, a React `key` only. No className, no
  text, no style — `key` is consumed by the reconciler and never reaches the
  DOM, so exported pixels cannot differ. Everything else inside artboards is
  byte-identical to `52300c0`.
- Print CSS at `.print-active` / `.asset-scale` / `.asset-clip` is untouched.

## Post-plan fixes — 2026-11-28

Closed the items that were still failing or unverified:

- `src/utils/exportAsset.ts` — the one `tsc` error. The capitalised
  `WebkitFontSmoothing` / `MozOsxFontSmoothing` keys are absent from lib.dom's
  `CSSStyleDeclaration`, so they moved into a separate `as const` object with
  the lowercase IDL spellings. Verified behaviour-neutral first: modern-screenshot
  assigns the block with `element.style[key] = value`, and a live Chromium probe
  returned the same `-webkit-font-smoothing: antialiased` `cssText` for both
  spellings. **`npx tsc --noEmit` → 0 errors.**
- `.eslintrc.cjs` — added an override giving root and `scripts/` JS a node env,
  so `require` in `tailwind.config.js` and the codemods is defined. **`npm run
  lint` → 0 errors / 35 warnings** (was 47 problems). The warnings are
  pre-existing: 30 `react-refresh/only-export-components` from co-located
  constants, 4 non-null assertions in stories, 1 `exhaustive-deps`.
- `src/components/presentation/slidesEnterprise.tsx:332` — the new runtime gate
  caught a real React defect: the pricing matrix keyed cells with
  `${row[0]}-${cell}`, and the Onboarding row repeats `Included`, so two `<td>`s
  shared a key. Now keyed by column index. Keys are not rendered, so exported
  pixels cannot change.
- `scripts/page-shots.mjs` — the same gate initially blamed `/email` for four
  `SecurityError: ... localStorage ... document is sandboxed` throws. That was
  the harness, not the kit: `addInitScript` runs in every frame, and the email
  previews are `sandbox=""` srcdoc iframes with an opaque origin. The brand
  write is now top-frame only.
- `.gitignore` — `.playwright-mcp/` (browser tool output, not project source).

## Still open

- Brand-Neutral alignment of `gray-100/300/400/600` is a legitimate change but
  it moves exports, so it needs a deliberate decision and a re-baseline.
- 35 eslint warnings remain, all pre-existing and all judgement calls rather
  than defects; splitting co-located constants out of components would be churn
  beyond this plan's scope.
- `scripts/patch-pages.js` and `scripts/patch-pages.cjs` are spent one-off
  codemods. Kept lint-clean rather than deleted; they can go whenever.
- Grey parity is proven by computed-colour resolution plus a zero artboard
  source diff, not by a pixel diff against a running pre-plan build.
