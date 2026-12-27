#!/usr/bin/env node
// Generates the API reference from Vertex sources: every public function,
// type, method, field, variant and constant, with its doc comment.
//
//   node scripts/gen-api.mjs [--vertex ../vertex] [--module http=../http ...]
//
// The official modules default to sibling checkouts: ../http, ../tls, ../crypto and so on.
//
// A bare import such as "sync" merges the package of that name from std,
// alloc and core, so the reference does too. Output goes to
// frontend/src/content/api/<name>.json, one file per package, plus index.json.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, '../frontend/src/content/api')

const args = process.argv.slice(2)
let vertexDir = path.join(here, '../../vertex')
const modules = []
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--vertex') vertexDir = args[++i]
  else if (args[i] === '--module') {
    const [name, dir] = args[++i].split('=')
    modules.push({ name, dir })
  }
}
// The official modules, in the order the site lists them.
if (!modules.length) {
  const names = ['http', 'tls', 'websocket', 'url', 'crypto', 'serial', 'json', 'regex', 'indexmap', 'tensor', 'safetensors', 'gguf', 'hf', 'tokenizer', 'jinja', 'nn', 'llm', 'window', 'quote', 'syntax', 'darwin', 'windows']
  for (const name of names) {
    const dir = path.join(here, '../..', name)
    if (!fs.existsSync(path.join(dir, 'vs.mod'))) throw new Error(`${name} isn't checked out at ${dir}`)
    modules.push({ name, dir })
  }
}

// Which packages the site documents, and how they're grouped.
const groups = [
  ['Core', ['fmt', 'string', 'str', 'char', 'option', 'result', 'error', 'cmp', 'clone', 'default', 'convert', 'hash', 'ops', 'iter', 'mem', 'num', 'any', 'marker', 'macros']],
  ['Data', ['collections', 'vec', 'slice', 'array', 'boxed', 'rc', 'cell', 'bytes', 'encoding/hex', 'encoding/base64']],
  ['System', ['fs', 'io', 'path', 'env', 'process', 'signal', 'random', 'ffi']],
  ['Concurrency', ['thread', 'sync', 'sync/atomic', 'channel', 'task', 'future', 'time']],
  ['Networking', ['net']],
  ['GPU', ['gpu', 'gpu/subgroup', 'gpu/cuda', 'gpu/metal', 'simd']],
]

const summaries = {
  fmt: 'Format values as text, and the traits that make a type printable.',
  string: 'string, the owned, growable UTF-8 text type.',
  str: 'Functions for working with borrowed text, &string.',
  char: 'The char type: a single Unicode scalar value.',
  option: 'Option, a value that may be missing.',
  result: 'Result, the outcome of something that can fail.',
  error: 'The Error trait, shared by every error type.',
  cmp: 'Compare and order values.',
  clone: 'Make explicit copies of values.',
  default: 'Give types a default value.',
  convert: 'Convert between types.',
  hash: 'Hash values, for maps and sets.',
  ops: 'The traits behind operators, indexing and calls.',
  iter: 'Iterators and the adapters that transform them.',
  mem: 'Sizes, swaps and other low-level memory helpers.',
  num: 'Numbers: parsing, limits and checked arithmetic.',
  any: 'Inspect types at run time.',
  marker: 'Marker traits such as Copy, Send and Sync.',
  macros: 'Token streams, spans and procedural macro support.',
  collections: 'Hash maps, sets, deques, priority queues and sorted maps.',
  vec: 'Vec, a growable list.',
  slice: 'Work with views into contiguous sequences.',
  array: 'Fixed-size arrays.',
  boxed: 'Box, a value on the heap with one owner.',
  rc: 'Rc and Weak: shared ownership within one thread.',
  cell: 'Change values behind a shared reference.',
  bytes: 'Byte buffers that are cheap to clone and slice.',
  'encoding/hex': 'Encode bytes as hexadecimal text and decode them back.',
  'encoding/base64': 'Encode bytes as Base64 text, standard or URL-safe, and decode them back.',
  fs: 'Read and write files and directories.',
  io: 'Readers, writers and the errors they return.',
  path: 'Build and take apart file system paths.',
  env: 'Arguments, environment variables and the working directory.',
  process: 'Run other programs and control this one.',
  signal: 'Handle operating system signals.',
  random: 'Random numbers from the operating system.',
  ffi: 'Types for talking to C.',
  thread: 'Spawn threads and wait for them.',
  sync: 'Share state between threads: Arc, Mutex, RwLock and more.',
  'sync/atomic': 'Atomic integers and flags.',
  channel: 'Send values between threads and tasks.',
  task: 'The async runtime: spawn, join, sleep and scopes.',
  future: 'The Future trait behind async and await.',
  time: 'Durations, instants and timers.',
  net: 'TCP, UDP, addresses and DNS lookups.',
  gpu: 'Kernels, devices, buffers and queues: run code on the GPU.',
  'gpu/subgroup': 'Exchange values between the lanes of a subgroup.',
  'gpu/cuda': 'NVIDIA tensor-core matrix multiply and asynchronous copies.',
  'gpu/metal': 'Apple GPU SIMD-group matrices.',
  simd: 'SIMD vectors: several numbers operated on together, on CPUs and GPUs.',
}

