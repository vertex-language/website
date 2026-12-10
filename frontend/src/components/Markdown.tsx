import ReactMarkdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Link } from 'react-router-dom'
import { CodeBlock } from './CodeBlock'
import { snippets, type SnippetName } from '../content/snippets'
import { slugify } from '../content/docs'

type HastNode = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: HastNode[] }

function text(node: HastNode | undefined): string {
  if (!node) return ''
  if (node.type === 'text') return node.value ?? ''
  return (node.children ?? []).map(text).join('')
}

const snippetTitles: Partial<Record<SnippetName, string>> = {
  packageGeometry: 'geometry/geometry.vs',
  packageMain: 'main.vs',
  tests: 'math.vs',
}

const components: Components = {
  pre({ node }) {
    const code = (node as HastNode | undefined)?.children?.find((c) => c.tagName === 'code')
    const classes = (code?.properties?.className as string[] | undefined) ?? []
    const lang = classes.find((c) => c.startsWith('language-'))?.slice('language-'.length) ?? 'text'
    if (lang.startsWith('snippet:')) {
      const name = lang.slice('snippet:'.length) as SnippetName
      return <CodeBlock code={snippets[name]} lang="vertex" title={snippetTitles[name] ?? `${name}.vs`} />
    }
    return <CodeBlock code={text(code).replace(/\n$/, '')} lang={lang} />
  },
  code({ children }) {
    return <code className="inline-code">{children}</code>
  },
  h2({ node, children }) {
    return <h2 id={slugify(text(node as HastNode))}>{children}</h2>
  },
  h3({ node, children }) {
    return <h3 id={slugify(text(node as HastNode))}>{children}</h3>
  },
  a({ href = '', children }) {
    if (href.startsWith('/')) return <Link to={href}>{children}</Link>
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    )
  },
  table({ children }) {
    return (
      <div className="table-wrap">
        <table>{children}</table>
      </div>
    )
  },
  blockquote({ children }) {
    return <aside className="callout">{children}</aside>
  },
}

export function Markdown({ source }: { source: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {source}
    </ReactMarkdown>
  )
}
