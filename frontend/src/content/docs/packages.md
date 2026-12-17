# Packages and modules

Organize code into packages, and packages into modules.

## Packages

A folder is a package, and every `.vs` file in it belongs to it, with no list of files to keep. The `package` line at the top of each file says what the folder builds: `package main` is a program, and any other name is a library.

```text
geo/
├── vs.mod
├── main.vs
└── geometry/
    └── geometry.vs
```

```snippet:packageGeometry
```

```snippet:packageMain
```

```bash
vertex run
```

## Modules

A module is a folder with a `vs.mod` and every package under it, as in Go. A module is built as one unit, has one version, and is what `vertex add` adds as a dependency.

The folder holding `vs.mod` is the module's root package. A library module can carry programs too: any folder under it whose files say `package main`, such as `examples/hello/`, is a program that imports the library by name. `vertex build` builds the library and every program, and `vertex run ./examples/hello` runs one.

## Imports

Imports are string paths.

| Import | Brings in |
| :--- | :--- |
| `import "fs"` | The package, as `fs` |
| `import { HashMap } from "collections"` | Single names |
| `import geo, { Rect } from "./geometry"` | Both |
| `public import { Serialize } from "serial_derive"` | Re-exports names publicly |

A path says who owns what it names: a bare name (`"fs"`, `"http"`) belongs to the Vertex project, `"@acme/web"` is a community module under its owner's scope, and `"./geometry"` is a folder in your own module.

`Option`, `Result`, `Vec`, `Box` and the common traits need no import.

## Code for one platform

`@cfg(...)` before a function, type or import keeps it only on the targets it names:

```vertex
@cfg(target_os = "windows")
import { Rc } from "rc"

@cfg(target_os = "macos")
func platform() -> &static string { "mac" }

@cfg(not(target_os = "macos"))
func platform() -> &static string { "other" }
```

It can test `target_os`, `target_family`, `target_arch`, `unix`, `windows` and `feature`, combined with `all`, `any` and `not`. A `vs.mod` scopes platform-specific dependencies inside a [`target { ... }` block](/docs/dependencies#vs-mod).

## Visibility

Names are private to their package unless you mark them:

- `internal`: visible to the whole module
- `public`: visible to everyone