// ---------------------------------------------------------------- parsing

// Source-file and design-note references mean nothing to a reader of the site.
const SOURCE_REFS = [
  /\s*\(`[\w/]+\.vs`(?:,\s*`[\w/]+\.vs`)*\)/g, // (`h1.vs`)
  /,\s*`[\w/]+\.vs`(?=\))/g, // (`spawn`, `runtime.vs`)
  /,?\s*in `[\w/]+\.vs`/g, // in `task.vs`
]
const NOTE = /`[\w/]+\.md`|\b(BearSSL|bitsliced|S-box)\b/
const RUSTY = /\b(Rust|Rust's|rustc|tokio|tokio's|libstd|crate|crates)\b|\bas Go'?s?\b(?=[^.]*\bRust)/
const INTERNAL_PATH = /\s*\(`(?:(?:std|core|alloc)\/)?[\w/]+`\)(?=[.:])|\s*\(`(?:std|core|alloc)\/[\w/]+`\)/g
// Clauses that only compare with another language's library; the rest of the sentence stays.
const RUSTY_CLAUSES = [
  /,?\s*\((?:as|like|see) [^()]*\b(?:Rust|rustc|tokio)\b[^()]*\)/g,
  /,?\s*\b(?:as|like|matching|mirroring|following) (?:in )?(?:Rust|tokio|rustc|Rust's|tokio's)\b[^,.;:]*/g,
]

