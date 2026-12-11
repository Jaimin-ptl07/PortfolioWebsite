# Redesign direction: Instrumented

Status: proposed, waiting for approval. Nothing in `src/` has been changed.

A static specimen of the type, colour, diagram and evidence language is in `docs/redesign/`:

- `specimen-dark.png` and `specimen-light.png` (screenshots at 1440px)
- `specimen.html` (open in a browser; add `#light` to the URL for the light theme)

![Dark specimen](redesign/specimen-dark.png)

The specimen is a sketch to judge the direction, not the build. Its section heading "Every number carries its evidence" is placeholder text of mine and will not appear on the site.

## Concept

The site is typeset like the documents engineers trust, the datasheet and the test report, and it behaves like an instrument: every number is a reading with its test conditions attached. One drawing, the stack in data-flow order, organises the whole site, and colour does only two jobs: yellow marks flow and interaction, and a fixed hue marks each class of evidence.

Three rules follow from that and settle most decisions:

1. **Colour is never decoration.** If something is yellow you can act on it or it is moving through the system. If something has an evidence hue it is a measurement. Everything else is ink on charcoal.
2. **Structure encodes information.** Numbering appears only on real sequences (the seven layers, the sections of a case study, figures). Dashed lines mean "not measured" everywhere: design targets, conceptual diagrams, components outside the change.
3. **One loud thing per screen.** The stack figure on the home page, the headline readout on a case study. Everything around them stays quiet.

## Type system

Three families, all on Google Fonts and already available to `next/font` in this Next version. I estimate 110 to 130 KB for the three variable files, against 189 KB for four today. I will measure it once they are wired in.

| Role | Face | Why this one |
|---|---|---|
| Display | **Besley** (variable, 400 to 900) | A Clarendon. Clarendons were cut to stay legible under bad printing and ended up on instrument manuals and nameplates. It is sturdy where most portfolio display faces are delicate, which is the point of "works beyond the demo". It is rare on engineering portfolios. |
| Text | **Atkinson Hyperlegible Next** (variable, 200 to 800) | Designed with the Braille Institute so that no two characters can be confused. That is the same promise an evidence label makes. Very readable at 16 to 18px, with more character than Geist or Inter. |
| Mono | **Atkinson Hyperlegible Mono** (variable, 200 to 800) | Same skeleton as the text face, slashed zero, tabular figures. Used for readings, labels, code and diagram annotations. |

Besley is used only at 24px and above. Smaller headings use the text face at weight 600.

### Scale

Body is 17px. The floor for anything you read as a sentence is 16px. The 14px size is kept for captions and table secondaries only, and the 13px mono label never goes below 12px, including inside SVG.

| Token | Size / line height | Face, weight | Tracking | Used for |
|---|---|---|---|---|
| `hero` | clamp(2.75rem, 6vw, 5.25rem) / 1.0 | Besley 400 | -0.03em | Home headline |
| `h1` | clamp(2.25rem, 4.4vw, 3.5rem) / 1.04 | Besley 400 | -0.025em | Page and case-study titles |
| `h2` | clamp(1.75rem, 3vw, 2.5rem) / 1.12 | Besley 500 | -0.018em | Section headings |
| `h3` | 1.5rem / 1.25 | Besley 500 | -0.01em | Card titles, decisions |
| `h4` | 1.125rem / 1.4 | Atkinson 600 | 0 | Sub-headings, list titles |
| `lead` | 1.25rem / 1.6 | Atkinson 400 | 0 | Intro paragraphs |
| `prose` | 1.125rem / 1.7 | Atkinson 400 | 0 | Long-form in case studies and notes, 66ch measure |
| `body` | 1.0625rem / 1.65 | Atkinson 400 | 0 | Default |
| `body-sm` | 1rem / 1.55 | Atkinson 400 | 0 | Card copy, secondary text |
| `caption` | 0.875rem / 1.45 | Atkinson 400 | 0 | Figure captions, table secondaries |
| `label` | 0.8125rem / 1.3 | Mono 400 | 0.01em | Annotations, metadata keys, chips |
| `readout-xl` | clamp(2.5rem, 5vw, 4rem) / 1.0 | Mono 400 | -0.02em | Headline metrics |
| `readout-lg` | 2rem / 1.1 | Mono 400 | -0.02em | Card metrics |
| `readout-md` | 1.375rem / 1.2 | Mono 500 | -0.01em | Table and row metrics |

