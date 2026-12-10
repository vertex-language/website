import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Wordmark } from './Mark'
import { ArrowUpRight, CloseIcon, MenuIcon, SearchIcon } from './Icons'
import { Search } from './Search'
import './Header.css'

export const GITHUB = 'https://github.com/vertex-language'

const nav = [
  { to: '/docs', label: 'Docs' },
  { to: '/learn', label: 'Learn' },
  { to: '/packages', label: 'Packages' },
  { to: '/obsidian', label: 'Obsidian' },
  { to: '/community', label: 'Community' },
]

export function Header() {
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMenuOpen(false), [location.pathname])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link to="/" className="site-header-home" aria-label="Vertex home">
            <Wordmark />
          </Link>
          <nav className="site-nav" aria-label="Main">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className="site-nav-link">
                {n.label}
              </NavLink>
            ))}
            <a className="site-nav-link" href={GITHUB} target="_blank" rel="noreferrer">
              GitHub <ArrowUpRight width={12} height={12} />
            </a>
          </nav>
          <div className="site-header-actions">
            <Link className="btn btn-primary btn-sm hide-mobile" to="/docs/quickstart">
              Get started
            </Link>
            <button
              type="button"
              className="icon-button"
              aria-label="Search the docs"
              title="Search (⌘K)"
              onClick={() => setSearchOpen(true)}
            >
              <SearchIcon width={18} height={18} />
            </button>
            <button
              type="button"
              className="icon-button show-mobile"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((o) => !o)}
            >
              {menuOpen ? <CloseIcon width={20} height={20} /> : <MenuIcon width={20} height={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="mobile-nav" aria-label="Main">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} className="mobile-nav-link">
                {n.label}
              </NavLink>
            ))}
            <a className="mobile-nav-link" href={GITHUB} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <Link className="btn btn-primary" to="/docs/quickstart">
              Get started
            </Link>
          </nav>
        )}
      </header>
      {searchOpen && <Search onClose={() => setSearchOpen(false)} />}
    </>
  )
}
