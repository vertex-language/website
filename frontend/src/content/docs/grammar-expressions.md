# Expressions

Every kind of expression, from literals and operators to loops, `match` and `await`, with operator precedence.

```grammar
Expression ->
      ExpressionWithoutBlock
    | ExpressionWithBlock

ExpressionWithoutBlock ->
    OuterAttribute* ExpressionWithoutBlockNoAttrs

ExpressionWithoutBlockNoAttrs ->
      LiteralExpression
    | PathExpression
    | OperatorExpression
    | GroupedExpression
    | ArrayExpression
    | AwaitExpression
    | IndexExpression
    | TupleExpression
    | TupleIndexingExpression
    | StructExpression
    | CallExpression
    | MethodCallExpression
    | FieldExpression
    | FunctionLiteral
    | AsyncBlockExpression
    | ContinueExpression
    | BreakExpression
    | RangeExpression
    | ReturnExpression
    | RaiseExpression
    | UnderscoreExpression
    | BuiltinExpression

ExpressionWithBlock ->
    OuterAttribute* ExpressionWithBlockNoAttrs

ExpressionWithBlockNoAttrs ->
      BlockExpression
    | ConstBlockExpression
    | UnsafeBlockExpression
    | LoopExpression
    | IfExpression
    | MatchExpression
    | TryExceptExpression

BuiltinExpression ->
      VecExpression
    | AsmExpression

VecExpression -> `vec` `[` ArrayElements? `]`
```

- `BuiltinExpression`: Built-ins with their own argument syntax. The others (`println`, `format`, `assert`, `panic`, …) are ordinary calls. `write` is a built-in only when its second argument is a string literal (`write(f, "{x}")`), so functions named `write` (`ptr.write`) keep the name.

*Expression precedence* (strongest first)

| Operator/Expression         | Associativity       |
|-----------------------------|---------------------|
| Paths          |                     |
| Method calls |                     |
| Field expressions | left to right   |
| Function calls, array indexing | |
| `?`             |                     |
| Unary `-` `!` `*` borrow | |
| `as`             | left to right       |
| `*` `/` `%` | left to right       |
| `+` `-` | left to right       |
| `<<` `>>` | left to right     |
| `&`     | left to right       |
| `^`     | left to right       |
| `\|` | left to right       |
| `==` `!=` `<` `>` `<=` `>=` | Require parentheses |
| `&&`     | left to right       |
| `\|\|` | left to right       |
| `..` `..=` | Require parentheses |
| `=` `+=` `-=` `*=` `/=` `%=` `&=` `\|=` `^=` `<<=` `>>=` | right to left |
| `return` `break` `raise` function literals  | |

### Literal expressions

```grammar
LiteralExpression ->
      CHAR_LITERAL
    | STRING_LITERAL
    | RAW_STRING_LITERAL
    | BYTE_LITERAL
    | BYTE_STRING_LITERAL
    | RAW_BYTE_STRING_LITERAL
    | C_STRING_LITERAL
    | RAW_C_STRING_LITERAL
    | INTEGER_LITERAL
    | FLOAT_LITERAL
    | `true`
    | `false`
```

### Path expressions

```grammar
PathExpression ->
      PathInExpression
    | QualifiedPathInExpression
```

### Block expressions

```grammar
BlockExpression ->
    `{`
        Statements?
    `}`

Statements ->
    Terminator* Statement ( Separation Statement )* Terminator*
```

*`async` blocks*

```grammar
AsyncBlockExpression -> `async` BlockExpression
```

*`const` blocks*

```grammar
ConstBlockExpression -> `const` BlockExpression
```

*`unsafe` blocks*

```grammar
UnsafeBlockExpression -> `unsafe` BlockExpression
```

### Operator expressions

```grammar
OperatorExpression ->
      BorrowExpression
    | DereferenceExpression
    | TryPropagationExpression
    | NegationExpression
    | ArithmeticOrLogicalExpression
    | ComparisonExpression
    | LazyBooleanExpression
    | TypeCastExpression
    | AssignmentExpression
    | CompoundAssignmentExpression
```

*Borrow operators*

