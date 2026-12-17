#!/usr/bin/env node
// Generates SEO artifacts from the site's docs, Obsidian pages, API index,
// and release metadata:
//   - frontend/public/meta.json     per-route metadata injected by backend/main.go
//   - frontend/public/sitemap.xml   XML sitemap for search engines
//   - frontend/public/robots.txt    crawler rules + sitemap location
//   - frontend/public/llms.txt      concise index for AI tools & agents
//
//   node scripts/gen-seo.mjs [--site https://vertexlang.org]

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(here, '..')
const contentDir = path.join(root, 'frontend/src/content')
const publicDir = path.join(root, 'frontend/public')

const args = process.argv.slice(2)
const siteIdx = args.indexOf('--site')
const SITE = (siteIdx >= 0 ? args[siteIdx + 1] : process.env.SITE_URL || 'https://vertexlang.org').replace(/\/+$/, '')

// Extract release version from release.ts
const releaseSrc = fs.readFileSync(path.join(contentDir, 'release.ts'), 'utf8')
const releaseVersion = releaseSrc.match(/version:\s*'([^']+)'/)?.[1] ?? 'v0.2.0'
const today = new Date().toISOString().slice(0, 10)

function stripMarkdown(s) {
  return s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim()
}

function parseDoc(filePath) {
  const lines = fs.readFileSync(filePath, 'utf8').split('\n')
  const titleAt = lines.findIndex((l) => l.startsWith('# '))
  const title = titleAt >= 0 ? lines[titleAt].slice(2).trim() : path.basename(filePath, '.md')
  let i = titleAt + 1
  while (i < lines.length && lines[i].trim() === '') i++
  const lead = []
  while (i < lines.length && lines[i].trim() !== '') lead.push(lines[i++])
  return { title, description: stripMarkdown(lead.join(' ')) }
}

const routes = {}

function addRoute(routePath, entry) {
  routes[routePath] = entry
}

// 1. Static core pages
addRoute('/', {
  title: 'Vertex — A language for AI, cloud, systems and apps',
  description:
    'Vertex compiles to fast, native code across macOS, Linux and Windows, runs GPU kernels on Metal, CUDA and AMD HIP, and checks every move and borrow at compile time.',
  type: 'website',
  priority: '1.0',
  breadcrumbs: [{ name: 'Home', path: '/' }],
})

addRoute('/download', {
  title: `Download Vertex ${releaseVersion} | Vertex`,
  description: `Install Vertex ${releaseVersion} on macOS, Linux or Windows with one command. Includes the vertex CLI, vsc compiler, and standard library.`,
  type: 'website',
  priority: '0.9',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Download', path: '/download' },
  ],
})

addRoute('/docs', {
  title: 'Docs | Vertex',
  description: 'Vertex documentation: quickstart, language tour, concurrency, GPU kernels, macros, packages, standard library, and complete grammar.',
  type: 'website',
  priority: '0.9',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Docs', path: '/docs' },
  ],
})

addRoute('/learn', {
  title: 'Learn Vertex | Vertex',
  description: 'A guided tour of the Vertex programming language in short chapters, each with a complete program that builds and runs.',
  type: 'website',
  priority: '0.8',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Learn', path: '/learn' },
  ],
})

addRoute('/packages', {
  title: 'Package Reference | Vertex',
  description: 'API reference for every package in the Vertex standard library and all 17 official pure-Vertex modules.',
  type: 'website',
  priority: '0.9',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Packages', path: '/packages' },
  ],
})

addRoute('/obsidian', {
  title: 'Obsidian Backend | Vertex',
  description: 'Obsidian is Vertex’s native compiler backend: x86-64, AArch64, PTX, Metal AIR and AMDGPU code generation, object emission, linking, and JIT.',
  type: 'website',
  priority: '0.8',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Obsidian', path: '/obsidian' },
  ],
})

addRoute('/community', {
  title: 'Community | Vertex',
  description: 'Get involved with Vertex: report issues, contribute to the compiler and official packages, and set up VS Code editor support.',
  type: 'website',
  priority: '0.6',
  breadcrumbs: [
    { name: 'Home', path: '/' },
    { name: 'Community', path: '/community' },
  ],
})

