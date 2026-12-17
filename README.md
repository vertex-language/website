# Vertex website

The website for [Vertex](https://github.com/vertex-language): the home page, the docs and grammar, the language tour, the package reference, and the Obsidian backend's docs. [DESIGN.md](DESIGN.md) describes its type, colour, layout and writing style.

## Layout

| Path | Contents |
| --- | --- |
| `frontend/` | The site: a React and TypeScript single-page app built with Vite |
| `backend/` | A small Go HTTP server that serves the compiled bundle |

## Run locally

```bash
cd frontend
npm install
npm run dev
```

## Build and serve

```bash
cd frontend && npm ci && npm run build
cd ../backend && go build -o server .
STATIC_DIR=../frontend/dist PORT=8080 ./server
```

The server listens on `$PORT` (default `8080`) and serves the bundle in `$STATIC_DIR` (default `./dist`).

## Docker

```bash
docker build -t vertex-website .
docker run --rm -p 8080:8080 vertex-website
```

The image listens on port 8080 and honors `$PORT`, so it runs on Cloud Run as-is.

## Editing the docs

Each docs page is a Markdown file in `frontend/src/content/docs/`. Its `# Title` and first paragraph become the page's title and lead, and its `##` headings fill "On this page". `frontend/src/content/docs.ts` sets the order and groups that the sidebar and section tabs show.

Code samples come from [`vertex/docs/snippets`](https://github.com/vertex-language/vertex/tree/main/docs/snippets), which are checked to build and run. A fence written as ` ```snippet:hello ` shows `hello.vs`. To pick up changes to the snippets, regenerate `frontend/src/content/snippets.ts` from them rather than editing it by hand.

## Generated content

Some of the site is generated from the other repositories. Run these from this folder, with `vertex`, `obsidian`, `http`, `tls` and `crypto` checked out beside it:

| Command | Writes | From |
| --- | --- | --- |
| `node scripts/gen-api.mjs --vertex ../vertex --module http=../http --module tls=../tls --module crypto=../crypto` | `frontend/src/content/api/` | The public API of the standard library and the official modules |
| `node scripts/check-examples.mjs` | `frontend/src/content/examples/` | `examples/<package>/*.vs`, built and run with the installed `vertex`. `examples/showcase/` feeds the home page and needs a `vertex` built from main: set `VERTEX` and `VSC` to its binaries |
| `node scripts/gen-grammar.mjs` | `frontend/src/content/docs/grammar-*.md` | `vertex/src/doc/reference/grammar.md` |
| `node scripts/gen-seo.mjs` | `frontend/public/{meta.json,sitemap.xml,robots.txt,llms.txt}` | Per-route SEO metadata, sitemap, robots rules and AI index (`backend/main.go` injects `<head>` tags per route) |

### Package examples

Each example is a whole program in `examples/<package>/<name>.vs`, where `<package>` is the package name with `/` written as `-` (`encoding-hex`). It starts with a header:

```vertex
// title: Write a file and read it back
// for: writeTextBlocking, readTextBlocking
// run: build
package main
```

`for` names the functions, types or `Type.method`s the example sits under on the package page; without it, the example goes in the page's Examples section. `run: build` checks that it compiles without running it, for servers and code that needs the network. `check-examples.mjs` fails if any example doesn't build, and warns about a `for` name the page doesn't have.

The Obsidian pages are Markdown in `frontend/src/content/obsidian/`.

## License

MIT. See [LICENSE](LICENSE).
