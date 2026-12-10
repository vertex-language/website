import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { pages, pathOf } from '../content/docs'
import { loadSearchIndex } from '../content/api'
import { SearchIcon } from './Icons'
import './Search.css'

type Result = { title: string; context: string; to: string }

const docIndex: Result[] = pages.flatMap((p) => [
  { title: p.title, context: p.book === 'obsidian' ? `Obsidian · ${p.group}` : p.group, to: pathOf(p) },
  ...p.headings.map((h) => ({ title: h.text, context: p.title, to: `${pathOf(p)}#${h.id}` })),
])

export function Search({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const [apiIndex, setApiIndex] = useState<Result[]>([])

  useEffect(() => {
    loadSearchIndex().then((entries) =>
      setApiIndex(
        entries.map(([title, pkg, anchor]) => ({
          title,
          context: anchor ? `${pkg} package` : 'Package',
          to: `/packages/${pkg}${anchor ? `#${anchor}` : ''}`,
        })),
      ),
    )
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return docIndex.filter((r) => !r.to.includes('#')).slice(0, 8)
    const score = (r: Result) => {
      const t = r.title.toLowerCase()
      const last = t.split('.').pop()!
      if (t === q || last === q) return 0
      if (t.startsWith(q) || last.startsWith(q)) return 1
      if (t.includes(q)) return 2
      return 3
    }
    return [...docIndex, ...apiIndex]
      .filter((r) => r.title.toLowerCase().includes(q) || r.context.toLowerCase().includes(q))
      .map((r) => [score(r), r] as const)
      .sort((a, b) => a[0] - b[0] || a[1].title.length - b[1].title.length)
      .slice(0, 12)
      .map(([, r]) => r)
  }, [query, apiIndex])

  useEffect(() => {
    input.current?.focus()
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => setSelected(0), [query])

  const go = (r: Result) => {
    navigate(r.to)
    onClose()
  }

  return (
    <div className="search-backdrop" onMouseDown={onClose}>
      <div
        className="search-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Search the docs"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === 'Escape') onClose()
          else if (e.key === 'ArrowDown') {
            e.preventDefault()
            setSelected((s) => Math.min(s + 1, results.length - 1))
          } else if (e.key === 'ArrowUp') {
            e.preventDefault()
            setSelected((s) => Math.max(s - 1, 0))
          } else if (e.key === 'Enter' && results[selected]) go(results[selected])
        }}
      >
        <div className="search-field">
          <SearchIcon width={18} height={18} />
          <input
            ref={input}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search docs and packages"
            aria-label="Search the docs"
          />
          <kbd>Esc</kbd>
        </div>
        <ul className="search-results" role="listbox">
          {results.length === 0 && <li className="search-empty">No results for “{query}”</li>}
          {results.map((r, i) => (
            <li
              key={r.to}
              role="option"
              aria-selected={i === selected}
              className={i === selected ? 'selected' : ''}
              onMouseEnter={() => setSelected(i)}
              onClick={() => go(r)}
            >
              <span className="search-result-title">{r.title}</span>
              <span className="search-result-context">{r.context}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
