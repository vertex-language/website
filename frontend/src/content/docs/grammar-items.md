# Items

Source files, packages and imports, conditional compilation, and everything that can be declared at the top level: functions, types, traits, implementations and constants.

## Source files and packages

```grammar
@root SourceFile ->
    Terminator*
    ( PackageDeclaration Separation )?
    ( ImportDeclaration Separation )*
    ItemList?

PackageDeclaration -> OuterAttribute* `package` IDENTIFIER

ImportDeclaration ->
      `import` STRING_LITERAL
    | `import` ImportClause `from` STRING_LITERAL

ImportClause ->
      IDENTIFIER ( `,` NamedImports )?
    | NamedImports

NamedImports -> `{` ( ImportSpec ( `,` ImportSpec )* `,`? )? `}`

ImportSpec -> IDENTIFIER ( `as` IDENTIFIER )?

ItemList -> Terminator* Item ( Separation Item )* Terminator*
```

- `SourceFile`: A source file: an optional package declaration, imports, then items.
- `PackageDeclaration`: The package clause. Attributes on it apply to the whole package, and a `///` comment above it is the package's documentation.
- `ImportDeclaration`: `import "fs"`, which binds the last path segment as a package, or `import … from "…"` for named items, an aliased package, or both.
- `ImportClause`: A package binding (`import geo from "./geometry"`), named bindings (`import { HashMap } from "collections"`), or both (`import http, { Error as HttpError } from "http"`).
- `NamedImports`: `{ A, B as C }`.
- `ImportSpec`: An imported item name, optionally renamed with `as`.
- `ItemList`: Items separated by line breaks or `;`.

## Conditional compilation

```grammar
ConfigurationPredicate ->
      ConfigurationOption
    | ConfigurationAll
    | ConfigurationAny
    | ConfigurationNot
    | `true`
    | `false`

ConfigurationOption ->
    IDENTIFIER ( `=` ( STRING_LITERAL | RAW_STRING_LITERAL ) )?

ConfigurationAll ->
    `all` `(` ConfigurationPredicateList? `)`

ConfigurationAny ->
    `any` `(` ConfigurationPredicateList? `)`

ConfigurationNot ->
    `not` `(` ConfigurationPredicate `)`

ConfigurationPredicateList ->
    ConfigurationPredicate (`,` ConfigurationPredicate)* `,`?
```

*The `cfg` attribute*

```grammar
@root CfgAttribute -> `cfg` `(` ConfigurationPredicate `)`
```

*The `cfg_attr` attribute*

```grammar
@root CfgAttrAttribute -> `cfgAttr` `(` ConfigurationPredicate `,` CfgAttrs? `)`

CfgAttrs -> Attr (`,` Attr)* `,`?
```

## Items

```grammar
Item ->
    OuterAttribute* VisItem

VisItem ->
    Visibility?
    (
        Function
      | TypeAlias
      | Struct
      | Class
      | Enumeration
      | Union
      | ConstantItem
      | StaticItem
      | Trait
      | Implementation
      | ExternBlock
      | GlobalAsm
    )
```

### Functions

```grammar
Function ->
    FunctionQualifiers `func` Receiver? IDENTIFIER GenericParams?
        `(` FunctionParameters? `)`
        RaisesClause? FunctionReturnType? WhereClause?
        BlockExpression?

Receiver -> `(` OuterAttribute* `var`? IDENTIFIER `:` Type `)`

FunctionQualifiers ->
      `kernel`[^kernel]
    | `const`? `async`? ItemSafety?[^extern-safe] (`extern` Abi?)?

ItemSafety -> `safe`[^extern-safe] | `unsafe`

Abi -> STRING_LITERAL | RAW_STRING_LITERAL

FunctionParameters ->
      SelfParam `,`?
    | (SelfParam `,`)? FunctionParam (`,` FunctionParam)* `,`?

SelfParam -> OuterAttribute* ( ShorthandSelf | TypedSelf )

ShorthandSelf -> ( `&` Lifetime? `mut`? | `var` )? `self`

TypedSelf -> `var`? `self` `:` Type

FunctionParam -> OuterAttribute* ( FunctionParamPattern | `...` )

FunctionParamPattern -> PatternNoTopAlt `:` ( Type | `...` )

FunctionReturnType -> `->` Type

RaisesClause -> `raises` ErrorType

ErrorType -> TypeNoBounds _except one that ends in a function type_
```

- `[^extern-safe]`: The `safe` function qualifier is only allowed semantically within `extern` blocks.
- `[^kernel]`: `kernel func f` is `@kernel func f`, a GPU kernel. It is allowed only on a top-level function without a `Receiver` or a `RaisesClause`, and not one that returns a `Result`.

