import { useEffect } from 'react'

const SITE = 'https://vertexlang.org'
const DEFAULT_TITLE = 'Vertex — A language for AI, cloud, systems and apps'
const DEFAULT_DESC =
  'Vertex compiles to fast, native code across macOS, Linux and Windows, runs GPU kernels on Metal, CUDA and AMD HIP, and checks every move and borrow at compile time.'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

export function usePageTitle(title?: string, description?: string) {
  useEffect(() => {
    const fullTitle = title ? `${title} | Vertex` : DEFAULT_TITLE
    const desc = description || DEFAULT_DESC
    const path = window.location.pathname === '/' ? '/' : window.location.pathname.replace(/\/+$/, '')
    const canonical = `${SITE}${path}`

    document.title = fullTitle
    setMeta('name', 'description', desc)
    setMeta('property', 'og:title', fullTitle)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', canonical)
    setMeta('name', 'twitter:title', fullTitle)
    setMeta('name', 'twitter:description', desc)
    setCanonical(canonical)
  }, [title, description])
}
