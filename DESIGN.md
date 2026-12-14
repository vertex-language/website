# Vertex website: design brief

The question behind every choice: *if the team behind openai.com and its
developer docs designed a programming language's website, what would it
look like?* We borrow their visual language and their way of writing. We
don't borrow their name, logo, typeface or content, and nothing on the site
suggests a link to them.

A language site isn't a chat product, so their prompt-box home page doesn't
carry over. The home page leads with code instead. Their layout grid, type
scale, pill buttons, quiet grey panels and docs shell do carry over.

## What we measured (December 2026, openai.com/api at 1440 × 900 and 375 × 812)

Measured with scripts run in the page (`getComputedStyle` on each element), not by eye.

| | openai.com |
| :--- | :--- |
| Grid | 12 columns, content to 1440px, 32px gutters (24px on phones), 24px gap |
| Header | fixed, 64px (54px on phones). Nav 13px / 500 at `rgba(0,0,0,.6)`, the current page black. Pills 36px tall, 14px / 500, padding 0 20px: secondary `rgba(0,0,0,.04)`, primary black |
| Mega menu | white full-width panel under the header. A 13px label, big links at 30px / 500, then groups of 13px / 600 links. The page behind dims to `rgba(0,0,0,.12)` with a 16px blur |
| Type | h1 64 / 64, −0.03em. h2 48 / 55.7. h3 30 / 39.6. h4 22 / 27.7. Body 17 / 28. Small 14 / 23. Phones: h1 32px |
| Rhythm | sections about 120px apart (80px on phones) |
| Cards | 6.08px radius. Bordered cards: 1px `rgba(0,0,0,.12)`, 24px padding. Image cards with white text over photography. Grey panels `rgba(0,0,0,.04)`, 80px padding |
| Tabs | a pill group: 1px `rgba(0,0,0,.12)` border, 4px padding, 8px gap, 40px tabs |
| Code | keyword `#1e60e4`, function `#7a4ff5`, string `#027f41`, data `#1d7899`, constant `#d6008d`, operator `#c93b00`, comment `#00000070` |
| Footer | five columns of 13px / 500 links, headings at `rgba(0,0,0,.6)` |
| Phone menu | full screen: 30px links (grey, the current page black), a rule, then the primary links |

## Our system

- **Type.** Geist (SIL Open Font License), served as a variable font, set
  with the same tight tracking. Their typeface is proprietary; of the open
  faces measured against it (Inter, Geist, Instrument Sans, Figtree, Hanken
  Grotesk, Onest) at 64px and 17px, Geist came closest in width. Sizes are
  the measured scale above, as `--type-h1…h4` with `.text-h1…h4` classes.
- **Colour.** Black on white and black at fixed alphas (`--primary-2…80`),
  no brand colour. Colour shows up in code, in the measured syntax colours,
  and in photography.
- **Photography.** Gradient and sky photographs from Pexels, under the
  Pexels license (free to use, no attribution required), in
  `frontend/public/img/`. Light gradients sit behind code: `mist` 7130543,
  `iris` 7130476, `glacier` 7135014, `halo` 7130505, `lagoon` 7130872,
  `lilac` 7134989, `dawn` 7130566, `violet` 7135012, `arc` 9656151,
  `deep` 7605260, `aurora` 7135037. Night skies carry white text:
  `milkyway` 574115, `stars` 9240554, `nebula` 13344256, `night` 1341279.
  The number is the photo's id (`pexels.com/photo/<id>`). The old generated
  artwork in `public/art/` is no longer used.
- **Shape.** Pills for every button and tab. 6.08px radius on cards and
  panels; 12px on the floating app windows. Hairline borders, no shadows
  except under a floating window.
- **Header.** Wordmark, then Docs, Learn, Packages and Obsidian with mega
  menus, Community and search. At the right, GitHub as a grey pill and
  Download as the one black button, which leads to `/download`.
- **Mark.** The existing Vertex mark (`mark.svg`), with a text wordmark
  beside it.

## The home page

openai.com/api opens with customer logos. A language has no customers to
show, so the opening is proof instead: the hero, then a window of real
programs (a GPU kernel, tensors, an HTTP API, WebSockets, threads,
post-quantum signing, a desktop app), each with the output it printed when
the site's checks ran it. Then the toolchain (`vertex`, `vsc`, `gpu`,
Obsidian), the compiler's own error messages for three real mistakes, what
people build, and the production checklist.

- The programs are `examples/showcase/*.vs`, checked like the package
  examples. They use what the language has now, not what the README showed
  a year ago: refresh them when a feature lands.
- The error messages are `diagnostics/*.vs`, programs that fail on purpose.
  The output on the page is what `vertex build` (or `--gpu-check`) printed,
  word for word. See `diagnostics/README.md`.

## Writing

- Sentence case everywhere: page titles, headings, buttons, nav.
- Buttons are verbs: *Download Vertex*, *Read the quickstart*, *Get started*, *View on GitHub*.
- Nav labels are single words: *Docs*, *Learn*, *Packages*, *Community*.
- Page titles name the task or thing: *Quickstart*, *Install Vertex*,
  *Key concepts*, *Handle errors*, *Index of productions*.
- Vertex is described on its own terms, never by comparison with another
  language. The Obsidian section is the exception: Obsidian is written in
  Rust and used from Rust, so its pages say so and show Rust.
- Short, plain sentences. Say what something does, not how great it is.
  No exclamation marks.
- Every full program on the site is checked to build and run: the docs'
  programs come from `vertex/docs/snippets`, and the package examples from
  `examples/`, run by `scripts/check-examples.mjs`, which records their real
  output. Server and network examples are checked to compile.

## Site map

- `/`: home. Hero, the program window, the toolchain, guides, one language for the whole stack, the compiler's errors, what people build, production, get started
- `/download`: the installer for the visitor's OS, direct downloads with sizes, checksums, building from source. The release it offers is in `frontend/src/content/release.ts`
- `/docs`: docs overview, then guides under `/docs/<page>`. The tab bar reads
  Overview · Language · Concurrency · Packages · Libraries · Tools · Grammar
- `/docs/grammar…`: the grammar of Vertex, from `vertex/src/doc/reference/grammar.md`
  by `scripts/gen-grammar.mjs`, in ten pages plus a hand-written overview
- `/learn`: the language tour, the docs pages in reading order
- `/packages`: every package. `/packages/<name>` lists a package's functions,
  types, fields, variants, methods, traits and constants, generated from the
  sources by `scripts/gen-api.mjs`, with checked examples under the items they use
- `/obsidian`: the backend. Quickstart, the IR, the Rust library, the JIT,
  objects and linking, GPU kernels, targets, the instruction reference
- `/community`: where to report bugs, contribute and get editor support

Everything from Vertex v1 (actors, protocols, kernels, VSX/VSS, C++
modules, the old solutions pages and package index) is gone.
