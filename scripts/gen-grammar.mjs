#!/usr/bin/env node
// Splits the Vertex grammar (vertex/src/doc/reference/grammar.md) into the
// Grammar pages of the docs. The overview, docs/grammar.md, is written by hand.
//
//   node scripts/gen-grammar.mjs [--vertex ../vertex]
//
// The source annotates every block with where it came from; the site shows
// only the grammar itself and the notes about Vertex.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
const args = process.argv.slice(2)
const vertexDir = path.resolve(args[args.indexOf('--vertex') + 1] ?? path.join(root, '..', 'vertex'))
const source = fs.readFileSync(path.join(vertexDir, 'src/doc/reference/grammar.md'), 'utf8')
const outDir = path.join(root, 'frontend/src/content/docs')

// Each page: its slug, title, lead, and the `##` sections of the source it holds.
const pages = [
  {
    slug: 'grammar-lexical',
    title: 'Lexical structure',
    lead: 'How a `.vs` file becomes tokens: the input format, keywords, identifiers, comments, whitespace, literals and punctuation.',
    sections: ['Lexical structure', 'Token trees'],
  },
  {
    slug: 'grammar-items',
    title: 'Items',
    lead: 'Source files, packages and imports, conditional compilation, and everything that can be declared at the top level: functions, types, traits, implementations and constants.',
    sections: ['Source files and packages', 'Conditional compilation', 'Items'],
  },
  {
    slug: 'grammar-attributes',
    title: 'Attributes',
    lead: 'The `@` attributes that annotate items, fields, parameters and expressions.',
    sections: ['Attributes'],
  },
  {
    slug: 'grammar-statements',
    title: 'Statements',
    lead: 'Statements, how they are separated, and how `let` binds values.',
    sections: ['Statements and expressions'],
    only: 'Statements',
  },
  {
    slug: 'grammar-expressions',
    title: 'Expressions',
    lead: 'Every kind of expression, from literals and operators to loops, `match` and `await`, with operator precedence.',
    sections: ['Statements and expressions'],
    only: 'Expressions',
  },
  {
    slug: 'grammar-patterns',
    title: 'Patterns',
    lead: 'The patterns used by `let`, `match`, `if let`, `for` and function parameters.',
    sections: ['Patterns'],
  },
  {
    slug: 'grammar-types',
    title: 'Types',
    lead: 'How types are written: paths, tuples, arrays, slices, references, pointers, function types, trait objects and bounds.',
    sections: ['Type system'],
  },
  {
    slug: 'grammar-names',
    title: 'Paths and visibility',
    lead: 'How names are written with `.`, and how `public` and `internal` control who can see them.',
    sections: ['Names'],
  },
  {
    slug: 'grammar-asm',
    title: 'Inline assembly',
    lead: 'The `asm` and `globalAsm` built-ins for writing machine instructions inline.',
    sections: ['Inline assembly'],
  },
  {
    slug: 'grammar-index',
    title: 'Index of productions',
    lead: 'Every production in the grammar, and the page that defines it.',
    sections: ['Index of productions'],
  },
]

// ------------------------------------------------------------ split the source

const lines = source.split('\n')
const sections = new Map() // `## Title` -> lines under it
let current = null
let inFence = false
for (const line of lines) {
  if (line.startsWith('```')) inFence = !inFence
  if (!inFence && /^## /.test(line)) {
    current = line.slice(3).trim()
    sections.set(current, [])
    continue
  }
  if (current) sections.get(current).push(line)
}

/** The lines of one `### Name` subsection, without its heading. */
function subsection(body, name) {
  const out = []
  let on = false
  let fence = false
  for (const line of body) {
    if (line.startsWith('```')) fence = !fence
    if (!fence && /^### /.test(line)) {
      on = line.slice(4).trim() === name
      continue
    }
    if (on) out.push(line)
  }
  return out
}

// ------------------------------------------------------------- clean a section

