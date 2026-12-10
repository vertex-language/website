# Vertex website: design brief

The question behind every choice: *if the team behind openai.com and its
developer docs designed a programming language's website, what would it
look like?* We borrow their visual language and their way of writing. We
don't borrow their name, logo, typeface or content, and nothing on the site
suggests a link to them.

A language site isn't a chat product, so their prompt-box home page doesn't
carry over. The home page leads with code instead. Their layout grid, type
scale, pill buttons, quiet grey panels and docs shell do carry over.

## What we measured (December 2026, 1440 × 900)

| | openai.com | developers.openai.com docs |
| :--- | :--- | :--- |
| Typeface | OpenAI Sans (proprietary), 300–700 | same |
| Body | 17px / 28px, −0.01em, `#000` | 16px / 24px, −0.01em, black at 90% |
| Section title | 22px / 500, −0.01em | 26px / 600, −0.02em |
| Display | 48px / 500, −0.03em | 30px / 600 page title |
| Small label | 14px / 500 | 14px / 400 sidebar, 14px / 600 group headings |
| Code | — | system mono (`SF Mono`, ui-monospace, Menlo…), 14px / 20px |
| Buttons | pill (`9999px`), 36–40px tall, 14px / 500; black primary, `rgba(0,0,0,.04)` secondary | same |
| Panels | full-bleed imagery, `#f9f9f9` grey panels | `#f9f9f9` panel, 16px radius; cards 1px `rgba(0,0,0,.1)` border, 10px radius |
| Grey ramp | `#f9f9f9 #f3f3f3 #e8e8e8 #cdcdcd #afafaf #8f8f8f #5d5d5d #414141 #303030 #212121 #181818` | same; secondary text `#5d5d5d` |
| Header | 64px, logo left, nav after it, pills at the right | 64px header, 47px grey section tab bar, 240px left sidebar, right "on this page" rail |
| Width | content to 1440px, 24px gutters | 1120px reading column inside the shell |

## Our system

- **Type.** Geist (SIL Open Font License), served as a variable font, set
  with the same tight tracking: −0.01em on body copy, down to −0.035em on
  display sizes. Their typeface is proprietary; of the open faces measured
  against it (Inter, Geist, Instrument Sans, Figtree, Hanken Grotesk, Onest)
  at 64px and 17px, Geist came closest in width. Code uses the same system
  mono stack as their docs, with GitHub's light syntax colours.
- **Colour.** Black on white, one grey ramp, no brand colour. Colour shows
  up only in code (syntax tokens) and in the artwork: soft, grainy colour
  fields rendered by `scripts/gen-art.mjs` (behind the home page's code
  showcase, the feature panels, the module thumbnails and the Obsidian
  banner). The artwork is generated, so the site carries no third-party
  imagery.
- **Shape.** Pills for every button and chip. 16–24px radii on panels,
  10px on cards. Hairline borders, no shadows except under a floating
  code window.
- **Mark.** The existing Vertex mark (`mark.svg`), with a text wordmark
  beside it.

## Writing

- Sentence case everywhere: page titles, headings, buttons, nav.
- Buttons are verbs: *Get started*, *Read the docs*, *Install Vertex*, *View on GitHub*.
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

- `/`: home. Hero, code showcase, key concepts, two features, official modules, the `vertex` command, call to action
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