All figures use `font-variant-numeric: tabular-nums` so counting numbers never change width. Labels are sentence case, not all caps and not forced to lowercase.

## Colour

Dark is designed first and stays on `#15171a`. Light is its inversion with the same ink, not a separate palette: the dark background colour becomes the light ink colour.

### Surfaces and ink

| Token | Dark | Light | Contrast (dark / light) |
|---|---|---|---|
| `bg` | `#15171a` | `#f4f5f6` | |
| `surface` | `#1b1e22` | `#ffffff` | |
| `sunk` | `#0f1113` | `#e8eaed` | |
| `ink` | `#eceae5` | `#15171a` | 14.9 / 16.5 on bg |
| `ink-2` (secondary text) | `#b1b5bb` | `#444a53` | 8.7 / 8.2 on bg |
| `ink-3` (labels) | `#8d939b` | `#5f6670` | 5.8 / 5.3 on bg, 5.4 / 5.8 on surface |
| `rule` (structure) | `#2a2e34` | `#d9dce1` | decorative |
| `rule-strong` (control borders) | `#676d76` | `#868d97` | 3.4 / 3.1 on bg |

Every text pairing clears AA (4.5:1) on every surface it can sit on, and control borders clear 3:1. Today's `--faint` and `--rule-strong` do not.

### Accent

One accent: **trace yellow, `#ffd23f`**. On most oscilloscopes, channel 1 is yellow. Here it is the colour of the signal moving through the stack and of anything you can act on.

| Token | Dark | Light | Notes |
|---|---|---|---|
| `accent` | `#ffd23f` | `#ffd23f` | Fills: primary button, packets, selected layer, highlights. 12.4:1 against charcoal. |
| `on-accent` | `#15171a` | `#15171a` | Text on yellow, 12.4:1. The primary button looks the same in both themes. |
| `accent-ink` | `#ffd23f` | `#765300` | Yellow used as text or a thin line. On light paper yellow is unreadable (1.3:1), so text uses a deep amber, 6.4:1. |
| `accent-wash` | yellow at 10% | yellow at 28% | Selected column, hover fields. |

In the light theme a yellow fill always sits next to an ink edge or label, never alone as the only signal. Focus rings are 2px `accent-ink` with a 2px offset in both themes.

Why not keep the blue: it collides with the evidence hues, and blue on charcoal is the default "AI product" look the brief wants to leave. With six evidence hues in play, yellow is the one confident hue left that does not mean something else.

### Evidence classes

Shape stays the primary encoding, as it is now. Colour is added on top, so the classes can be told apart in greyscale, by colour-blind readers and by screen readers (the label is always present as text).

| Class | Shape | Dark | Light | Why this hue |
|---|---|---|---|---|
| Production | filled disc | `#187332` | `#1b622d` | Green: live and verified |
| Benchmark | ring | `#2e91f2` | `#1881e1` | Blue: controlled conditions |
| Load test | square | `#7d4dbe` | `#6e3ead` | Violet: one component under stress |
| Observed | half disc | `#df8028` | `#ce710c` | Orange: seen in the field, not controlled |
| Research evaluation | diamond | `#be4282` | `#ac3273` | Magenta: read the caveats |
| POC result | triangle | `#2bb1aa` | `#04a19b` | Teal: proof of concept, own test set |
| Design target | dashed ring | `ink-3` | `ink-3` | Neutral and dashed: not a measurement |
| Workload scope | bar | `ink-3` | `ink-3` | Neutral: a descriptive fact, not a claim |

The six hues were chosen by search, not by eye, and checked with a palette validator in both themes against each theme's own background. Any two of the six stay distinguishable under simulated protanopia and deuteranopia (worst pair ΔE 10.9 dark, 10.5 light, target 8 or more) and under normal vision (worst pair 15.5 dark, 15.4 light, floor 15). The dark green is the dimmest of the set at 3.1:1. I will try to lift it during implementation and will only keep a brighter value if it still passes.

