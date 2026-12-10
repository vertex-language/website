# Patterns

The patterns used by `let`, `match`, `if let`, `for` and function parameters.

```grammar
Pattern -> `|`? PatternNoTopAlt  ( `|` PatternNoTopAlt )*

PatternNoTopAlt ->
      PatternWithoutModernRange
    | ModernRangePattern

PatternWithoutModernRange ->
      LiteralPattern
    | IdentifierPattern
    | WildcardPattern
    | RestPattern
    | ReferencePattern
    | StructPattern
    | TupleStructPattern
    | TuplePattern
    | GroupedPattern
    | SlicePattern
    | PathPattern
```

*Literal patterns*

```grammar
LiteralPattern -> `-`? LiteralExpression
```

*Identifier patterns*

```grammar
IdentifierPattern -> ( `ref` `mut`? | `var` )? IDENTIFIER ( `@` PatternNoTopAlt )?
```

*Wildcard pattern*

```grammar
WildcardPattern -> `_`
```

*Rest pattern*

```grammar
RestPattern -> `..`
```

*Range patterns*

```grammar
ModernRangePattern ->
      RangeExclusivePattern
    | RangeInclusivePattern
    | RangeFromPattern
    | RangeToExclusivePattern
    | RangeToInclusivePattern

RangeExclusivePattern ->
      RangePatternBound `..` RangePatternBound

RangeInclusivePattern ->
      RangePatternBound `..=` RangePatternBound

RangeFromPattern ->
      RangePatternBound `..`

RangeToExclusivePattern ->
      `..` RangePatternBound

RangeToInclusivePattern ->
      `..=` RangePatternBound

RangePatternBound ->
      LiteralPattern
    | PathExpression
```

*Reference patterns*

```grammar
ReferencePattern -> (`&`|`&&`) `mut`? PatternWithoutModernRange
```

*Struct patterns*

```grammar
StructPattern ->
    PathInExpression `{`
        StructPatternElements?
    `}`

StructPatternElements ->
      StructPatternFields (`,` | `,` StructPatternEtCetera)?
    | StructPatternEtCetera

StructPatternFields ->
    StructPatternField (`,` StructPatternField)*

StructPatternField ->
    OuterAttribute*
    (
        TUPLE_INDEX `:` Pattern
      | IDENTIFIER `:` Pattern
      | ( `ref` `mut`? | `var` )? IDENTIFIER
    )

StructPatternEtCetera -> `..`
```

*Tuple struct patterns*

```grammar
TupleStructPattern -> PathInExpression `(` TupleStructItems? `)`

TupleStructItems -> Pattern ( `,` Pattern )* `,`?
```

*Tuple patterns*

```grammar
TuplePattern -> `(` TuplePatternItems? `)`

TuplePatternItems ->
      Pattern `,`
    | RestPattern
    | Pattern (`,` Pattern)+ `,`?
```

*Grouped patterns*

```grammar
GroupedPattern -> `(` Pattern `)`
```

*Slice patterns*

```grammar
SlicePattern -> `[` SlicePatternItems? `]`

SlicePatternItems -> Pattern (`,` Pattern)* `,`?
```

*Path patterns*

```grammar
PathPattern -> PathExpression
```
