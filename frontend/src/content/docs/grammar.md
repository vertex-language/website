# Grammar

The complete grammar of Vertex source files. Every construct the compiler accepts is written here as a production, with notes on how it reads.

The grammar is split across these pages:

| Page | Covers |
| --- | --- |
| [Lexical structure](/docs/grammar-lexical) | Input format, keywords, identifiers, comments, whitespace, literals, punctuation, token trees |
| [Items](/docs/grammar-items) | Source files, `package` and `import`, conditional compilation, functions, structs, classes, enums, unions, constants, statics, traits, `implement` blocks, `extern` blocks, generics |
| [Attributes](/docs/grammar-attributes) | `@` attributes, code generation and debugger attributes |
| [Statements](/docs/grammar-statements) | Statements, `let` and `var`, `let … else` |
| [Expressions](/docs/grammar-expressions) | Every expression, operator precedence, loops, `if`, `match`, `await`, function literals |
| [Patterns](/docs/grammar-patterns) | Literal, identifier, struct, tuple, slice, range and or-patterns |
| [Types](/docs/grammar-types) | Type paths, tuples, arrays, slices, references, pointers, function types, trait objects, bounds |
| [Paths and visibility](/docs/grammar-names) | Paths with `.`, `public` and `internal` |
| [Inline assembly](/docs/grammar-asm) | `asm` and `globalAsm` |
| [Index of productions](/docs/grammar-index) | Every production, alphabetically, linked to where it's defined |

## Notation

| Notation | Meaning |
| --- | --- |
| `Name -> Expression` | A production. Continuation lines are indented. |
| `@root Name -> …` | A root production: not used by any other production. |
| `UPPER_CASE` | A lexer token, such as `IDENTIFIER`. |
| `CamelCase` | A syntactic production, such as `LetStatement`. |
| `` `text` `` | Exactly these characters. |
| `A B`, `A \| B`, `( … )` | Sequence, ordered choice (first match wins), grouping. Sequence binds tighter than `\|`. |
| `X?`, `X*`, `X+` | Optional, zero or more, one or more. |
| `X{a..b}`, `X{a..=b}`, `X{n}` | Bounded and counted repetitions. |
| `!X` | Negative lookahead. |
| `` [`a`-`z`] ``, `` ~[ … ] `` | Character sets and their complements. |
| `A ^ B` | Hard cut: once *A* matches, *B* must match. |
| `U+0060`, `<text>`, `X _except y_` | A code point, an English description, a modification of the rule before. |
| `X[^name]` | A note, listed under the block. |

For example, this is how a function is declared:

```grammar
Function ->
    FunctionQualifiers `func` Receiver? IDENTIFIER GenericParams?
        `(` FunctionParameters? `)`
        FunctionReturnType? WhereClause?
        BlockExpression?
```

## Line breaks

Statements, fields, enum variants and match arms are separated by line breaks. The productions use `Terminator` (`;` or `LINE_END`) wherever one thing ends and the next begins. Which line feeds become `LINE_END` follows four rules:

1. **Only where a terminator is allowed.** A line feed becomes `LINE_END` only where the statement, declaration, field, variant or arm before it is complete. Everywhere else it is whitespace. Inside `( )` and `[ ]`, and in comma-separated lists such as struct literals, parameters and generic arguments, line feeds are always whitespace.
2. **Unless the next line continues.** Even where a terminator is allowed, a line feed is whitespace if the next line starts with:
   - `.`, so method chains can break before each call
   - a binary operator followed by whitespace, or `as` (`+ x`, `&& y`). A prefix operator written against its operand (`-x`, `!done`, `*p`, `&v`) starts a new statement
   - `where` or `else`
   - `{`, when the line before ended a declaration header (`func`, `struct`, `class`, `enum`, `union`, `trait`, `implement`, `extern`) that may take a body
3. **Comments don't count.** A line that ends in a comment ends at its last token, and blank lines are like a single line feed.
4. **`;` still works** between statements, fields, variants or arms on one line. The formatter never writes it at the end of a line.

```vertex
let total = items
    .iter()
    .map(func(i) { i.price })
    .sum()

let ok = ready
    && connected

struct Point { x: float64; y: float64 }
```

## How the grammar reads

- **Paths and fields share `.`.** The parser reads `a.b.c` as a path. Name resolution then reads the segments after a value as field accesses or a method call, the way `pkg.Name` differs from `x.field`.
- **`&a T` versus `&T`.** After `&`, an identifier, `static` or `_` followed on the same line by `mut` or a type is a lifetime (`&a string`, `&static string`, `&a mut Task`). Otherwise the token after `&` begins the type (`&string`, `&[uint8]`). In generic parameters, lifetimes and types share one syntax and are told apart by case: `camelCase` lifetimes, `PascalCase` types.
- **`func(T)` versus raw function pointers.** A function type with no qualifier, `func(uint)`, is a function value. With `unsafe` or `extern` it is a raw function pointer: `unsafe extern "C" func(…)`.
- **A literal versus a flat receiver.** At item level, `func (t: &Task) isOpen()` has a name after the parentheses. A function literal, `func(t) { … }`, is followed by `{` or `->`.
- **Generics on flat receivers.** Type parameters in a receiver's type are introduced by naming them: `func (s: &Stack<T>) push(v: T)`. Bounds on them need an `implement` block.
- **Loop labels are plain names.** `outer: for … { break outer }`. In `break name …`, `name` is the label when an enclosing loop or labeled block has that label, and the start of the value otherwise. To break with a value that shares a label's name, parenthesize it: `break (outer)`.
- **Generic arguments in expressions.** `make<float64>()`, `Vec<int32>.new()`, `Option<int32>.None` and `xs.sum<uint64>()`. After a name, `<` starts generic arguments when everything up to the matching `>` is made of types and the `>` is followed by `(`, `.`, `{`, `?`, a closing bracket, `,`, `;` or a line break. Otherwise `<` is less-than, so `a < b` stays a comparison. A constant argument that is a bare name goes in braces: `count<{ n }>()`.
- **Give literals a type, not a suffix.** Write `let x: uint8 = 1`, or `(1 as uint64).leadingZeros()` to call a method on a literal.
- **Reserved words.** `fn`, `mod`, `move`, `pub`, `crate` and `super` are reserved and can't be used as names.
- **Struct-like enum variants use line breaks too.** `Parse { line: int64; message: string }` follows the struct field rule.
- **`extern type` lives inside an extern block.** `extern "C" { type FILE }`.