Label text in a chip is always `ink-2`. The hue is carried by the glyph and by chart marks, never by text.

## Layout tokens

| Group | Values |
|---|---|
| Spacing (4px base) | 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 |
| Section rhythm | 128px between home sections on desktop, 80px on mobile. 48px from a section heading to its content. Three values in total, replacing today's eight. |
| Grid | 12 columns, 24px gutter (16px on mobile). Max width 1344px. Side padding 20 / 32 / 48px at mobile / tablet / desktop. One `.container` class instead of 14 copies. |
| Measure | Prose 66ch. Lead 58ch. Figures up to 60rem. |
| Radius | 2px (chips, bars, code), 4px (panels, cards, diagram stations), 6px (buttons, inputs), 10px (overlays). No pills. Circles only for status dots and glyphs. |
| Borders | 1px `rule` for structure. 1px `rule-strong` for anything you can operate. 2px `accent` for the selected state. Dashed means not measured or conceptual. |
| Elevation | Three levels, made with surface colour and border, not shadow. Level 0 is `bg`. Level 1 is `surface` with a `rule` border (cards, figures). Level 2 is an overlay (command palette, evidence popover): `surface`, `rule-strong` border, and the only shadow on the site. |

The graph-paper background is removed from cards and figures. Sparse registration marks at panel corners replace it, and the hero gets the flow field described below.

## Motion

Motion has three jobs here: show data moving, draw a measurement, and answer an action. Nothing moves for atmosphere except the hero field.

| Token | Value | Used for |
|---|---|---|
| `instant` | 90ms | Press |
| `fast` | 160ms | Hover, underline, colour |
| `base` | 260ms | Popover, filter, toggle, header condense |
| `slow` | 480ms | Panels, view transitions |
| `draw` | 700ms | Chart bars and rules drawing in, hero lines |
| `count` | 1100ms | Count-up |
| `flow` | 7s linear, looping | A packet crossing the stack |
| `ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | Entrances and draws |
| `ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | Moves between two states |
| spring | stiffness 320, damping 26 | Magnetic buttons, selection marker |

Rules:

- **Transform and opacity only**, plus `stroke-dashoffset` inside SVG. The current `left`, `width`, `height` and `filter` animations are rewritten as `scaleX`, `scaleY` and `translate`.
- **Drawn once.** Charts, rules and count-ups play the first time they enter the viewport and then stay. The server renders the final value and its width is reserved, so a count-up causes no flash and no shift.
- **Only the stack loops**, and it pauses when off screen or when the tab is hidden.
- **Content is never hidden waiting for JavaScript.** Reveal states are applied only after a class confirms scripts are running.
- **Reduced motion**: every animation resolves to its end state. Packets become static markers on the bus. View transitions, the flow field response and magnetism are off. Everything remains usable.
- **Scroll reveals are for drawings, not for paragraphs.** A section's rule plots from left to right and its figure draws. Text does not slide up one block at a time.

## The two signature pieces

### 1. The stack figure

```
Fig. 1  The systems I build, in data-flow order
┌──────────────────────────────────────────────────────────────────────────────┐
│            01          02          03         04         05        06     07 │
│            Documents   Ingestion   Processing Knowledge  LLM       Backend Applications
│                        + OCR                             inference APIs      │
│            ────▣──────────────●───────────────────◆──────────────────────▶   │
│ IDP        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━            ━━━━━━━━━━━━━━━━━━━ │
│ PARAKH     ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━            ━━━━━━━━━ │
│ FDI        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━            │
│ Tender AI  ━━━━━━━━                           ━━━━━━━━                       │
│ Gemma 4 31B                                              ━━━━━━━━            │
│ Finqora                                                            ━━━━━━━━━ │
└──────────────────────────────────────────────────────────────────────────────┘
```

Three parts in one figure:

