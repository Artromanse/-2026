---
name: ui-ux-pro-max-dns
description: "UI/UX design intelligence for web, tailored to the DNS design system (Vue 3, @dns-modules/* components, [data-theme] token theming). Searchable knowledge base of 80+ styles, 160 color palettes, 70+ font pairings, 98 UX guidelines, and 25 chart types, with implementation guidelines for Vue, Nuxt, Nuxt UI, Tailwind, and shadcn. Use whenever a task touches UI structure, visual design, interaction, accessibility, or UX quality — building or reviewing pages, components, color/type/spacing systems, dark mode, charts, or layout — even if the user doesn't say 'design'. Actions: plan, build, create, design, implement, review, fix, improve, optimize, refactor, check UI/UX code. Projects: website, landing page, dashboard, admin panel, SaaS, .vue. Elements: button, modal, navbar, sidebar, card, table, form, chart. Styles: glassmorphism, minimalism, brutalism, neumorphism, bento grid, dark mode, responsive. Topics: color, accessibility, animation, layout, typography, spacing, shadow, gradient."
license: MIT
---

# UI/UX Pro Max — DNS Edition

A searchable design-intelligence knowledge base wired to the **DNS design system**. The body below is a router and priority checklist; the depth lives in CSV data queried through a small Python CLI (`scripts/search.py`, pure stdlib — no pip installs). This edition is trimmed to web stacks (Vue, Nuxt, Nuxt UI, Tailwind, shadcn) and puts DNS tokens and components first, using the generic knowledge base to supplement.

Derived from `ui-ux-pro-max` by NextLevelBuilder (MIT). See NOTICE.

## When to Apply

Use this skill when the task changes how something **looks, feels, moves, or is interacted with**.

- **Must use** — designing pages (landing, dashboard, admin, SaaS); creating or refactoring components (buttons, modals, forms, tables, charts); choosing color / type / spacing / layout systems; reviewing UI for UX, accessibility, or visual consistency; implementing navigation, animation, or responsive behavior; dark mode.
- **Recommended** — UI "feels off" but the reason is unclear; pre-launch quality pass; building or extending a component library.
- **Skip** — pure backend/API/database work, DevOps, non-visual scripts.

## Step 0 — DNS context first (REQUIRED for DNS work)

Before generating any generic palette, font pairing, or component, determine whether this is **DNS design-system work** (a `.vue` file, a `@dns-modules/*` import, the `DNSDesignSystem` repo, or anything themed via `[data-theme]`).

If yes:
1. Read `references/dns-design-system.md` — it documents the real token API (semantic color CSS vars, PT Sans type mixins, radius/spacing/effects), the two `[data-theme]` modes, and precedence rules.
2. Use those DNS tokens — `var(--…)` for color, `@include text-*` for type, `$vars` for radius/spacing/effects — **never** invent hex values or substitute the generic `colors`/`typography` domains. The full source (incl. primitive values for resolution) is bundled at `references/design-tokens.scss`; for live/private tokens not in the export, read the project's own SCSS.
3. Prefer existing `@dns-modules/*` components over hand-rolling new ones; only design net-new UI when no DNS component fits.
4. Use this skill's generic search **to supplement** — for universal concerns DNS tokens don't encode: UX guidelines, accessibility, chart-type selection, layout/responsive rules, animation timing, anti-patterns.

If it's not DNS work (a standalone prototype, throwaway demo, external site), use the full generic workflow below.

## Rule Categories by Priority

Follow 1→10 to decide what to check first. Query details with `--domain <domain>`.

| # | Category | Impact | Domain | Must have | Avoid |
|---|----------|--------|--------|-----------|-------|
| 1 | Accessibility | CRITICAL | `ux` | Contrast 4.5:1, alt text, keyboard nav, aria-labels | Removing focus rings; icon-only buttons w/o labels |
| 2 | Interaction | CRITICAL | `ux` | Adequate hit areas, ≥8px spacing, loading feedback | Hover-only actions; 0ms state changes |
| 3 | Performance | HIGH | `ux` | WebP/AVIF, lazy load, reserve space (CLS < 0.1) | Layout thrash; cumulative layout shift |
| 4 | Style selection | HIGH | `style`,`product` | Match product type, consistency, SVG icons | Mixing flat & skeuomorphic; emoji as icons |
| 5 | Layout & responsive | HIGH | `ux` | Mobile-first breakpoints, no horizontal scroll | Fixed-px widths; disabling zoom |
| 6 | Typography & color | MEDIUM | `typography`,`color` | Base 16px, line-height 1.5, semantic tokens | Body < 12px; raw hex in components |
| 7 | Animation | MEDIUM | `ux` | 150–300ms, motion conveys meaning | Decorative-only; animating width/height; no reduced-motion |
| 8 | Forms & feedback | MEDIUM | `ux` | Visible labels, error near field, helper text | Placeholder-only labels; errors only at top |
| 9 | Navigation | HIGH | `ux` | Predictable back, clear active state | Overloaded nav; broken back behavior |
| 10 | Charts & data | LOW | `chart` | Legends, tooltips, accessible colors | Color-only meaning |

For DNS work, items 4 and 6 are governed by DNS tokens/components (Step 0). Items 1–3, 5, 7–10 are universal — query them here.

## Workflow

### Step 1 — Analyze the request
Identify: product type (SaaS, e-commerce, dashboard, marketing, tool…), audience, style keywords (minimal, dense, dark, playful…), and stack (default **vue**; also nuxtjs, nuxt-ui, html-tailwind, shadcn).

### Step 2 — Generate a design system (generic baseline)
Run first for full recommendations with reasoning:
```bash
python3 scripts/search.py "<product_type> <industry> <keywords>" --design-system -f markdown [-p "Project Name"]
```
Returns pattern, style, colors, typography, effects, and anti-patterns. **In DNS context, treat the colors/typography here as a sanity check only — the real values come from DNS tokens (Step 0).** The pattern, style fit, and anti-patterns remain useful everywhere.

### Step 3 — Deep-dive by domain (as needed)
```bash
python3 scripts/search.py "<keyword>" --domain <domain> [-n <max_results>]
```

| Need | Domain |
|------|--------|
| Product-type patterns | `product` |
| Styles / effects | `style` |
| Color palettes (generic / non-DNS) | `color` |
| Font pairings | `typography` |
| Individual Google Fonts | `google-fonts` |
| Landing structure / CTA strategy | `landing` |
| Chart type + library | `chart` |
| UX best practices & anti-patterns | `ux` |
| Icons | `icons` |
| Framework performance | `react` |

### Step 4 — Stack implementation guidelines
```bash
python3 scripts/search.py "<keyword>" --stack <vue|nuxtjs|nuxt-ui|html-tailwind|shadcn>
```
Default to `vue` for DNS components.

### Step 5 — Synthesize and build
Combine DNS tokens/components (Step 0) + generic pattern/UX/chart guidance. Then run a final pass against priority items 1–3.

## Notes on invocation
Paths above are relative to this skill's directory. If your runner's working directory differs, prefix `scripts/search.py` with the skill's absolute path. Add `-f markdown` for doc-friendly output (default is an ASCII box for terminals). Persist a baseline design system across sessions with `--design-system --persist -p "Project"` (writes `design-system/MASTER.md` + per-page overrides) — but in DNS context the DNS tokens remain the source of truth.

## Prerequisites
Python 3 (`python3 --version`). No third-party packages required.
