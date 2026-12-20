// Markdown books: the Vertex docs and the Obsidian docs. Each page's
// `# Title` and first paragraph become its title and lead.

const files = import.meta.glob(['./docs/*.md', './obsidian/*.md'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export type Book = 'docs' | 'obsidian'

export type Heading = { id: string; text: string; depth: number }

export type DocPage = {
  book: Book
  slug: string
  title: string
  lead: string
  body: string
  source: string
  headings: Heading[]
  group: string
}

export type DocGroup = {
  book: Book
  title: string
  tab: string
  pages: string[]
}

export const books: Record<Book, { base: string; name: string; home: string }> = {
  docs: { base: '/docs', name: 'Docs', home: 'Vertex docs' },
  obsidian: { base: '/obsidian', name: 'Obsidian', home: 'Obsidian' },
}

export const groups: DocGroup[] = [
  { book: 'docs', title: 'Get started', tab: 'Overview', pages: ['quickstart', 'install', 'concepts'] },
  {
    book: 'docs',
    title: 'Language',
    tab: 'Language',
    pages: ['values', 'structs', 'enums', 'traits', 'errors', 'ownership', 'functions', 'classes', 'collections', 'macros'],
  },
  { book: 'docs', title: 'Concurrency', tab: 'Concurrency', pages: ['threads', 'async'] },
  { book: 'docs', title: 'GPU', tab: 'GPU', pages: ['gpu', 'gpu-kernels', 'tensor'] },
  { book: 'docs', title: 'Packages and modules', tab: 'Packages', pages: ['packages', 'dependencies'] },
  {
    book: 'docs',
    title: 'Libraries',
    tab: 'Libraries',
    pages: ['std', 'files', 'http', 'websocket', 'url', 'crypto', 'tls', 'serial', 'regex', 'safetensors', 'hf', 'llm', 'window', 'platforms'],
  },
  { book: 'docs', title: 'Tools', tab: 'Tools', pages: ['cli', 'testing', 'c'] },
  {
    book: 'docs',
    title: 'Grammar',
    tab: 'Grammar',
    pages: [
      'grammar',
      'grammar-lexical',
      'grammar-items',
      'grammar-attributes',
      'grammar-statements',
      'grammar-expressions',
      'grammar-patterns',
      'grammar-types',
      'grammar-names',
      'grammar-asm',
      'grammar-index',
    ],
  },
  { book: 'obsidian', title: 'Get started', tab: 'Get started', pages: ['quickstart', 'architecture'] },
  { book: 'obsidian', title: 'Guides', tab: 'Guides', pages: ['ir', 'library', 'jit', 'linking', 'gpu'] },
  { book: 'obsidian', title: 'Reference', tab: 'Reference', pages: ['targets', 'instructions'] },
  { book: 'obsidian', title: 'Contributing', tab: 'Contributing', pages: ['contributing'] },
]

export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/`/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parse(book: Book, slug: string, source: string, group: string): DocPage {
  const lines = source.split('\n')
  const titleAt = lines.findIndex((l) => l.startsWith('# '))
  const title = lines[titleAt].slice(2).trim()
  let i = titleAt + 1
  while (i < lines.length && lines[i].trim() === '') i++
  const leadLines: string[] = []
  while (i < lines.length && lines[i].trim() !== '') leadLines.push(lines[i++])
  const body = lines.slice(i).join('\n').trim()
  const headings: Heading[] = []
  let inFence = false
  for (const l of lines) {
    if (l.startsWith('```')) inFence = !inFence
    if (inFence) continue
    const m = /^(##|###) (.+)$/.exec(l)
    if (m) headings.push({ id: slugify(m[2]), text: m[2].replace(/`/g, '').trim(), depth: m[1].length })
  }
  return { book, slug, title, lead: leadLines.join(' '), body, source, headings, group }
}

export const pages: DocPage[] = groups.flatMap((g) =>
  g.pages.flatMap((slug) => {
    const source = files[`./${g.book}/${slug}.md`]
    if (source === undefined) {
      console.warn(`missing page: ${g.book}/${slug}.md`)
      return []
    }
    return [parse(g.book, slug, source, g.title)]
  }),
)

const key = (book: Book, slug: string) => `${book}/${slug}`
const byKey = new Map(pages.map((p) => [key(p.book, p.slug), p]))

export const pageOf = (book: Book, slug: string) => byKey.get(key(book, slug))
export const groupsOf = (book: Book) => groups.filter((g) => g.book === book)
export const pathOf = (p: { book: Book; slug: string }) => `${books[p.book].base}/${p.slug}`

export function neighbours(book: Book, slug: string) {
  const list = pages.filter((p) => p.book === book)
  const i = list.findIndex((p) => p.slug === slug)
  return { prev: i > 0 ? list[i - 1] : undefined, next: i >= 0 ? list[i + 1] : undefined }
}

export function groupOf(book: Book, slug: string) {
  return groups.find((g) => g.book === book && g.pages.includes(slug))
}