const RUSTY = /\b(Rust|Rust's|rustc|Reference's|edition|editions|2015|2018|2021|2024)\b|rust_grammar|usage\.md|`[a-z]+(\.[a-z-]+){2,}`/
const RUSTY_CLAUSE = [
  /,? (unchanged|identical|same) (from|as|to) Rust('s)?/g,
  /\s*\(Rust's [^)]*\)/g,
  /,? as in Rust(?: \([^)]*\))?/g,
  /\s*\(exceptions? [\d, and]+\)/g,
  /,? \(?exceptions? \d+\)?/g,
  /^Mojo's typed errors\.$/,
]
// Where a comparison is part of a sentence worth keeping.
const REWORDED = [
  [/^Go's `x, err := f\(\)` and (`if err != nil`), as one form/, '`let (x, err) = f()` and $1, as one form'],
  [/^Go's `nil`, for a failed/, 'Used for a failed'],
  [/^Go's package clause\./, 'The package clause.'],
  [/, unlike Go's built-ins/, ''],
  [/^Go's (`import "fs"`) shorthand \(binding the last path segment as a package\), or TypeScript's (`import)/, '$1, which binds the last path segment as a package, or $2'],
]

function cleanSentence(s) {
  const reworded = REWORDED.reduce((acc, [re, to]) => acc.replace(re, to), s)
  return RUSTY_CLAUSE.reduce((acc, re) => acc.replace(re, ''), reworded)
}

function cleanProse(text) {
  return text
    .split(/(?<=[.!?:])\s+(?=[A-Z`*(])/)
    .map(cleanSentence)
    .filter((s) => s && !RUSTY.test(s))
    .join(' ')
}

/**
 * Drops the provenance lines and the change lists, keeps the grammar blocks,
 * notes, tables and prose, with Rust comparisons removed. "Added" entries in
 * a change list describe Vertex-only syntax, so they become notes.
 */
function clean(body) {
  const out = []
  let fence = false
  let mode = 'normal' // 'changes' while inside a "Changes from Rust" list
  let added = []
  let bullet = null

  const flushAdded = () => {
    if (bullet) added.push(bullet)
    bullet = null
    if (added.length) {
      out.push('', ...added.map((b) => `- ${b}`), '')
    }
    added = []
  }

  for (let i = 0; i < body.length; i++) {
    const line = body[i]
    if (line.startsWith('```')) {
      fence = !fence
      out.push(fence && line.trim() === '```' ? '```grammar' : line)
      continue
    }
    if (fence) {
      // Grammar comments that point at the source chapters.
      out.push(line.replace(/\s*\/\/\s*(see|from|Rust).*$/i, ''))
      continue
    }
    if (mode === 'changes') {
      const m = /^- (Added|Changed|Removed) (.+?)(?: \((?:exceptions? [^)]*|errors)\))?: (.*)$/.exec(line)
      if (m) {
        if (bullet) added.push(bullet)
        bullet = null
        if (m[1] === 'Added') {
          const text = cleanProse(m[3])
          if (text.trim()) bullet = `${m[2]}: ${text}`
        }
        continue
      }
      if (/^\s{2,}\S/.test(line)) {
        if (bullet) bullet += ' ' + line.trim()
        continue
      }
      if (line.trim() === '') continue
      mode = 'normal'
      flushAdded()
    }
    if (/^\*\*Changes from Rust:?\*\*/.test(line)) {
      mode = 'changes'
      continue
    }
    if (/^Rust: \[/.test(line) || /^<sub>.*<\/sub>$/.test(line)) continue
    // Footnotes that only point at a rule id of the source.
    if (/^- `\[\^[\w-]+\]`: See [\w.-]+\.?$/.test(line)) continue
    if (/^#{3,4} /.test(line) || line.trim() === '' || /^\|/.test(line)) {
      // Table rows: drop the ones about the source.
      if (/^\|/.test(line) && RUSTY.test(line) && !/^\|\s*-/.test(line)) {
        out.push(line.replace(/,? unchanged from Rust/g, ''))
        continue
      }
      out.push(line)
      continue
    }
    const cleaned = line.startsWith('- ') ? '- ' + cleanProse(line.slice(2)) : cleanProse(line)
    if (cleaned.trim() && cleaned.trim() !== '-') out.push(cleaned)
  }
  if (mode === 'changes') flushAdded()
  return out
}

// ------------------------------------------------------------ write the pages

// Where every heading lands, so `#anchor` links can point across pages.
const slugify = (t) =>
  t
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
const anchorPage = new Map()

const built = pages.map((p) => {
  let body = []
  for (const name of p.sections) {
    const sec = sections.get(name)
    if (!sec) throw new Error(`no section ${name}`)
    let part = p.only ? subsection(sec, p.only) : sec
    if (p.sections.length > 1) body.push(`## ${name}`, '')
    body.push(...part)
  }
  body = clean(body)
  // A page made of one section moves its headings up a level.
  if (p.sections.length === 1 || p.only) {
    let fence = false
    body = body.map((l) => {
      if (l.startsWith('```')) fence = !fence
      if (fence) return l
      if (/^#### /.test(l)) return l.slice(1)
      if (/^### /.test(l)) return l.slice(1)
      return l
    })
  }
  let fence = false
  for (const l of body) {
    if (l.startsWith('```')) fence = !fence
    const m = !fence && /^#{2,4} (.+)$/.exec(l)
    if (m) anchorPage.set(slugify(m[1]), p.slug)
  }
  for (const name of p.sections) anchorPage.set(slugify(name), p.slug)
  if (p.only) anchorPage.set(slugify(p.only), p.slug)
  return { ...p, body }
})
anchorPage.set('line-breaks', 'grammar')
anchorPage.set('notation', 'grammar')

for (const p of built) {
  let text = p.body
    .join('\n')
    // Collapse runs of blank lines left by removed blocks.
    .replace(/\n{3,}/g, '\n\n')
    .trim()
  text = text.replace(/\]\(#([\w-]+)\)/g, (all, anchor) => {
    const page = anchorPage.get(anchor)
    if (!page) return all
    return page === p.slug ? `](#${anchor})` : `](/docs/${page}#${anchor})`
  })
  // Links to the source's sibling documents.
  text = text.replace(/\[([^\]]+)\]\((?!\/|#|https?:)[^)]+\.md[^)]*\)/g, '$1')
  const page = `# ${p.title}\n\n${p.lead}\n\n${text}\n`
  fs.writeFileSync(path.join(outDir, `${p.slug}.md`), page)
  const rust = (page.match(/\bRust\b/g) ?? []).length
  console.log(`${p.slug}.md: ${page.split('\n').length} lines${rust ? `, ${rust} Rust mentions left` : ''}`)
}