- **Stations.** The seven layers, each with its number, name and the existing one-line description.
- **The bus.** A line through all seven with packets travelling along it. A packet changes form as it passes each station: a page, scan lines, blocks, a graph node, tokens, braces, a window. This is the "data visibly flows" part, and it shows what each layer does to the data, not only that something moves.
- **The coverage map.** One row per project, drawn as spans across the layers it works in, like spans in a trace. It uses exactly the layer-to-project mapping that is in the hero today, moved into `src/content/` unchanged.

Interaction, identical for mouse, keyboard and touch:

- Stations are real `<button>` elements. Hover or focus previews a layer: its column tints, matching spans turn yellow, the rest dim.
- Click, Enter, Space or tap pins the layer. Pinned state survives moving the pointer away, which fixes the unreachable links. Arrow keys move between stations. Escape clears.
- A pinned layer filters the Featured work section directly below and shows a line such as "Showing work at LLM inference", with a clear button and a link to the same filter on `/work?layer=inference`.
- Every project name in the coverage map is a link to its case study or `/work` entry.
- Below 768px the figure turns vertical: seven stations stacked along a vertical bus, each one a disclosure that opens its projects. Same component, same state, same links.
- Screen readers get the coverage map as a real table (projects by layers) with a caption. Pin changes are announced in a polite live region.

### 2. Evidence as a visual language

One component, used everywhere a number appears, in three sizes:

- **Mark**: the glyph alone, beside inline numbers in dense tables.
- **Chip**: glyph plus label in a bordered tag. It is a button. Hover, focus or tap opens a popover with the class definition and, when the metric has them, its own context line and caveat. This is the "how was this measured" tooltip, and it works on touch and keyboard. Escape or tapping away closes it.
- **Readout**: label, large mono value, dimension bars, context, chip. Used for headline metrics on case studies and on cards.

Dimension bars are the chart vocabulary of the whole site: before and after as two bars on a shared zero-based scale, ended with tick marks like a dimension line on a drawing. The after bar takes the evidence hue of that metric, so chart colour tells you how the number was measured. The same bars, smaller, are the inline charts in the experiments section. Trade-off metrics keep a hollow bar, as they keep a hollow dot today.

When a readout scrolls into view, its bars draw from zero and the number counts up once.

## Home page, section by section

**Header.** 64px, with the name set in Besley, the four nav links, a "Ctrl K" button that opens the command palette, the theme toggle and the resume button. After 80px of scroll it condenses to 48px. On the home page it then shows the name of the section you are in, and a 2px yellow trace along its bottom edge shows scroll progress. The active nav link keeps its sliding underline.

**Hero.** The existing role line in mono, then the headline in Besley across ten columns. It enters line by line, each line rising out of a mask, 80ms apart, in CSS so it never waits for hydration. The existing lead paragraph, "Explore my work" as the yellow primary button, "View resume" as an outlined button, and the social links follow. Behind the right half sits the ambient element: a field of short dashes all pointing in the direction of flow. Near the pointer they bend around it, like streamlines around an obstacle. It is one small canvas, loaded when the browser is idle, static on touch devices and under reduced motion.

**Fig. 1, the stack.** Directly under the hero, full container width, as described above. The hero is sized so that the top of the figure shows at the bottom of the first screen on a laptop, and the page opens on the headline and the drawing together.

**Featured work.** The same four case studies in the same asymmetric two-row grid. Each card has the project's drawn glyph on a plain panel with registration marks at the corners, status and category, the title in Besley, the problem, approach and outcome lines at 16px, and a readout with dimension bars and an evidence chip. On hover and focus the corner marks extend, the glyph plays its small mechanism animation, and the title underline draws. Clicking a card morphs its glyph panel and title into the case-study header with a view transition. Cards that do not match a pinned layer dim to 40%.

**Where I work.** The four focus areas, kept deliberately quiet: a two by two ruled grid, headings in Besley, project links as underlined text links. This is the rest between two dense sections.

**Selected engineering experiments.** A bench log. Each of the six rows keeps its title, setup line, values, evidence label and caveat exactly as written, and gains inline dimension bars that draw as the row enters view. The evidence key stops hiding in a collapsed panel and becomes a row of chips under the table, each opening its definition.

**About preview.** The statement heading in Besley, the two paragraphs at prose size, and the compact timeline, whose rule draws with scroll as the full timeline on `/about` does today.

