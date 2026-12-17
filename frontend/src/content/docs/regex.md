# Regular expressions

Linear-time, Unicode-aware regular expressions with zero external dependencies.

## Add the package

```bash
vertex add regex
```

```snippet:regex
```

Compiled patterns run in guaranteed O(mn) time via a UTF-8 byte automaton, literal prefix prefiltering, a bounded lazy DFA and a PikeVM capture engine.

## Raw strings and captures

Use raw string literals (`r"..."`) so backslashes never need double-escaping. Index captures by name (`&caps["year"]`) or position (`&caps[0]`), or unpack fixed-arity matches with `caps.extract<N>()`.

## Replacing and multi-pattern sets

- `re.replace` and `re.replaceAll` return `Cow<a, Str>` (no allocation when nothing matches) and support `$1`/`$name` templates, `NoExpand` literals and closure replacers (`replaceAllWith`).
- `RegexSet` matches many patterns in a single pass.
- `regex/bytes` runs the same engine directly on `&[uint8]` slices.
- Disable the default `unicode` feature (`--no-default-features`) for minimal ASCII-only builds.

## Reference

- [`regex`](/packages/regex): `Regex`, `RegexSet`, `RegexBuilder`, `Captures`, `Match` and `NoExpand`
- [`regex/bytes`](/packages/regex/bytes): raw byte slice matching
