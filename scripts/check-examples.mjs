#!/usr/bin/env node
// Builds and runs every example in examples/<package>/*.vs with the installed
// `vertex`, and records its output for the package pages. An example that
// doesn't compile fails the run, so the site only shows code that works.
//
//   node scripts/check-examples.mjs [--module http=../http ...] [filter]
//
// The official modules default to sibling checkouts: ../http, ../tls, ../crypto and so on.
//
// Each file starts with a header:
//   // title: What the example shows
//   // for: readText, File.open      (API items it sits under; empty = the Examples section)
//   // run: build                    (optional: compile only, for servers and network code)
//
// examples/showcase/ holds the home page's programs. They aren't tied to one
// package, so they may import several official modules.

import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
const examplesDir = path.join(root, 'examples')
const outDir = path.join(root, 'frontend/src/content/examples')
const vertex = process.env.VERTEX ?? path.join(os.homedir(), '.vertex/bin/vertex')

// The official modules, from sibling checkouts unless --module says otherwise.
const modules = new Map(
  ['http', 'tls', 'crypto', 'url', 'websocket', 'tensor', 'window', 'serial', 'json', 'regex', 'indexmap', 'safetensors', 'hf', 'gguf', 'jinja', 'tokenizer', 'nn', 'llm']
    .map((m) => [m, path.join(root, '..', m)])
    .filter(([, dir]) => fs.existsSync(path.join(dir, 'vs.mod'))),
)
let filter = null
const args = process.argv.slice(2)
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--module') {
    const [name, dir] = args[++i].split('=')
    modules.set(name, path.resolve(dir))
  } else filter = args[i]
}

function run(cmd, argv, cwd, timeoutMs) {
  return new Promise((resolve) => {
    // Each example gets its own TMPDIR: `vertex run file.vs` builds in
    // $TMPDIR/vertex-run with fixed object names, so parallel runs would collide.
    const tmp = path.join(cwd, '.tmp')
    fs.mkdirSync(tmp, { recursive: true })
    const child = spawn(cmd, argv, { cwd, env: { ...process.env, NO_COLOR: '1', TMPDIR: tmp } })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (d) => (stdout += d))
    child.stderr.on('data', (d) => (stderr += d))
    const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs)
    child.on('close', (code, signal) => {
      clearTimeout(timer)
      resolve({ code, signal, stdout, stderr })
    })
  })
}

function parse(file) {
  const text = fs.readFileSync(file, 'utf8')
  const lines = text.split('\n')
  const meta = { title: '', for: [], run: true }
  let i = 0
  for (; i < lines.length; i++) {
    const m = /^\/\/ (title|for|run):(?: (.*))?$/.exec(lines[i])
    if (!m) break
    m[2] = m[2] ?? ''
    if (m[1] === 'title') meta.title = m[2].trim()
    if (m[1] === 'for') meta.for = m[2].split(',').map((s) => s.trim()).filter(Boolean)
    if (m[1] === 'run') meta.run = m[2].trim() !== 'build'
  }
  return { ...meta, code: lines.slice(i).join('\n').trim() }
}

async function check(pkgKey, file) {
  const ex = parse(file)
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'vx-example-'))
  try {
    // Link every official module the program imports. Modules that others
    // depend on come last: adding websocket brings http in, and adding http
    // again from another source would conflict.
    const order = ['llm', 'nn', 'tokenizer', 'jinja', 'gguf', 'hf', 'websocket', 'window', 'tensor', 'safetensors', 'json', 'serial', 'regex', 'indexmap', 'http', 'tls', 'crypto', 'url']
    const imported = (m) => new RegExp(`^import .*"${m}(/[a-z0-9/]+)?"`, 'm').test(ex.code)
    const used = order.filter((m) => modules.has(m) && imported(m))
    if (used.length) {
      fs.writeFileSync(path.join(work, 'vs.mod'), `name = "example"\nversion = "0.1.0"\nvertex = "0.3"\n`)
      for (const m of used) {
        const add = await run(vertex, ['add', modules.get(m)], work, 120_000)
        if (add.code !== 0 && !/conflicting sources/.test(add.stderr)) return { ex, error: `vertex add ${m} failed:\n${add.stderr}` }
      }
    }
    fs.writeFileSync(path.join(work, 'main.vs'), ex.code + '\n')
    const argv = used.length ? (ex.run ? ['run'] : ['build']) : ex.run ? ['run', 'main.vs'] : ['build']
    if (!used.length && !ex.run) {
      // `vertex build` needs a module; a bare file is checked by running it with a module around it.
      fs.writeFileSync(path.join(work, 'vs.mod'), `name = "example"\nversion = "0.1.0"\nvertex = "0.3"\n`)
    }
    const res = await run(vertex, argv, work, 120_000)
    if (res.code !== 0) return { ex, error: (res.stderr || res.stdout || `killed by ${res.signal}`).slice(0, 4000) }
    return { ex, output: res.stdout.replace(/\s+$/, '') }
  } finally {
    fs.rmSync(work, { recursive: true, force: true })
  }
}

