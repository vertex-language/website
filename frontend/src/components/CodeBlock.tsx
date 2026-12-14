import { useState } from 'react'
import { highlight } from '../lib/highlight'
import { CheckIcon, CopyIcon } from './Icons'
import './CodeBlock.css'

export function Highlighted({ code, lang }: { code: string; lang: string }) {
  return (
    <>
      {highlight(code, lang).map((t, i) =>
        t.kind === 'plain' ? t.text : <span key={i} className={`tok-${t.kind}`}>{t.text}</span>,
      )}
    </>
  )
}

export function CopyButton({ text, label = 'Copy code' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      className="copy-button"
      aria-label={copied ? 'Copied' : label}
      title={copied ? 'Copied' : label}
      onClick={() => {
        navigator.clipboard?.writeText(text)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
      }}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </button>
  )
}

type Props = {
  code: string
  lang?: string
  title?: string
  lineNumbers?: boolean
  className?: string
}

export function CodeBlock({ code, lang = 'text', title, lineNumbers, className }: Props) {
  const lines = code.split('\n')
  const numbered = lineNumbers ?? (['vertex', 'rust', 'obs'].includes(lang) && lines.length > 1)
  return (
    <figure className={`code-block ${className ?? ''}`}>
      <figcaption className="code-block-header">
        <span className="code-block-title">{title ?? labelFor(lang)}</span>
        <CopyButton text={code} />
      </figcaption>
      <pre className="code-block-body">
        {numbered && (
          <span className="code-block-gutter" aria-hidden="true">
            {lines.map((_, i) => (
              <span key={i}>{i + 1}</span>
            ))}
          </span>
        )}
        <code>
          <Highlighted code={code} lang={lang} />
        </code>
      </pre>
    </figure>
  )
}

function labelFor(lang: string) {
  switch (lang) {
    case 'vertex':
      return 'Vertex'
    case 'bash':
    case 'sh':
      return 'Terminal'
    case 'powershell':
    case 'ps1':
      return 'PowerShell'
    case 'mod':
      return 'vs.mod'
    case 'grammar':
      return 'Grammar'
    case 'obs':
      return 'Obsidian IR'
    case 'rust':
    case 'rs':
      return 'Rust'
    case 'toml':
      return 'Cargo.toml'
    default:
      return ''
  }
}
