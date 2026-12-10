// The layout every reference area shares, after the developer docs: a grey
// section tab bar, a sidebar of grouped links, the page, and "On this page".
import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { CopyButton } from './CodeBlock'
import '../pages/Docs.css'

export type ShellTab = { label: string; to: string; active: boolean }
export type SideLink = { label: string; to: string; end?: boolean; mono?: boolean }
export type SideGroup = { title: string; links: SideLink[] }

export function Shell({
  label,
  tabs,
  home,
  groups,
  children,
}: {
  label: string
  tabs: ShellTab[]
  home?: SideLink
  groups: SideGroup[]
  children: ReactNode
}) {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const el = document.getElementById(decodeURIComponent(hash.slice(1)))
      if (el) {
        el.scrollIntoView()
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  // Keep the current page's link in view in a long sidebar.
  useEffect(() => {
    document.querySelector('.docs-sidebar .docs-side-link.active')?.scrollIntoView({ block: 'nearest' })
  }, [pathname])

  return (
    <div className="docs">
      <nav className="docs-tabs" aria-label={`${label} sections`}>
        <div className="docs-tabs-inner">
          {tabs.map((t) => (
            <Link key={t.label} to={t.to} className={`docs-tab ${t.active ? 'active' : ''}`}>
              {t.label}
            </Link>
          ))}
        </div>
      </nav>
      <div className="docs-body">
        <aside className="docs-sidebar" aria-label={label}>
          {home && (
            <NavLink to={home.to} end className="docs-side-link docs-side-home">
              {home.label}
            </NavLink>
          )}
          {groups.map((g) => (
            <div key={g.title} className="docs-side-group">
              <h3 className="docs-side-heading">{g.title}</h3>
              <ul>
                {g.links.map((l) => (
                  <li key={l.to}>
                    <NavLink to={l.to} end={l.end} className={`docs-side-link ${l.mono ? 'mono' : ''}`}>
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
        {children}
      </div>
    </div>
  )
}

export type TocEntry = { id: string; text: string; depth?: number }

export function useActiveHeading(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  const key = ids.join('|')
  useEffect(() => {
    setActive(ids[0])
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        let current = ids[0]
        for (const id of ids) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= 150) current = id
        }
        setActive(current)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [key]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

export function Toc({ entries, source }: { entries: TocEntry[]; source?: string }) {
  const active = useActiveHeading(entries.map((e) => e.id))
  if (!entries.length) return null
  return (
    <aside className="docs-toc" aria-label="On this page">
      <p className="docs-toc-heading">On this page</p>
      <ul>
        {entries.map((e) => (
          <li key={e.id} className={e.depth === 3 ? 'toc-sub' : ''}>
            <a href={`#${e.id}`} className={active === e.id ? 'active' : ''}>
              {e.text}
            </a>
          </li>
        ))}
      </ul>
      {source && (
        <div className="docs-toc-copy">
          <CopyButton text={source} label="Copy page as Markdown" />
          <span>Copy page</span>
        </div>
      )}
    </aside>
  )
}
