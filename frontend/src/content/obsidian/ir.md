# The IR

Obsidian's input is an SSA IR with ten value types, block parameters instead of phi nodes, and a text format, `.obs`, that round-trips exactly.

## A first look

A module names its target, declares its data and external functions, and defines functions made of blocks:

```obs
module @demo
target arch=aarch64, os=macos, abi=darwin

export fn @sum_to(%v0: i64) -> i64 {
entry:
    %v1 = i64.const 0
    br loop(%v1, %v1)

loop(%v2: i64, %v3: i64):
    %v4 = i64.cmp.slt %v2, %v0
    br_if %v4, body, exit

body:
    %v5 = i64.add %v3, %v2
    %v6 = i64.add %v2, 1
    br loop(%v6, %v5)

exit:
    ret %v3
}
```

## Design

- **Block parameters, not phi nodes.** Where control flow joins, branches pass values explicitly: `br loop(%next, %acc)`. Each block parameter is itself a value.
- **Signless integers.** `i8` through `i128` carry no sign. Signed and unsigned behaviour lives on the instruction: `div.s` and `div.u`, `shr.s` and `shr.u`, `cmp.slt` and `cmp.ult`, `ext.s` and `ext.u`.
- **No aggregates in SSA.** Structs, arrays and unions live in memory (stack slots, constants, globals, thread-locals) and are reached through a `ptr` and byte offsets. The optimizer's scalar replacement and `mem2reg` passes turn stack aggregates that don't escape back into registers.
- **Compact.** Every instruction is one 16-byte node, four to a cache line, and a value is an index into the function's array of nodes.
- **No standard library needed.** The IR, its parser, printer and verifier depend only on `core` and `alloc`.

## Types

| Type | Width | Notes |
| --- | --- | --- |
| `void` | 0 | No value: `store`, `br`, `br_if`, `ret`, `trap`, `mem.fence` |
| `i1` | 1 bit | A condition, from comparisons, overflow checks and compare-and-swap |
| `i8`, `i16`, `i32`, `i64` | 8–64 bits | Signless integers |
| `i128` | 128 bits | Signless, kept in a pair of registers |
| `f32`, `f64` | 32, 64 bits | IEEE 754 floats |
| `ptr` | Target width | An opaque address: 64 bits on x86-64 and AArch64 |
| `v128` | 128 bits | A SIMD vector, read as `i8x16`, `i16x8`, `i32x4`, `i64x2`, `f32x4` or `f64x2` |

## Modules

A module holds its target and five kinds of declaration, all named with `@`:

| Declaration | Text | Holds |
| --- | --- | --- |
| Constant | `const @MSG: [17 x i8] = "…", align=1` | Read-only bytes |
| Global | `global @count: i64 = 0` | Mutable static storage |
| Thread-local | `tls @depth: i32` | Per-thread storage |
| External function | `extern cc(c) fn @puts(%p: ptr) -> i32` | A function defined elsewhere |
| Function | `export fn @main() -> i32 { … }` | Code |

Pointers inside static data, such as vtables and jump tables, are relocations: an offset, a symbol and an addend.

## Functions

```obs
export inline(always) fn @square(%x: i64) -> i64 {
entry:
    %r = i64.mul %x, %x
    ret %r
}
```

- **Linkage:** `local` (only this module), `export` (visible to the linker), `extern` (imported) or `weak`.
- **Calling convention:** the fast default, or `cc(c)`, `cc(cold)` or `cc(preserve)`.
- **Attributes:** `inline(hint | always | never)`, `cold`, `noreturn`, `no_prologue`, `variadic`, `align(N)`, `section("…")`, and `opt(none | size | minsize | speed)` to override the optimization level.

A function returns one value, several values in parentheses, or nothing.

## Blocks and control flow

The first block is `entry` and receives the function's parameters. Every other block declares its own parameters, and every branch into it passes exactly that many values of those types. Each block ends with exactly one terminator:

| Terminator | Effect |
| --- | --- |
| `br target(args…)` | Jump |
| `br_if %cond, then(args…), else(args…)` | Branch on an `i1`. `br_if.likely` and `br_if.unlikely` add a hint |
| `br_table %index, default=bb, [0: bb0, …]` | Multi-way switch. Dense tables become jump tables |
| `ret %a, %b` | Return zero, one or two values |
| `tailcall @f(args…)` | Call in constant stack, returning what it returns |
| `call.unwind @f(args…) -> ok(…), unwind pad(…)` | A call that may throw, with a landing pad |
| `resume.unwind %exception` | Continue unwinding |
| `trap` | Stop the program |

## Two results

Some instructions produce two values, such as a quotient and remainder, a result and an overflow flag, or the high and low halves of a wide multiply:

```obs
%sum, %overflowed = i64.add.ovf_s %a, %b
%q, %r = i64.divrem.u %a, %b
```

## Comments

`;` and `//` start a comment that runs to the end of the line.

## The verifier

`obsidian verify --strict` (or `verify_module_with_options` in the library) checks, before anything else runs:

1. Every symbol and relocation points at something that exists.
2. Every block ends in exactly one terminator, and `entry` matches the function's parameters.
3. Every index into the function's tables is in range.
4. Every operand has the type its instruction needs, and every branch passes the right number and types of values.
5. Every value is defined before it's used, in a block that dominates the use.
6. In strict mode, every value's use count is exact.

## Bitcode

The same module can be stored as `.obsbc` bitcode, a compact binary form that loads faster than text. Text and bitcode hold exactly the same information.

## Grammar

```text
module        ::= module_hdr? target_hdr? top_decl* ;

module_hdr    ::= "module" "@" ident ;
target_hdr    ::= "target" ( target_triple | target_kv ("," target_kv)* ) ;
target_kv     ::= ("arch" "=" ident) | ("os" "=" ident) | ("abi" "=" ident) ;

top_decl      ::= const_decl | global_decl | tls_decl | extern_fn | func_def ;

const_decl    ::= "const" "@" ident ":" "[" uint "x" "i8" "]" ("=" string_lit)? ("," "align" "=" uint)? ;
global_decl   ::= "global" "@" ident ":" type ("=" int_lit)? ("," "align" "=" uint)? ;
tls_decl      ::= "tls" "@" ident ":" ( "[" uint "x" "i8" "]" | type ("=" int_lit)? ) ("," "align" "=" uint)? ;

extern_fn     ::= "extern" call_conv? "fn" "@" ident "(" ext_params? ")" ret_spec? ;
ext_params    ::= typed_param ("," typed_param)* ("," "...")? | "..." ;

func_def      ::= linkage fn_attr* "fn" "@" ident "(" fn_params? ")" ret_spec? "{" block+ "}" ;
linkage       ::= "local" | "export" | "extern" | "weak" ;
call_conv     ::= "cc(c)" | "cc(cold)" | "cc(preserve)" ;
fn_attr       ::= call_conv | "inline(hint)" | "inline(always)" | "inline(never)"
                | "cold" | "noreturn" | "no_prologue" | "variadic" | "align(" uint ")" ;
fn_params     ::= typed_param ("," typed_param)* ;
typed_param   ::= "%" ident ":" type ;
ret_spec      ::= "->" ( type | "(" type ("," type)* ")" ) ;

block         ::= ident ( "(" fn_params ")" )? ":" inst* ;
inst          ::= ( lhs "=" )? op_expr ;
lhs           ::= "%" ident ( "," "%" ident )? ;

type          ::= "void" | "i1" | "i8" | "i16" | "i32" | "i64" | "i128"
                | "f32" | "f64" | "ptr" | "v128" ;
```

Every instruction is listed in the [instruction reference](/obsidian/instructions).
