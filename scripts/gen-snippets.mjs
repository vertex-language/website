#!/usr/bin/env node
// Writes frontend/src/content/snippets.ts from vertex/docs/snippets/*.vs,
// which vertex's docs/snippets/check.sh builds and runs.
//
//   node scripts/gen-snippets.mjs [--vertex ../vertex]
//
// `package-main.vs` becomes `snippets.packageMain`, and a docs page shows it
// with a ```snippet:packageMain fence.

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const at = args.indexOf('--vertex')
const vertexDir = at >= 0 ? args[at + 1] : path.join(here, '../../vertex')
const dir = path.join(vertexDir, 'docs/snippets')

const camel = (name) => name.replace(/-(\w)/g, (_, c) => c.toUpperCase())
const entries = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.vs'))
  .sort()
  .map((f) => [camel(path.basename(f, '.vs')), fs.readFileSync(path.join(dir, f), 'utf8').trimEnd()])

const out = [
  '// Generated from vertex/docs/snippets, which are checked to build and run.',
  '// Regenerate with scripts/gen-snippets.mjs rather than editing by hand.',
  '',
  'export const snippets = {',
  ...entries.map(([k, v]) => `  ${k}: ${JSON.stringify(v)},`),
  '} as const',
  '',
  'export type SnippetName = keyof typeof snippets',
  '',
].join('\n')
fs.writeFileSync(path.join(here, '../frontend/src/content/snippets.ts'), out)
console.log(`${entries.length} snippets`)
