import type { ReactNode } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { books, groupOf, groupsOf, neighbours, pageOf, pathOf, type Book } from '../content/docs'
import { Markdown } from '../components/Markdown'
import { InlineText } from '../components/InlineText'
import { Shell, Toc } from '../components/Shell'
import { ArrowLeft, ArrowRight } from '../components/Icons'
import { usePageTitle } from '../lib/usePageTitle'
import './Docs.css'

export function BookShell({ book, tab, children }: { book: Book; tab: string; children: ReactNode }) {
  const gs = groupsOf(book)
  const base = books[book].base
  const tabs = [...new Map(gs.map((g) => [g.tab, g])).values()].map((g) => ({
    label: g.tab,
    to: g.tab === 'Overview' ? base : `${base}/${g.pages[0]}`,
    active: g.tab === tab,
  }))
  if (!gs.some((g) => g.tab === 'Overview')) tabs.unshift({ label: 'Overview', to: base, active: tab === 'Overview' })
  return (
    <Shell
      label={books[book].name}
      tabs={tabs}
      home={{ label: 'Home', to: base }}
      groups={gs.map((g) => ({
        title: g.title,
        links: g.pages.flatMap((slug) => {
          const p = pageOf(book, slug)
          return p ? [{ label: p.title, to: `${base}/${slug}` }] : []
        }),
      }))}
    >
      {children}
    </Shell>
  )
}

/** Kept for pages written against the old name. */
export const DocsShell = ({ tab, children }: { tab: string; children: ReactNode }) => (
  <BookShell book="docs" tab={tab}>
    {children}
  </BookShell>
)

export function DocPageRoute({ book }: { book: Book }) {
  const { slug = '' } = useParams()
  const page = pageOf(book, slug)
  usePageTitle(page ? (book === 'obsidian' ? `${page.title} · Obsidian` : page.title) : undefined, page?.lead)
  if (!page) return <Navigate to={books[book].base} replace />
  const { prev, next } = neighbours(book, slug)
  const group = groupOf(book, slug)!

  return (
    <BookShell book={book} tab={group.tab}>
      <main id="main" className="docs-main">
        <article className="docs-article">
          <p className="docs-eyebrow">{page.group}</p>
          <h1 className="docs-title">{page.title}</h1>
          <p className="docs-lead">
            <InlineText text={page.lead} />
          </p>
          <div className="prose">
            <Markdown source={page.body} />
          </div>
          <nav className="docs-pager" aria-label="Pages">
            {prev ? (
              <Link to={pathOf(prev)} className="docs-pager-link">
                <span className="docs-pager-label">
                  <ArrowLeft width={14} height={14} /> Previous
                </span>
                <span className="docs-pager-title">{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link to={pathOf(next)} className="docs-pager-link docs-pager-next">
                <span className="docs-pager-label">
                  Next <ArrowRight width={14} height={14} />
                </span>
                <span className="docs-pager-title">{next.title}</span>
              </Link>
            )}
          </nav>
        </article>
        <Toc
          entries={
            page.headings.filter((h) => h.depth === 2).length < 4
              ? page.headings.filter((h) => h.depth <= 3)
              : page.headings.filter((h) => h.depth === 2)
          }
          source={page.source}
        />
      </main>
    </BookShell>
  )
}