```grammar
BorrowExpression ->
      (`&`|`&&`) Expression
    | (`&`|`&&`) `mut` Expression
    | (`&`|`&&`) `raw` `const` Expression
    | (`&`|`&&`) `raw` `mut` Expression
```

*The dereference operator*

```grammar
DereferenceExpression -> `*` Expression
```

*The try propagation expression*

```grammar
TryPropagationExpression -> Expression `?`
```

*Negation operators*

```grammar
NegationExpression ->
      `-` Expression
    | `!` Expression
```

*Arithmetic and logical binary operators*

```grammar
ArithmeticOrLogicalExpression ->
      Expression `+` Expression
    | Expression `-` Expression
    | Expression `*` Expression
    | Expression `/` Expression
    | Expression `%` Expression
    | Expression `&` Expression
    | Expression `|` Expression
    | Expression `^` Expression
    | Expression `<<` Expression
    | Expression `>>` Expression
```

*Comparison operators*

```grammar
ComparisonExpression ->
      Expression `==` Expression
    | Expression `!=` Expression
    | Expression `>` Expression
    | Expression `<` Expression
    | Expression `>=` Expression
    | Expression `<=` Expression
```

*Lazy boolean operators*

```grammar
LazyBooleanExpression ->
      Expression `||` Expression
    | Expression `&&` Expression
```

*Type cast expressions*

```grammar
TypeCastExpression -> Expression `as` TypeNoBounds
```

*Assignment expressions*

```grammar
AssignmentExpression -> Expression `=` Expression
```

*Compound assignment expressions*

```grammar
CompoundAssignmentExpression ->
      Expression `+=` Expression
    | Expression `-=` Expression
    | Expression `*=` Expression
    | Expression `/=` Expression
    | Expression `%=` Expression
    | Expression `&=` Expression
    | Expression `|=` Expression
    | Expression `^=` Expression
    | Expression `<<=` Expression
    | Expression `>>=` Expression
```

### Grouped expressions

```grammar
GroupedExpression -> `(` Expression `)`
```

### Array and index expressions

*Array expressions*

```grammar
ArrayExpression -> `[` ArrayElements? `]`

ArrayElements ->
      Expression ( `,` Expression )* `,`?
    | Expression `;` Expression
```

*Array and slice indexing expressions*

```grammar
IndexExpression -> Expression `[` Expression `]`
```

### Tuple and index expressions

*Tuple expressions*

```grammar
TupleExpression -> `(` TupleElements? `)`

TupleElements -> ( Expression `,` )+ Expression?
```

*Tuple indexing expressions*

```grammar
TupleIndexingExpression -> Expression `.` TUPLE_INDEX
```

### Struct expressions

```grammar
StructExpression ->
    PathInExpression `{` (StructExprFields | StructBase)? `}`

StructExprFields ->
    StructExprField (`,` StructExprField)* (`,` StructBase | `,`?)

StructExprField ->
    OuterAttribute*
    (
        IDENTIFIER
      | (IDENTIFIER | TUPLE_INDEX) `:` Expression
    )

StructBase -> `..` Expression
```

### Call expressions

```grammar
CallExpression -> Expression `(` CallParams? `)`

CallParams -> Expression ( `,` Expression )* `,`?
```

### Method call expressions

*Method-call expressions*

```grammar
MethodCallExpression -> Expression `.` PathExprSegment `(`CallParams? `)`
```

### Field access expressions

```grammar
FieldExpression -> Expression `.` IDENTIFIER
```

### Function literals

```grammar
FunctionLiteral ->
    `async`?
    `func` `(` ClosureParameters? `)` RaisesClause? ( `->` TypeNoBounds )?
    BlockExpression

ClosureParameters -> ClosureParam (`,` ClosureParam)* `,`?

ClosureParam -> OuterAttribute* PatternNoTopAlt ( `:` Type )?
```

- `FunctionLiteral`: `func(t) { t.isOpen() }`. No `move`; a literal that escapes takes ownership of its captures. With `raises E` and no `->`, the success type is inferred.

### Loop expressions

*Loops and other breakable expressions*

```grammar
LoopExpression ->
    LoopLabel? (
        InfiniteLoopExpression
      | PredicateLoopExpression
      | IteratorLoopExpression
      | LabelBlockExpression
    )
```

