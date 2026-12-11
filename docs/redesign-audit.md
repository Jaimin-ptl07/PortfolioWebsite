# Redesign audit

Audited on 2026-12-11 against commit `b2ad626` (branch `main`). I read every file under `src/`, ran a production build, and looked at home, work, a case study (Gemma), writing, a note, about and contact at 375, 768 and 1440px in dark and light, with reduced motion on and off. Measurements below come from that build served locally with `next start`.

## How the site is built

| Area | What is there |
|---|---|
| Framework | Next.js 16.4 App Router, React 19.3, TypeScript. All 22 routes are statically prerendered. |
| Styling | Tailwind CSS 4. Tokens are CSS custom properties in `src/app/globals.css`, exposed to Tailwind with `@theme inline`. No component library. |
| Fonts | Newsreader (display), Geist (text), JetBrains Mono (labels), through `next/font/google`. 4 font files, 189 KB. |
| Colour | 13 tokens. Dark theme is `prefers-color-scheme` only; there is no toggle. One accent, a periwinkle blue (`#6f8cff` dark, `#1e49f0` light). |
| Motion | `motion` 14 is already a dependency. Used for the nav underline, mobile menu, work filter, timeline rule, count-ups, chart toggles and a route fade in `template.tsx`. Diagram packets use SVG `animateMotion`. |
| Content | Typed TypeScript in `src/content/` and `src/config/site.ts`. Components never hold facts, with two exceptions listed under "Inconsistencies". |
| Diagrams and charts | Hand-written SVG and CSS. No chart library. |
| Hosting | Two live deployments from the same repo: Vercel (`portfolio-website-71.vercel.app`) and Cloudflare Workers through OpenNext (`portfoliowebsite.pateljaimin1707.workers.dev`). |
| Tooling | `build` and `typecheck` scripts. There is no linter: no ESLint config and no `lint` script. |

Baseline Lighthouse, mobile emulation:

| Page | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home | 84 | 96 | 100 | 100 | 3.9 s | 210 ms | 0 |
| Case study (Gemma) | 81 | 96 | 100 | 100 | 3.8 s | 350 ms | 0 |

Both pages ship 219 KB of JavaScript (transferred). The redesign has to add interaction and still come out above 95, so it needs to remove weight as well as add it.

## What works

- **The content model.** Every metric carries an evidence class, a context string and often a caveat. The design can lean on that data instead of inventing decoration.
- **Honest charts.** Tracks start at zero, trade-offs are marked as trade-offs, and conceptual figures say they are conceptual.
- **The hero's idea.** A headline followed by the stack in data-flow order is the right opening. The execution is what falls short.
- **Semantics.** Landmarks, a skip link, heading order, `aria-current`, labelled diagram nodes, and a list fallback for diagrams on small screens.
- **No layout shift** (CLS 0) and no horizontal overflow on 20 of the 21 page-and-width combinations.
- **Reduced motion** is handled globally in CSS and per component.
- **Case study structure.** Eleven sections with a sticky rail is a good reading experience on desktop.

## What feels generic

- **The type pairing.** A transitional serif over Geist with a mono for small labels is the current default look for a tasteful developer site. Nothing in it belongs to this subject.
- **The accent.** Periwinkle blue on charcoal reads as "AI product". It is used for links, focus, active states, chart marks and packets alike, so it carries no meaning.
- **Graph-paper backgrounds.** The 24px grid sits behind the hero, every card thumbnail and every figure. Used everywhere, it stops reading as a drawing sheet and becomes texture.
- **The system map is small and passive.** Seven 132×64 boxes on a wavy line take about 15% of the first screen. It lights up on hover and that is all.
- **Pill buttons, hairline cards, fade-up route transition.** All competent, all interchangeable with other sites.
- **Evidence labels are quiet to the point of invisibility.** An 11px grey glyph and label in the corner of a card. The site's central idea is its least visible element.
- **Section rhythm.** Every home section is a heading, a grey paragraph and a bordered list or grid. There is no change of pace between the hero and the footer.

## Problems in the centrepiece

These are bugs, not matters of taste. I confirmed each one in the browser.

1. **The project links in the system map cannot be reached with a mouse.** Hovering a layer shows its projects in the panel below. Moving the pointer toward the panel leaves the layer, which clears the panel before the pointer arrives (`SystemMap.tsx:110-113`).
2. **They cannot be reached with a keyboard either.** Tab moves from one layer to the next. The panel sits after all seven layers in the DOM, and by the time focus gets there the last layer has blurred and the panel is empty.
3. **Layers announce themselves as buttons but do nothing when pressed.** They have `role="button"` and `aria-pressed` with no click or key handler.
4. **Touch gets a different, static component.** Below 768px the map is replaced by a plain list. That is a fair fallback, but it means the centrepiece does not exist on phones.
5. **The layer-to-project mapping lives inside the Hero component** (`HomeSections.tsx:39-76`), not in `src/content/`.

