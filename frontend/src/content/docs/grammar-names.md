# Paths and visibility

How names are written with `.`, and how `public` and `internal` control who can see them.

## Paths

*Simple paths*

```grammar
SimplePath ->
    SimplePathSegment (`.` SimplePathSegment)*

SimplePathSegment -> IDENTIFIER
```

*Paths in expressions*

```grammar
PathInExpression ->
    PathExprSegment (`.` PathExprSegment)*

PathExprSegment -> PathIdentSegment GenericArgs?

PathIdentSegment ->
    IDENTIFIER | `self` | `Self`

GenericArgs ->
      `<` GenericArgList? `>`
    | `(` TypeList? `)` RaisesClause? (`->` TypeNoBounds)?

GenericArgList ->
    ( GenericArg `,` )* GenericArg `,`?

TypeList ->
    ( Type `,` )* Type `,`?

GenericArg ->
    Lifetime | Type | GenericArgsConst | GenericArgsBinding | GenericArgsBounds

GenericArgsConst ->
      BlockExpression
    | LiteralExpression
    | `-` LiteralExpression
    | SimplePathSegment

GenericArgsBinding ->
    TypePathSegment `=` Type

GenericArgsBounds ->
    TypePathSegment `:` Bounds?
```

*Qualified paths*

```grammar
QualifiedPathInExpression -> QualifiedPathType (`.` PathExprSegment)+

QualifiedPathType -> `<` Type (`as` TypePath)? `>`

QualifiedPathInType -> QualifiedPathType (`.` TypePathSegment)+
```

*Paths in types*

```grammar
TypePath -> TypePathSegment (`.` TypePathSegment)*

TypePathSegment -> PathIdentSegment GenericArgs?
```

## Visibility and privacy

```grammar
Visibility ->
      `public`
    | `internal`
```