const jobs = []
for (const pkgKey of fs.readdirSync(examplesDir).sort()) {
  const dir = path.join(examplesDir, pkgKey)
  if (!fs.statSync(dir).isDirectory()) continue
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith('.vs')).sort()) {
    if (filter && !`${pkgKey}/${f}`.includes(filter)) continue
    jobs.push({ pkgKey, file: path.join(dir, f), name: f.replace(/\.vs$/, '') })
  }
}

const results = new Map()
let failed = 0
let next = 0
async function worker() {
  while (next < jobs.length) {
    const job = jobs[next++]
    const r = await check(job.pkgKey, job.file)
    if (r.error) {
      failed++
      console.log(`FAIL ${job.pkgKey}/${job.name}\n${r.error.split('\n').slice(0, 30).join('\n')}\n`)
    } else console.log(`ok   ${job.pkgKey}/${job.name}`)
    if (!results.has(job.pkgKey)) results.set(job.pkgKey, [])
    results.get(job.pkgKey).push({ name: job.name, ...r })
  }
}
await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, worker))

// Every `for:` target must name something on the package's page.
const apiDir = path.join(root, 'frontend/src/content/api')
for (const [pkgKey, list] of results) {
  const apiFile = path.join(apiDir, `${pkgKey}.json`)
  if (pkgKey === 'showcase') continue // the home page's programs, not a package
  if (!fs.existsSync(apiFile)) {
    console.log(`warn ${pkgKey}: no API page with this name`)
    continue
  }
  const api = JSON.parse(fs.readFileSync(apiFile, 'utf8'))
  const names = new Set([
    ...api.functions.map((f) => f.name),
    ...api.types.map((t) => t.name),
    ...api.types.flatMap((t) => t.methods.map((m) => `${t.name}.${m.name}`)),
  ])
  for (const r of list) {
    const missing = r.ex.for.filter((t) => !names.has(t))
    if (missing.length) console.log(`warn ${pkgKey}/${r.name}: no ${missing.join(', ')} on the page`)
  }
}

// Write only complete, passing sets, so a failure never removes a page's examples.
fs.mkdirSync(outDir, { recursive: true })
for (const [pkgKey, list] of results) {
  const outFile = path.join(outDir, `${pkgKey}.json`)
  const previous = fs.existsSync(outFile) ? JSON.parse(fs.readFileSync(outFile, 'utf8')) : []
  const merged = new Map(previous.map((e) => [e.name, e]))
  for (const r of list) {
    if (r.error) continue
    merged.set(r.name, { name: r.name, title: r.ex.title, for: r.ex.for, code: r.ex.code, output: r.output, run: r.ex.run })
  }
  // Drop examples whose file no longer exists.
  const names = new Set(fs.readdirSync(path.join(examplesDir, pkgKey)).map((f) => f.replace(/\.vs$/, '')))
  const out = [...merged.values()].filter((e) => names.has(e.name)).sort((a, b) => a.name.localeCompare(b.name))
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1))
}
console.log(`\n${jobs.length - failed} passed, ${failed} failed`)
process.exit(failed ? 1 : 0)
