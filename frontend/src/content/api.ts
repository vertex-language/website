// The API reference, generated from Vertex sources by scripts/gen-api.mjs,
// and the package examples, checked by scripts/check-examples.mjs.

import indexData from './api/index.json'

export type ApiFunction = { name: string; sig: string; doc: string; static?: boolean; constant?: boolean }
export type ApiField = { name: string; type: string; doc: string }
export type ApiVariant = { name: string; sig: string; doc: string }
export type ApiType = {
  kind: string
  name: string
  sig: string
  doc: string
  derives: string[]
  fields: ApiField[]
  variants: ApiVariant[]
  methods: ApiFunction[]
  traits: string[]
  alsoOn?: string[]
}
export type ApiPackage = {
  name: string
  doc: string
  summary: string
  group: string
  importPath: string
  module?: string
  functions: ApiFunction[]
  types: ApiType[]
  constants: ApiFunction[]
}
export type PackageEntry = { name: string; summary: string; items: number }
export type PackageGroup = { title: string; packages: PackageEntry[] }

export type Example = {
  name: string
  title: string
  for: string[]
  code: string
  output: string
  run: boolean
}

export const packageGroups: PackageGroup[] = (indexData as { groups: PackageGroup[] }).groups

export const allPackages = packageGroups.flatMap((g) => g.packages.map((p) => ({ ...p, group: g.title })))

const apiLoaders = import.meta.glob(['./api/*.json', '!./api/index.json'], { import: 'default' }) as Record<string, () => Promise<unknown>>
const exampleLoaders = import.meta.glob('./examples/*.json', { import: 'default' }) as Record<
  string,
  () => Promise<unknown>
>

const fileOf = (name: string) => name.replace(/\//g, '-') + '.json'

export async function loadPackage(name: string): Promise<ApiPackage | null> {
  const load = apiLoaders[`./api/${fileOf(name)}`]
  return load ? ((await load()) as ApiPackage) : null
}

export async function loadExamples(name: string): Promise<Example[]> {
  const load = exampleLoaders[`./examples/${fileOf(name)}`]
  return load ? ((await load()) as Example[]) : []
}

export type SearchEntry = [title: string, pkg: string, anchor: string]

let searchIndex: Promise<SearchEntry[]> | null = null
export function loadSearchIndex() {
  searchIndex ??= apiLoaders['./api/search.json']() as Promise<SearchEntry[]>
  return searchIndex
}

/** `readText(path: &string) -> …` becomes `readText(path)`, for headings. */
export function callForm(name: string, sig: string) {
  const open = sig.indexOf('(', sig.indexOf(name))
  if (open < 0) return name
  let depth = 0
  let close = open
  for (let i = open; i < sig.length; i++) {
    if (sig[i] === '(' || sig[i] === '[' || sig[i] === '<') depth++
    if (sig[i] === ')' || sig[i] === ']' || sig[i] === '>') depth--
    if (depth === 0) {
      close = i
      break
    }
  }
  const params = splitTop(sig.slice(open + 1, close))
    .map((p) => p.trim())
    .filter((p) => p && !/^(&\s*(\w+\s+)?(mut\s+)?)?(var\s+)?self\b/.test(p))
    .map((p) => (p === '...' ? '...' : p.split(':')[0].replace(/^var\s+/, '').trim()))
  return `${name}(${params.join(', ')})`
}

function splitTop(s: string) {
  const out: string[] = []
  let depth = 0
  let cur = ''
  for (const ch of s) {
    if ('([<{'.includes(ch)) depth++
    if (')]>}'.includes(ch)) depth--
    if (ch === ',' && depth === 0) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out
}

/** The name a value of this type is usually given in prose: `File` → `file`. */
export function instanceName(type: string) {
  if (/^[a-z]/.test(type)) return type === 'string' ? 's' : 'n'
  return type.charAt(0).toLowerCase() + type.slice(1)
}
