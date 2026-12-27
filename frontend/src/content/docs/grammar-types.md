# Types

How types are written: paths, tuples, arrays, slices, references, pointers, function types, trait objects and bounds.

## Types

*Type expressions*

```grammar
Type ->
      TypeNoBounds
    | ImplTraitType
    | TraitObjectType

TypeNoBounds ->
      ParenthesizedType
    | ImplTraitTypeOneBound
    | TraitObjectTypeOneBound
    | TypePath
    | TupleType
    | FallibleType
    | ErrorType
    | NeverType
    | RawPointerType
    | ReferenceType
    | ArrayType
    | SliceType
    | InferredType
    | QualifiedPathInType
    | BareFunctionType
    | FunctionValueType
```

*Parenthesized types*

```grammar
ParenthesizedType -> `(` Type `)`
```

### Never type

```grammar
NeverType -> `never`
```

### Tuple types

```grammar
TupleType ->
      `(` `)`
    | `(` ( Type `,` )+ Type? `)`
```

*Types that can be an error*

```grammar
FallibleType -> `(` ( Type `,` )+ ErrorType `,`? `)`

ErrorType -> `error` ( `<` Type `>` )?
```

- `FallibleType` and `ErrorType`: `(T, error<E>)` is `Result<T, E>`, and `(A, B, error<E>)` is `Result<(A, B), E>`. A plain `error` is the type `AnyError`. `error` goes last: anywhere else among the types it is an error. As a function's return type, `error<E>` is `Result<(), E>`; elsewhere only a plain `error` is a type on its own.

### Array types

```grammar
ArrayType -> `[` Type `;` Expression `]`
```

### Slice types

```grammar
SliceType -> `[` Type `]`
```

### Pointer types

*References (`&` and `&mut`)*

```grammar
ReferenceType -> `&` Lifetime? `mut`? TypeNoBounds
```

*Raw pointers (`*const` and `*mut`)*

```grammar
RawPointerType -> `*` ( `mut` | `const` ) TypeNoBounds
```

### Function types

```grammar
BareFunctionType ->
    ForLifetimes? FunctionTypeQualifiers `func`
       `(` FunctionParametersMaybeNamedVariadic? `)`
       BareFunctionReturnType?

FunctionTypeQualifiers ->
      `unsafe` (`extern` Abi?)?
    | `extern` Abi?

FunctionValueType ->
    ForLifetimes? `func` `(` MaybeNamedFunctionParameters? `)`
        BareFunctionReturnType?

BareFunctionReturnType -> `->` TypeNoBounds

FunctionParametersMaybeNamedVariadic ->
    MaybeNamedFunctionParameters | MaybeNamedFunctionParametersVariadic

MaybeNamedFunctionParameters ->
    MaybeNamedParam ( `,` MaybeNamedParam )* `,`?

MaybeNamedParam ->
    OuterAttribute* ( ( IDENTIFIER | `_` ) `:` )? Type

MaybeNamedFunctionParametersVariadic ->
    ( MaybeNamedParam `,` )* MaybeNamedParam `,` OuterAttribute* `...`
```

- `FunctionValueType`: `func(uint)`, `func(&Task) -> bool`. Literals and named functions convert to it.

### Trait object types

*Trait objects*

```grammar
TraitObjectType -> `dyn` Bounds?

TraitObjectTypeOneBound -> `dyn` TraitBound?
```

### Impl trait type

*Impl trait*

```grammar
ImplTraitType -> `impl` Bounds?

ImplTraitTypeOneBound -> `impl` TraitBound?
```

### Inferred type

```grammar
InferredType -> `_`
```

## Trait and lifetime bounds

```grammar
Bounds -> Bound ( `+` Bound )* `+`?

Bound -> Lifetime | TraitBound | UseBound

TraitBound ->
      ( `?` | ForLifetimes )? TypePath
    | `(` ( `?` | ForLifetimes )? TypePath `)`

LifetimeBounds -> ( Lifetime `+` )* Lifetime?

Lifetime ->
      IDENTIFIER
    | `static`
    | `_`

UseBound -> `use` UseBoundGenericArgs

UseBoundGenericArgs ->
      `<` `>`
    | `<` ( UseBoundGenericArg `,`)* UseBoundGenericArg `,`? `>`

UseBoundGenericArg ->
      Lifetime
    | IDENTIFIER
    | `Self`
```

*Higher-ranked trait bounds*

```grammar
ForLifetimes -> `for` GenericParams
```
