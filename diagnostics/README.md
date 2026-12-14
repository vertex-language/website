# Diagnostics on the home page

The home page's "The compiler checks it" panel shows what `vsc` reports for
these three programs. They are wrong on purpose, so `check-examples.mjs` doesn't
run them. To refresh the text in `frontend/src/content/showcase.ts`:

```bash
vertex build            # moved.vs, send.vs: in a module holding the file as main.vs
vertex run --gpu-check histogram.vs
vertex run histogram.vs # the wrong answer the check prevents
```