/** Remove sentences that compare with other languages' libraries, outside code fences. */
function cleanDoc(text) {
  const parts = text.split(/(```[\s\S]*?```)/)
  return parts
    .map((part, i) => {
      if (i % 2 === 1) return part.replace(/^```(\s*\n)/, '```vertex$1')
      return part
        .replace(INTERNAL_PATH, '')
        .replace(SOURCE_REFS[0], '')
        .replace(SOURCE_REFS[1], '')
        .replace(SOURCE_REFS[2], '')
        .split(/\n\n/)
        .map((para) =>
          para
            .split(/(?<=[.!?])\s+(?=[A-Z`(])/)
            .map((s) => RUSTY_CLAUSES.reduce((acc, re) => acc.replace(re, ''), s))
            .filter((s) => !RUSTY.test(s) && !NOTE.test(s))
            .join(' '),
        )
        .filter((p) => p.trim() !== '')
        .join('\n\n')
    })
    .map((part) => part.trim())
    .filter(Boolean)
    .join('\n\n')
    .replace(/[ \t]+\n/g, '\n')
    .trim()
}

/** The line with string literals and line comments blanked, for counting brackets. */
function codeOnly(line) {
  let out = ''
  let inStr = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (inStr) {
      if (c === '\\') {
        i++
        out += '  '
        continue
      }
      if (c === '"') inStr = false
      out += ' '
      continue
    }
    if (c === '"') {
      inStr = true
      out += ' '
      continue
    }
    if (c === "'" && line[i + 2] === "'") {
      out += '   '
      i += 2
      continue
    }
    if (c === '/' && line[i + 1] === '/') break
    out += c
  }
  return out
}

function count(s, ch) {
  let n = 0
  for (const c of s) if (c === ch) n++
  return n
}

function baseType(t) {
  return t
    .replace(/^&\s*/, '')
    .replace(/^(static|[a-z]\w*)\s+(?=\S)/, (m, lt) => (lt === 'mut' ? m : ''))
    .replace(/^mut\s+/, '')
    .replace(/^var\s+/, '')
    .trim()
    .match(/^[A-Za-z_]\w*/)?.[0]
}

function parseFile(text, pkg) {
  const lines = text.split('\n')
  let depth = 0
  let doc = []
  let attrs = []
  let ctx = null // { kind: 'impl'|'struct'|'enum'|'trait'|'class', type, trait, depth }
  const fileDoc = []
  let seenPackage = false
  let headerComment = []

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const t = raw.trim()
    const code = codeOnly(raw)

    if (!seenPackage) {
      if (t.startsWith('package ')) {
        seenPackage = true
        if (doc.length) fileDoc.push(...doc)
        else if (headerComment.length) fileDoc.push(...headerComment)
        doc = []
        continue
      }
      if (t.startsWith('///')) doc.push(t.replace(/^\/\/\/ ?/, ''))
      else if (t.startsWith('//')) headerComment.push(t.replace(/^\/\/ ?/, ''))
      continue
    }

    const before = depth
    depth += count(code, '{') - count(code, '}')

    if (ctx && before <= ctx.depth && depth <= ctx.depth && !code.includes('{')) {
      // single-line bodies close immediately; handled below
    }

    if (t.startsWith('///')) {
      doc.push(t.replace(/^\/\/\/ ?/, ''))
      continue
    }
    if (t.startsWith('@')) {
      attrs.push(t)
      continue
    }
    if (t === '' || t.startsWith('//')) {
      if (t === '') doc = []
      continue
    }

    const takeDoc = () => {
      const d = cleanDoc(doc.join('\n'))
      doc = []
      attrs = []
      return d
    }

    // Signature: from this line until the parameter list closes and a body or line end follows.
    const signature = () => {
      let sig = ''
      let parens = 0
      for (let j = i; j < lines.length; j++) {
        const c = codeOnly(lines[j])
        let piece = ''
        let done = false
        for (const ch of c) {
          if (ch === '(' || ch === '[') parens++
          if (ch === ')' || ch === ']') parens--
          if (ch === '{' && parens === 0) {
            done = true
            break
          }
          piece += ch
        }
        sig += (sig ? '\n' : '') + piece.replace(/\s+$/, '')
        if (done) break
        const next = (lines[j + 1] ?? '').trim()
        if (parens === 0 && !/^(->|where|\+|,|\))/.test(next)) break
      }
      return sig
        .split('\n')
        .map((l, k) => (k === 0 ? l.trim() : '    ' + l.trim()))
        .join('\n')
        .replace(/^public\s+/, '')
        .trim()
    }

    // Inside a type or implement block.
    if (ctx && before > ctx.depth) {
      if (before === ctx.depth + 1) {
        if (ctx.kind === 'impl' && /^public\s+(async\s+)?(unsafe\s+)?(const\s+)?func\b/.test(t)) {
          const sig = signature()
          const name = sig.match(/func\s+([A-Za-z_]\w*)/)?.[1]
          pkg.method(ctx.type, { name, sig, doc: takeDoc(), static: !/\(\s*(&\s*(\w+\s+)?(mut\s+)?)?(var\s+)?self\b/.test(sig) })
        } else if (ctx.kind === 'impl' && /^public\s+const\b/.test(t)) {
          const sig = signature()
          pkg.method(ctx.type, { name: sig.match(/const\s+(\w+)/)?.[1], sig, doc: takeDoc(), static: true, constant: true })
        } else if (ctx.kind === 'trait' && /^(async\s+)?(unsafe\s+)?func\b/.test(t)) {
          const sig = signature()
          pkg.method(ctx.type, { name: sig.match(/func\s+([A-Za-z_]\w*)/)?.[1], sig, doc: takeDoc(), static: !/\bself\b/.test(sig) })
        } else if ((ctx.kind === 'struct' || ctx.kind === 'class') && /^public\s+(var\s+)?\w+\s*:/.test(t)) {
          const m = t.match(/^public\s+(var\s+)?(\w+)\s*:\s*(.+?),?$/)
          pkg.field(ctx.type, { name: m[2], type: m[3], doc: takeDoc() })
        } else if (ctx.kind === 'enum' && /^[A-Z]\w*/.test(t)) {
          for (const v of t.split(';')) {
            const name = v.trim().match(/^[A-Z]\w*/)?.[0]
            if (name) pkg.variant(ctx.type, { name, sig: v.trim().replace(/,$/, ''), doc: takeDoc() })
          }
        } else doc = []
      } else doc = []
      if (depth <= ctx.depth) ctx = null
      continue
    }

    if (depth < 0) depth = 0

    // Top level.
    const opened = depth > before
    let m
    if ((m = t.match(/^implement\b(?:<[^{]*?>)?\s+(.+?)\s*(?:where\b.*)?\{?\s*\}?$/))) {
      let head = m[1]
      let trait = null
      let type = head
      const forAt = head.search(/\s+for\s+/)
      if (forAt >= 0) {
        trait = head.slice(0, forAt).trim()
        type = head.slice(forAt).replace(/^\s+for\s+/, '').trim()
      }
      const tn = baseType(type)
      if (trait && tn) pkg.impl(tn, trait.replace(/<.*$/, ''))
      doc = []
      attrs = []
      if (opened) ctx = { kind: trait ? 'traitimpl' : 'impl', type: tn, depth: before }
      continue
    }

    if (!t.startsWith('public ')) {
      doc = []
      attrs = []
      continue
    }

    if ((m = t.match(/^public\s+(?:async\s+)?(?:unsafe\s+)?(?:const\s+)?(?:safe\s+)?func\s*(\([^)]*\))?\s*([A-Za-z_]\w*)/))) {
      const sig = signature()
      if (m[1]) {
        const recv = m[1].slice(1, -1).split(':').slice(1).join(':')
        pkg.method(baseType(recv), { name: m[2], sig, doc: takeDoc(), static: false })
      } else pkg.func({ name: m[2], sig, doc: takeDoc() })
      continue
    }

    if ((m = t.match(/^public\s+(struct|class|enum|trait|union|type)\s+([A-Za-z_]\w*)/))) {
      const kind = m[1]
      const derives = attrs
        .filter((a) => a.startsWith('@derive('))
        .flatMap((a) => a.slice(8, -1).split(',').map((s) => s.trim()))
      const sig = signature()
      pkg.type({ kind, name: m[2], sig: sig.replace(/\s*\{.*$/, ''), doc: takeDoc(), derives })
      // A one-line enum: `enum Status { Todo; Doing; Done }`
      if (kind === 'enum' && t.includes('{') && t.includes('}')) {
        const inner = t.slice(t.indexOf('{') + 1, t.lastIndexOf('}'))
        for (const v of inner.split(/[;,]/)) {
          const name = v.trim().match(/^[A-Z]\w*/)?.[0]
          if (name) pkg.variant(m[2], { name, sig: v.trim(), doc: '' })
        }
      }
      if (opened) ctx = { kind: kind === 'union' ? 'struct' : kind, type: m[2], depth: before }
      continue
    }

    if ((m = t.match(/^public\s+(const|static)\s+(?:mut\s+)?([A-Za-z_]\w*)/))) {
      pkg.constant({ name: m[2], sig: signature().replace(/\s*=.*$/s, ''), doc: takeDoc() })
      continue
    }

    doc = []
    attrs = []
  }
  return cleanDoc(fileDoc.join('\n'))
}

class Package {
  constructor(name) {
    this.name = name
    this.docs = []
    this.functions = []
    this.types = new Map()
    this.constants = []
    this.seen = new Set()
  }
  once(key) {
    if (this.seen.has(key)) return false
    this.seen.add(key)
    return true
  }
  typeEntry(name) {
    if (!this.types.has(name)) this.types.set(name, { kind: 'extension', name, sig: '', doc: '', derives: [], fields: [], variants: [], methods: [], traits: [] })
    return this.types.get(name)
  }
  func(f) {
    if (this.once('f:' + f.sig)) this.functions.push(f)
  }
  type(t) {
    const e = this.typeEntry(t.name)
    if (e.kind !== 'extension') return
    Object.assign(e, t)
  }
  method(type, f) {
    if (!type || !f.name) return
    if (this.once(`m:${type}:${f.sig}`)) this.typeEntry(type).methods.push(f)
  }
  field(type, f) {
    if (this.once(`d:${type}:${f.name}`)) this.typeEntry(type).fields.push(f)
  }
  variant(type, v) {
    if (this.once(`v:${type}:${v.name}`)) this.typeEntry(type).variants.push(v)
  }
  impl(type, trait) {
    const e = this.typeEntry(type)
    if (!e.traits.includes(trait)) e.traits.push(trait)
  }
  constant(c) {
    if (this.once('c:' + c.name)) this.constants.push(c)
  }
  toJSON() {
    let types = [...this.types.values()].filter(
      (t) => (t.kind !== 'extension' || t.methods.length) && !/^[A-Z]$/.test(t.name),
    )
    // Built-in types that share one set of methods (every signed integer, every
    // float, …) are shown once, on a representative, with the others listed.
    const groupsByKey = new Map()
    for (const t of types) {
      if (t.kind !== 'extension') continue
      const key = t.methods.map((m) => m.name).join(',')
      if (!groupsByKey.has(key)) groupsByKey.set(key, [])
      groupsByKey.get(key).push(t)
    }
    const drop = new Set()
    for (const group of groupsByKey.values()) {
      if (group.length < 2) continue
      const rep = group.find((t) => /(32|64)$/.test(t.name)) ?? group[0]
      rep.alsoOn = group.filter((t) => t !== rep).map((t) => t.name)
      for (const t of group) if (t !== rep) drop.add(t)
    }
    types = types.filter((t) => !drop.has(t))
    return {
      name: this.name,
      doc: this.docs.filter(Boolean).join('\n\n'),
      functions: this.functions,
      types,
      constants: this.constants,
    }
  }
}

function vsFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isFile() && e.name.endsWith('.vs'))
    .map((e) => path.join(dir, e.name))
    .sort((a, b) => {
      const base = path.basename(dir)
      const rank = (f) => (path.basename(f, '.vs') === base ? 0 : 1)
      return rank(a) - rank(b) || a.localeCompare(b)
    })
}

// Packages with no main file, or whose main file's doc is about internals.
const overviews = {
  sync: 'Share data between threads: `Arc` for shared ownership, `Mutex` and `RwLock` for access, `Condition`, `Barrier` and `Once` for coordination, and `OnceLock` and `Lazy` for values computed once. Atomic integers are in `sync/atomic`.',
  gpu: 'Run kernels on the GPU. A `kernel func` uses this package to find its thread (`index`, `globalId`, `localId`, `groupId`) and to wait at `barrier`. Host code opens a `Device`, makes `Buffer`s, orders work on `Queue`s, and launches kernels with `launchBlocking` or `launch`. Without a GPU, kernels run on the CPU fallback.',
  simd: 'SIMD vectors: `N` lanes of one number type, operated on together. `float32x4` is `Simd<float32, 4>`, and the prelude has a name for each common shape, from 2 to 64 lanes: `float32x4`, `uint8x16`, `int32x3`, `float16x8` and so on.\n\n```vertex\nlet a = float32x4.fromArray([1.0, 2.0, 3.0, 4.0])\nlet c = a * float32x4.splat(0.5) + a // lane by lane: [1.5, 3.0, 4.5, 6.0]\nlet total = c.reduceSum() // 15.0\n```\n\nA vector takes its lane count rounded up to a power of two and is aligned to its size, so `float32x3` is 16 bytes; a packed form is `[float32; 3]`. The same code runs on CPUs and GPUs.',
  net: 'TCP and UDP sockets, IP and socket addresses, prefixes, and name lookup. Listeners share the `Listener` trait, so a server can accept over TCP, Unix sockets or TLS with the same code.',
}

function buildPackage(name, dirs) {
  const pkg = new Package(name)
  const base = path.basename(name)
  let mainDoc = ''
  let firstDoc = ''
  for (const dir of dirs) {
    for (const file of vsFiles(dir)) {
      const d = parseFile(fs.readFileSync(file, 'utf8'), pkg)
      if (!mainDoc && d && ['mod.vs', 'lib.vs', `${base}.vs`].includes(path.basename(file))) mainDoc = d
      if (!firstDoc && d) firstDoc = d
    }
  }
  pkg.docs = [overviews[name] ?? (mainDoc || firstDoc)]
  return pkg.toJSON()
}

// ---------------------------------------------------------------- output

fs.mkdirSync(outDir, { recursive: true })
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.json')) fs.rmSync(path.join(outDir, f))

const index = { groups: [] }
const lib = path.join(vertexDir, 'library')
const fileName = (n) => n.replace(/\//g, '-') + '.json'

let total = 0
for (const [group, names] of groups) {
  const entries = []
  for (const name of names) {
    const dirs = ['std', 'alloc', 'core'].map((root) => path.join(lib, root, 'src', name)).filter((d) => fs.existsSync(d))
    if (!dirs.length) {
      console.warn(`skip ${name}: no sources`)
      continue
    }
    const data = buildPackage(name, dirs)
    data.summary = summaries[name] ?? ''
    data.group = group
    data.importPath = name
    fs.writeFileSync(path.join(outDir, fileName(name)), JSON.stringify(data))
    const items = data.functions.length + data.types.reduce((n, t) => n + 1 + t.methods.length, 0) + data.constants.length
    total += items
    entries.push({ name, summary: data.summary, items })
  }
  index.groups.push({ title: group, packages: entries })
}

function firstSentence(doc) {
  const para = doc.split(/\n\n/)[0].replace(/\s*\n\s*/g, ' ')
  const m = /^(.+?[.!?])(\s|$)/.exec(para)
  return (m ? m[1] : para).replace(/[,:;]\.$/, '.')
}

// Modules whose main doc doesn't open with a one-line summary.
const moduleSummaries = {
  tensor: 'N-dimensional arrays on any GPU device, or on the CPU.',
  window: "Windows, input, the clipboard and native dialogs, over each system's own APIs.",
  serial: 'Format-agnostic serialization and deserialization with @derive(Serialize, Deserialize).',
  json: 'JSON serialization, deserialization and dynamic Value manipulation.',
  regex: 'Linear-time, Unicode-aware regular expressions with zero external dependencies.',
  indexmap: 'Insertion-order-preserving IndexMap and IndexSet collections.',
  safetensors: 'Safe, zero-copy .safetensors reader, writer and sharded checkpoint loader.',
  hf: 'Community Hugging Face Hub client with resumable downloads and $HF_HUB_CACHE.',
  gguf: 'GGUF reader, writer and split-model loader, memory-mapped with zero copies.',
  jinja: 'Sandboxed Jinja templates, including the chat templates that come with models.',
  tokenizer: 'BPE, Unigram, WordPiece and WordLevel tokenizers, from tokenizer.json, GGUF or Tiktoken files.',
  nn: 'Neural network layers, and loading their weights from .safetensors and .gguf files.',
  llm: 'Run language models on your own machine: fetch one by name, chat with it and stream the reply.',
  quote: 'Token templating (quote, quoteSpanned, formatIdent) for procedural macros.',
  syntax: 'Vertex syntax tree and parser for procedural macros.',
}

// Modules that only bind an operating system's APIs get their own group.
const bindings = new Set(['windows', 'darwin'])
const moduleGroup = (name) => (bindings.has(name) ? 'Platform bindings' : 'Official modules')
const moduleEntries = []
const bindingEntries = []
for (const { name, dir } of modules) {
  const entriesFor = bindings.has(name) ? bindingEntries : moduleEntries
  const src = fs.existsSync(path.join(dir, 'src')) ? path.join(dir, 'src') : dir
  const roots = [src]
  // Subpackages (crypto/x509, http/…): folders under the module that hold .vs files, outside examples, tests and benches.
  const walk = (d, rel) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (!e.isDirectory() || ['examples', 'tests', 'benches', 'target', '.git', 'testdata'].includes(e.name)) continue
      const full = path.join(d, e.name)
      const sub = rel ? `${rel}/${e.name}` : e.name
      if (vsFiles(full).length) {
        const data = buildPackage(`${name}/${sub}`, [full])
        data.group = moduleGroup(name)
        data.importPath = `${name}/${sub}`
        data.module = name
        data.summary = firstSentence(data.doc)
        fs.writeFileSync(path.join(outDir, fileName(`${name}/${sub}`)), JSON.stringify(data))
        entriesFor.push({ name: `${name}/${sub}`, summary: data.summary, items: data.functions.length + data.types.length })
      }
      walk(full, sub)
    }
  }
  const data = buildPackage(name, roots)
  data.group = moduleGroup(name)
  data.importPath = name
  data.module = name
  data.summary = moduleSummaries[name] ?? firstSentence(data.doc)
  fs.writeFileSync(path.join(outDir, fileName(name)), JSON.stringify(data))
  entriesFor.push({ name, summary: data.summary, items: data.functions.length + data.types.length })
  walk(src, '')
}
if (moduleEntries.length) index.groups.push({ title: 'Official modules', packages: moduleEntries })
if (bindingEntries.length) index.groups.push({ title: 'Platform bindings', packages: bindingEntries })

fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index, null, 1))

// A compact search index: every package, type, function and method.
const search = []
for (const g of index.groups) {
  for (const p of g.packages) {
    const data = JSON.parse(fs.readFileSync(path.join(outDir, fileName(p.name)), 'utf8'))
    search.push([p.name, p.name, ''])
    for (const f of data.functions) search.push([`${p.name}.${f.name}`, p.name, `fn-${f.name}`])
    for (const t of data.types) {
      search.push([t.name, p.name, `type-${t.name}`])
      for (const m of t.methods) search.push([`${t.name}.${m.name}`, p.name, `${t.name}-${m.name}`])
    }
  }
}
fs.writeFileSync(path.join(outDir, 'search.json'), JSON.stringify(search))
console.log(`${index.groups.reduce((n, g) => n + g.packages.length, 0)} packages, ${total} std items`)