**Writing.** The three recent articles as a ruled three-column row, then the engineering notes list with reading times.

**Contact.** The closing line in Besley at hero size. The email address is set large in mono as selectable text, with a copy button whose label changes to "Copied" with a drawn check mark and is announced to screen readers. The email button is the one magnetic control on the page. Resume download and social links follow.

**Footer.** Name, short description, navigation, links, and the existing line "Every figure on this site is labelled with how it was measured." with the evidence key beside it.

**The spine.** On screens 1280px and wider, the bus line leaves the last station of the stack figure, turns down, and runs through the left gutter to the footer. A packet rides it with scroll progress and each section hangs off it at a small node that lights as you arrive. This is the home page's active-section indicator, and it is what gives the feeling of moving through one system. On smaller screens the header trace does the same job.

## Inner pages

- **Work.** The focus filter gains the layer filter from the stack figure (`?layer=`). Rows keep their content, with the same card-to-header view transition.
- **Case study.** The metadata row becomes a drawing title block (role, team, organisation, status, timeline, stack). Headline metrics become readouts that count up and draw once. The section rail stays and gains the header's progress trace. Architecture diagrams are restyled in the new tokens and become usable at 768px. Decisions and challenges keep their disclosure pattern with body text raised to 16px.
- **Writing and notes.** Notes get the `prose` size and a 66ch measure. The 768px overflow is fixed.
- **About and contact.** Restyled with the new tokens. No structural change.
- **Everywhere.** Command palette on Ctrl or Cmd K (pages, the six case studies, the notes, resume, copy email, theme, external profiles), loaded on first use. Theme toggle with a circular reveal from the button through the View Transitions API, instant where unsupported or under reduced motion. Route changes cross-fade with a short directional slide through React's `<ViewTransition>`, which works in Next 16.4 without configuration.

## Dependencies and budget

- **No new runtime dependency.** `motion` is already installed and is kept for springs, the filter layout animation and the palette. View transitions, scroll reveals, count-ups and the flow field are platform APIs and CSS.
- **No 3D library.**
- **No hosting or Next config changes.** Fonts still come through `next/font/google`, which self-hosts them at build time on both Vercel and Cloudflare.
- **Performance plan for 95 or more on mobile:** three font files instead of four with only the display and text faces preloaded, the palette and flow field loaded on demand, the stack figure rendered as static HTML on the server and enhanced after, SMIL replaced with CSS transforms, and less client JavaScript on case-study pages by keeping sections as server components.

## What I rejected

- **Graph-paper and blueprint blue.** The literal reading of "technical drawing", and already what the site half does.
- **Mono headlines.** They read as "developer template" within a second.
- **A neon or green accent on near-black.** The most common look for this kind of site.
- **Fade-and-slide on every block.** Replaced by drawing the things that are drawings.
- **A numbered eyebrow above every heading.** Numbers stay on the seven layers, on case-study sections and on figures, where the order is real.

## Decisions I need from you

1. **Approve the direction**: Besley, Atkinson Hyperlegible Next and Mono, trace yellow, the evidence hues, and the stack figure with its coverage map.
2. **Default theme.** I recommend following the visitor's system setting and remembering the toggle. The alternative is dark for every first visit. Dark-first design holds either way.
3. **Linter.** May I add `eslint` and `eslint-config-next` as dev dependencies with a `lint` script? Without them step 4 can only run the build and the type check.
4. **Moving facts out of components.** May I move the layer-to-project mapping, the six experiment rows and the four featured-card metrics from `HomeSections.tsx` into `src/content/`, with every value and string unchanged?
5. **Open Graph image.** Leave it as it is, or restyle it to the new identity at the end? It keeps working either way.
6. **New interface text.** The redesign needs a few short strings that do not exist yet, for example the palette placeholder, "Switch to light theme", "Showing work at LLM inference", "Clear filter" and "Copied". I will list every one for you in the final report. No existing sentence, metric, date or label will be reworded.
7. **Canonical URL** (not part of the redesign): the Vercel deployment currently points its canonical and Open Graph URLs at the Cloudflare address. Tell me which address is primary if you want that fixed.
