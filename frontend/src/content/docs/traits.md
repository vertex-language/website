# Traits and generics

Describe shared behavior and write code that works over any type that has it.

## Define a trait

A trait describes behavior. `implement … for` gives it to a type.

```snippet:traits
```

## Write generic code

A generic function names its type parameters in angle brackets and the traits they need: `biggest<T: Shape>` works for any `T` that implements `Shape`. Generics are specialized at compile time, so they cost nothing at run time.

## Pick an implementation at run time

`dyn Shape` is any type that implements `Shape`, chosen at run time. Put it behind a pointer such as `Box<dyn Shape>` to keep different shapes in one `Vec`.