// 2. Docs book pages
const docsDir = path.join(contentDir, 'docs')
const docLinks = []
for (const file of fs.readdirSync(docsDir).filter((f) => f.endsWith('.md')).sort()) {
  const slug = path.basename(file, '.md')
  const { title, description } = parseDoc(path.join(docsDir, file))
  const routePath = `/docs/${slug}`
  addRoute(routePath, {
    title: `${title} | Vertex Docs`,
    description: description || `${title} — Vertex programming language documentation.`,
    type: 'article',
    priority: slug.startsWith('grammar') ? '0.6' : '0.8',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Docs', path: '/docs' },
      { name: title, path: routePath },
    ],
  })
  docLinks.push({ title, routePath, description })
}

// 3. Obsidian book pages
const obsDir = path.join(contentDir, 'obsidian')
const obsLinks = []
for (const file of fs.readdirSync(obsDir).filter((f) => f.endsWith('.md')).sort()) {
  const slug = path.basename(file, '.md')
  const { title, description } = parseDoc(path.join(obsDir, file))
  const routePath = `/obsidian/${slug}`
  addRoute(routePath, {
    title: `${title} | Obsidian`,
    description: description || `${title} — Obsidian compiler backend documentation.`,
    type: 'article',
    priority: '0.7',
    breadcrumbs: [
      { name: 'Home', path: '/' },
      { name: 'Obsidian', path: '/obsidian' },
      { name: title, path: routePath },
    ],
  })
  obsLinks.push({ title, routePath, description })
}

// 4. API package pages
const apiIndex = JSON.parse(fs.readFileSync(path.join(contentDir, 'api/index.json'), 'utf8'))
const pkgLinks = []
for (const group of apiIndex.groups) {
  for (const pkg of group.packages) {
    const routePath = `/packages/${pkg.name}`
    const desc = stripMarkdown(pkg.summary || `API reference for the Vertex ${pkg.name} package.`)
    addRoute(routePath, {
      title: `${pkg.name} — Package Reference | Vertex`,
      description: desc,
      type: 'article',
      priority: '0.7',
      breadcrumbs: [
        { name: 'Home', path: '/' },
        { name: 'Packages', path: '/packages' },
        { name: pkg.name, path: routePath },
      ],
    })
    pkgLinks.push({ group: group.title, name: pkg.name, routePath, desc })
  }
}

// Write meta.json
const metaPayload = {
  site: SITE,
  siteName: 'Vertex',
  version: releaseVersion,
  ogImage: `${SITE}/og-image.png`,
  routes,
}
fs.writeFileSync(path.join(publicDir, 'meta.json'), JSON.stringify(metaPayload, null, 2) + '\n')

// Write sitemap.xml
const xmlEsc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const sitemapEntries = Object.entries(routes)
  .map(([p, info]) => {
    const loc = `${SITE}${p === '/' ? '/' : p}`
    return `  <url>\n    <loc>${xmlEsc(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${info.priority}</priority>\n  </url>`
  })
  .join('\n')
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemap)

// Write robots.txt
const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robots)

// Write llms.txt
const llmsLines = [
  '# Vertex',
  '',
  `> Vertex (${releaseVersion}) is a general-purpose programming language for AI, cloud, systems and apps. It compiles to fast native code on macOS, Linux and Windows, runs GPU kernels on Metal, CUDA and AMD HIP, checks ownership and borrowing at compile time, and uses Apple Pkl vs.mod / vs.sum for package management.`,
  '',
  '## Install',
  '- macOS / Linux: `curl -fsSL https://vertex-language.github.io/install.sh | sh`',
  '- Windows (PowerShell): `irm https://vertex-language.github.io/install.ps1 | iex`',
  '',
  '## Main Pages',
  `- [Home](${SITE}/)`,
  `- [Download](${SITE}/download)`,
  `- [Documentation](${SITE}/docs)`,
  `- [Language Tour](${SITE}/learn)`,
  `- [Package Reference](${SITE}/packages)`,
  `- [Obsidian Backend](${SITE}/obsidian)`,
  '',
  '## Documentation',
  ...docLinks.map((d) => `- [${d.title}](${SITE}${d.routePath})${d.description ? `: ${d.description}` : ''}`),
  '',
  '## Obsidian Backend',
  ...obsLinks.map((d) => `- [${d.title}](${SITE}${d.routePath})${d.description ? `: ${d.description}` : ''}`),
  '',
  '## Packages',
  ...pkgLinks.map((p) => `- [${p.name}](${SITE}${p.routePath}) (${p.group}): ${p.desc}`),
  '',
]
fs.writeFileSync(path.join(publicDir, 'llms.txt'), llmsLines.join('\n'))

console.log(`Generated SEO artifacts for ${SITE}: ${Object.keys(routes).length} routes (meta.json, sitemap.xml, robots.txt, llms.txt)`)
