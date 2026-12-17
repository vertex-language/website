# Macros

Generate code at compile time with hygienic declarative `macro` items and procedural macro modules.

## Declarative macros

A `macro` item matches token patterns and expands them before type checking. Call sites look like ordinary calls, with no `!`:

```snippet:macros
```

- Metavariables bind syntax fragments: `$x:expr`, `$t:ty`, `$name:ident`, `$p:pat`, `$s:stmt`, `$b:block`, `$i:item`, `$m:meta`, `$path:path`, `$tt:tt`, `$v:vis`, `$lit:literal`.
- Repetitions use `$(...),*`, `$(...),+` and `$(...)?`.
- Macros are hygienic: local bindings and loop labels created inside a macro do not collide with names at the call site.

## Procedural macros

For `@derive(...)`, custom attributes and function-like macros, create a macro module with `vertex new my-macros --macro` (which sets `kind = "macro"` in `vs.mod`):

```vertex
import { TokenStream } from "macros"
import { quote } from "quote"
import { DeriveInput, parseMacroInput } from "syntax"

@deriveMacro(TypeName)
public func deriveTypeName(input: TokenStream) -> TokenStream {
    let input: DeriveInput = match parseMacroInput(input) {
        Ok(i) => i
        Err(e) => return e.toCompileError()
    }
    let name = &input.ident
    quote {
        implement #name {
            public func typeName() -> &static string {
                stringify(#name)
            }
        }
    }
}
```

Use [`syntax`](/packages/syntax) to parse `macros.TokenStream` inputs into structured AST nodes and [`quote`](/packages/quote) to build output token streams with `#var` interpolation and `#(...)*` repetitions.

## Re-exporting macros

A library module can re-export derive macros from a companion macro module with `public import` behind an optional feature in `vs.mod`:

```vertex
@cfg(feature = "derive")
public import { Serialize, Deserialize } from "serial_derive"
```

## Reference

- [`macros`](/packages/macros): `TokenStream`, `TokenTree`, `Ident`, `Span` and `ToTokens`
- [`quote`](/packages/quote): `quote`, `quoteSpanned` and `formatIdent`
- [`syntax`](/packages/syntax): `DeriveInput`, `Data`, `Fields`, `Attribute` and full item parsing