- `RaisesClause` and `ErrorType`: `func f() raises E -> T` is `func f() -> Result<T, E>`, and the body's value is wrapped in `Ok`; without `-> T`, `T` is `()`. The clause belongs to the parameter list right before it. A function type as the error type needs parentheses, `raises (func(int)) -> T`, because the `->` could belong to either.
- `Receiver`: `func (t: &Task) isOpen()`. `var` makes it a mutable binding, as on any parameter: `func (var t: Task) bumped()`.

### Type aliases

```grammar
TypeAlias ->
    `type` IDENTIFIER GenericParams? ( `:` Bounds? )?
        WhereClause?
        ( `=` Type WhereClause?)?
```

### Structs

```grammar
Struct ->
      StructStruct
    | TupleStruct

StructStruct ->
    `struct` IDENTIFIER GenericParams? WhereClause? ( `{` StructFields? `}` )?

TupleStruct ->
    `struct` IDENTIFIER GenericParams? `(` TupleFields? `)` WhereClause?

StructFields -> Terminator* StructField ( Terminator+ StructField )* Terminator*

StructField -> OuterAttribute* Visibility? IDENTIFIER `:` Type

TupleFields -> TupleField (`,` TupleField)* `,`?

TupleField -> OuterAttribute* Visibility? Type

Class ->
    `class` IDENTIFIER GenericParams? WhereClause? `{` StructFields? `}`
```

- `Class`: A shared, reference-counted object: Fields as in a struct. No inheritance.

### Enumerations

```grammar
Enumeration ->
    `enum` IDENTIFIER GenericParams? WhereClause? `{` EnumVariants? `}`

EnumVariants -> Terminator* EnumVariant ( Terminator+ EnumVariant )* Terminator*

EnumVariant ->
    OuterAttribute* Visibility?
    IDENTIFIER ( EnumVariantTuple | EnumVariantStruct )? EnumVariantDiscriminant?

EnumVariantTuple -> `(` TupleFields? `)`

EnumVariantStruct -> `{` StructFields? `}`

EnumVariantDiscriminant -> `=` Expression
```

### Unions

```grammar
Union ->
    `union` IDENTIFIER GenericParams? WhereClause? `{` StructFields? `}`
```

### Constant items

```grammar
ConstantItem ->
    `const` ( IDENTIFIER | `_` ) `:` Type ( `=` Expression )?
```

### Static items

```grammar
StaticItem ->
    ItemSafety?[^extern-safety] `static` `var`? IDENTIFIER `:` Type ( `=` Expression )?
```

- `[^extern-safety]`: The `safe` and `unsafe` function qualifiers are only allowed semantically within `extern` blocks.

### Traits

```grammar
Trait ->
    `unsafe`? `trait` IDENTIFIER GenericParams? ( `:` Bounds? )? WhereClause?
    `{` AssociatedItems? `}`
```

### Implementations

```grammar
Implementation -> InherentImpl | TraitImpl

InherentImpl ->
    `implement` GenericParams? Type WhereClause? `{` AssociatedItems? `}`

TraitImpl ->
    `unsafe`? `implement` GenericParams? `!`? TypePath `for` Type
    WhereClause?
    `{` AssociatedItems? `}`
```

### External blocks

```grammar
ExternBlock ->
    `unsafe` `extern` Abi? `{` ExternalItems? `}`

ExternalItem ->
    OuterAttribute* (
        Visibility? StaticItem
      | Visibility? Function
      | ExternType
    )

ExternalItems -> Terminator* ExternalItem ( Separation ExternalItem )* Terminator*

ExternType -> `type` IDENTIFIER
```

- `ExternalItems`: Items separated by line breaks or `;`.
- `ExternType`: An opaque foreign type, used only behind a pointer:

### Generic parameters

```grammar
GenericParams -> `<` ( GenericParam (`,` GenericParam)* `,`? )? `>`

GenericParam -> OuterAttribute* ( LifetimeParam | TypeParam | ConstParam )

LifetimeParam -> Lifetime ( `:` LifetimeBounds? )?

TypeParam -> IDENTIFIER ( `:` Bounds? )? ( `=` Type )?

ConstParam ->
    `const` IDENTIFIER `:` Type
    ( `=` ( BlockExpression | IDENTIFIER | `-`?LiteralExpression ) )?
```

*Where clauses*

```grammar
WhereClause -> `where` ( WhereClauseItem `,` )* WhereClauseItem?

WhereClauseItem ->
      LifetimeWhereClauseItem
    | TypeBoundWhereClauseItem

LifetimeWhereClauseItem -> Lifetime `:` LifetimeBounds?

TypeBoundWhereClauseItem -> ForLifetimes? Type `:` Bounds?
```

### Associated items

```grammar
AssociatedItem ->
    OuterAttribute* Visibility? ( TypeAlias | ConstantItem | Function )

AssociatedItems -> Terminator* AssociatedItem ( Separation AssociatedItem )* Terminator*
```

- `AssociatedItems`: Items separated by line breaks or `;`.
