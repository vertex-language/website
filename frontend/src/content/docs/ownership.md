# Ownership and borrowing

How Vertex manages memory without a garbage collector.

Every value has one owner. When the owner goes out of scope, the value is freed. You can lend a value to any number of readers (`&T`) or to one writer (`&mut T`), and the compiler checks every borrow.

```snippet:ownership
```

## Move a value

Passing a value such as a `string` to a function moves it: the function becomes its owner, and the old name can't be used again. Small values such as numbers are copied instead.

## Borrow a value

`&greeting` lends the value without giving it away. `&mut greeting` lends it to one writer, which can change it. While a value is lent to a writer, nothing else can read it.

## Lifetimes

A lifetime such as `a` ties a returned reference to the inputs it came from. In `longest<a>`, the result lives only as long as both arguments do. Most functions don't need one.

## What the compiler rules out

Because every borrow is checked, Vertex programs can't use memory after it's freed, free it twice, or read it while another thread writes it.
