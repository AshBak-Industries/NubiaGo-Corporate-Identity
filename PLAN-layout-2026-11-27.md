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