*Infinite loops*

```grammar
InfiniteLoopExpression -> `loop` BlockExpression
```

*Predicate loops*

```grammar
PredicateLoopExpression -> `while` Conditions BlockExpression
```

*Iterator loops*

```grammar
IteratorLoopExpression ->
    `for` Pattern `in` Expression _except [StructExpression]_ BlockExpression
```

*Loop labels*

```grammar
LoopLabel -> IDENTIFIER `:`
```

*`break` expressions*

```grammar
BreakExpression -> `break` IDENTIFIER? Expression?
```

*Labeled block expressions*

```grammar
LabelBlockExpression -> BlockExpression
```

*`continue` expressions*

```grammar
ContinueExpression -> `continue` IDENTIFIER?
```

### Range expressions

```grammar
RangeExpression ->
      RangeExpr
    | RangeFromExpr
    | RangeToExpr
    | RangeFullExpr
    | RangeInclusiveExpr
    | RangeToInclusiveExpr

RangeExpr -> Expression `..` Expression

RangeFromExpr -> Expression `..`

RangeToExpr -> `..` Expression

RangeFullExpr -> `..`

RangeInclusiveExpr -> Expression `..=` Expression

RangeToInclusiveExpr -> `..=` Expression
```

### If expressions

*`if` expressions*

```grammar
IfExpression ->
    `if` Conditions BlockExpression
    (`else` ( BlockExpression | IfExpression ) )?

Conditions ->
      Expression _except [StructExpression]_
    | LetChain

LetChain -> LetChainCondition ( `&&` LetChainCondition )*

LetChainCondition ->
      Expression _except [ExcludedConditions]_
    | OuterAttribute* `let` Pattern `=` Scrutinee _except [ExcludedConditions]_

@root ExcludedConditions ->
      StructExpression
    | LazyBooleanExpression
    | RangeExpr
    | RangeFromExpr
    | RangeInclusiveExpr
    | AssignmentExpression
    | CompoundAssignmentExpression
```

### Match expressions

*`match` expressions*

```grammar
MatchExpression ->
    `match` Scrutinee `{`
        MatchArms?
    `}`

Scrutinee -> Expression _except [StructExpression]_

MatchArms ->
    Terminator* MatchArmWithBody ( Separation MatchArmWithBody )* Terminator*

MatchArmWithBody -> MatchArm `=>` Expression

MatchArm -> OuterAttribute* Pattern MatchArmGuard?

MatchArmGuard -> `if` MatchConditions

MatchConditions ->
     MatchGuardChain
   | Expression

MatchGuardChain -> MatchGuardCondition ( `&&` MatchGuardCondition )*

MatchGuardCondition ->
     Expression _except [ExcludedMatchConditions]_
   | OuterAttribute* `let` Pattern `=` MatchGuardScrutinee

MatchGuardScrutinee -> Expression _except [ExcludedMatchConditions]_

@root ExcludedMatchConditions ->
      LazyBooleanExpression
    | RangeExpr
    | RangeFromExpr
    | RangeInclusiveExpr
    | AssignmentExpression
    | CompoundAssignmentExpression
```

- `MatchArmWithBody`: One arm and its body.

### Try expressions

*`try … except` expressions*

```grammar
TryExceptExpression ->
    `try` RaisesClause? BlockExpression `except` IDENTIFIER? BlockExpression
```

- `TryExceptExpression`: `try … except` with blocks, an expression like `if … else`. A `?` or `raise` in the first block goes to the second, which can name the error. There is exactly one `except` and it catches every error; a `PascalCase` name in it is an error, since it would look like a filter. With a `RaisesClause`, errors convert to its type with `From`; without one they must all have the same type.

### Return expressions

*`return` expressions*

```grammar
ReturnExpression -> `return` Expression?
```

### Raise expressions

*`raise` expressions*

```grammar
RaiseExpression -> `raise` Expression
```

- `RaiseExpression`: `raise e` is `Err(e)?`, of type `never`.

### Await expressions

```grammar
AwaitExpression -> Expression `.` `await`
```

### Underscore expressions

*`_` expressions*

```grammar
UnderscoreExpression -> `_`
```