## Accessibility

- **Contrast fails AA.** `--faint` is 2.92:1 on light paper and 4.26:1 on dark (3.93:1 on raised surfaces). It is used 70 times, mostly for 11px mono labels. Lighthouse flags 34 nodes on the home page and 59 on the case study.
- **Control borders are too faint.** `--rule-strong` is 1.73:1 (light) and 1.89:1 (dark). It outlines the copy-email button, filter chips and toggle groups, which need 3:1.
- **Evidence definitions are in a `title` attribute** (`Evidence.tsx:34`). Keyboard and touch users cannot open it, and screen readers handle it inconsistently.
- **Small tap targets.** Footer links are 18px tall and breadcrumb links 15px. Social links are 22px.
- **SVG text below 10px.** Glyph annotations render at 8px and diagram step numbers at 9.5px.
- **Architecture diagrams are desktop only.** Below 1024px, including at 768px, the interactive figure and the "trace the flow" controls are replaced by a list.

## Readability

The brief sets a 16px floor for body text. The site does not meet it today.

| Page (1440px) | Share of visible text at 14px | At 17px | Below 13px |
|---|---|---|---|
| Home | 48% | 16% | 13% |
| Case study | 56% | 19% | 14% |
| Writing index | 67% | 3% | 8% |
| About | 70% | 4% | 4% |

`text-small` (14px) is used 129 times and has become the working body size: card copy, decision rationale, challenge breakdowns, lessons, tables. The 17px `text-body` appears only in overview prose and notes.

## Inconsistencies

- **Type sizes.** 20 different arbitrary sizes sit next to the named scale. Five of them are between 0.68rem and 0.78rem and are used 110 times. Heading sizes are overridden inline in nine places.
- **Radius.** `rounded-full` (43 uses), `rounded-sm` (22), `rounded-[2px]` (5) and square corners are mixed without a rule. Cards on the home page are square; the same pattern on case studies is rounded.
- **Section spacing.** Top spacing between sections takes eight values (`pt-10` through `pt-32`, `mt-10` through `mt-32`).
- **Container.** `mx-auto max-w-[84rem] px-5 sm:px-8` is repeated in 14 places instead of being one class.
- **Lowercase mono labels** are applied by `.toLowerCase()` in components, so "Production" becomes "production" on `/work` and stays capitalised on the home page.
- **Facts in components.** The six experiment rows on the home page (`HomeSections.tsx:228-235`) and the four featured-card metrics (`:186-189`) repeat numbers that also live in `src/content/`. They agree today. Nothing keeps them in agreement.
- **Light and dark are not equal citizens.** The light accent is a saturated royal blue, the dark one a soft periwinkle. They do not feel like one identity.

## Performance and motion

- **LCP is 3.8 to 3.9 s on mobile.** The LCP element is the lead paragraph, which repaints when Geist swaps in. Four font files and 219 KB of JavaScript compete with it.
- **Count-ups flash.** The server renders the final value, then hydration resets it to zero and counts up (`CountUp.tsx`). Digits are not tabular, so the number changes width while it runs.
- **Animations of layout properties.** `MetricComparison` animates `left` and `width`. `BottleneckMap` animates `height`. The hero entrance animates `filter: blur`.
- **Packets never rest.** SMIL packets loop for as long as a diagram is on screen, and SMIL cannot be paused when the tab is hidden.
- **One horizontal overflow.** At 768px, a note with a metrics block scrolls sideways because of `md:-mx-16` (`notes/[slug]/page.tsx`).
- **No view transitions.** Next 16.4 supports React's `<ViewTransition>` with no configuration. The site uses a 280ms fade instead.

## Missing from the brief

Not present today: theme toggle, command palette, condensing header, active-section indicator on the home page, shared-element transition into case studies, charts in the experiments section, evidence tooltips that work on touch and keyboard, pointer-responsive ambient element in the hero (the crosshair only covers the map), magnetic or tactile buttons.

## Things to decide before implementation

1. **Canonical URL.** `.env.production` is committed with the Cloudflare URL. The Vercel deployment therefore serves `canonical`, `og:url` and `og:image` pointing at `workers.dev`. If Vercel is the address you share, this should be an environment variable on each host. I have not changed it.
2. **No linter exists.** Step 4 of the brief asks for a lint run. That means adding `eslint` and `eslint-config-next` as dev dependencies and a `lint` script. I will not add them without your approval.
3. **The Open Graph image** (`src/app/opengraph-image.tsx`) hard-codes the current fonts and colours. It will keep working untouched. After the redesign it will no longer match the site unless it is updated too.
4. **Evidence classes.** The brief names five (Production, Benchmark, Observed, Load test, POC result). The content uses eight: those five plus Research evaluation, Design target and Workload scope. The direction covers all eight.
