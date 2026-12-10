// A small tokenizer for the languages the site shows: Vertex, Obsidian IR,
// Rust, TOML, shell, grammar productions and plain text.

export type Token = { kind: string; text: string }

const KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'class', 'const', 'continue', 'dyn', 'else', 'enum',
  'extern', 'false', 'for', 'func', 'if', 'impl', 'implement', 'import', 'in', 'internal',
  'let', 'loop', 'match', 'mut', 'package', 'public', 'ref', 'return', 'safe', 'self',
  'Self', 'static', 'struct', 'trait', 'true', 'type', 'unsafe', 'var', 'where', 'while',
  'from', 'union',
])

const BUILTIN_TYPES = new Set([
  'int8', 'int16', 'int32', 'int64', 'int', 'uint8', 'uint16', 'uint32', 'uint64', 'uint',
  'float32', 'float64', 'bool', 'char', 'string', 'never', 'c_int', 'c_char', 'u8',
])

const VERTEX = new RegExp(
  [
    '(?<comment>//.*)',
    '(?<string>b?"(?:[^"\\\\]|\\\\.)*")',
    '(?<attr>@[A-Za-z_]\\w*)',
    '(?<number>\\b\\d[\\d_]*(?:\\.\\d+)?(?:u8|u16|u32|u64|i32|i64)?\\b)',
    '(?<word>[A-Za-z_]\\w*)',
    '(?<space>\\s+)',
    '(?<other>.)',
  ].join('|'),
  'g',
)

const RUST_KEYWORDS = new Set([
  'as', 'async', 'await', 'break', 'const', 'continue', 'crate', 'dyn', 'else', 'enum', 'extern',
  'false', 'fn', 'for', 'if', 'impl', 'in', 'let', 'loop', 'match', 'mod', 'move', 'mut', 'pub',
  'ref', 'return', 'self', 'Self', 'static', 'struct', 'super', 'trait', 'true', 'type', 'unsafe',
  'use', 'where', 'while',
])
const RUST_TYPES = new Set(['i8', 'i16', 'i32', 'i64', 'i128', 'u8', 'u16', 'u32', 'u64', 'u128', 'usize', 'isize', 'f32', 'f64', 'bool', 'str', 'char'])

function highlightVertex(src: string, keywords = KEYWORDS, types = BUILTIN_TYPES): Token[] {
  const out: Token[] = []
  const matches = [...src.matchAll(VERTEX)]
  matches.forEach((m, i) => {
    const g = m.groups!
    const text = m[0]
    if (g.comment) out.push({ kind: 'comment', text })
    else if (g.string) out.push({ kind: 'string', text })
    else if (g.attr) out.push({ kind: 'attr', text })
    else if (g.number) out.push({ kind: 'number', text })
    else if (g.word) {
      const next = matches[i + 1]?.[0]
      if (keywords.has(text)) out.push({ kind: 'keyword', text })
      else if (types.has(text) || /^[A-Z]/.test(text)) out.push({ kind: 'type', text })
      else if (next === '(' || next === '<' || next === '!') out.push({ kind: 'func', text })
      else out.push({ kind: 'plain', text })
    } else out.push({ kind: 'plain', text })
  })
  return out
}

function highlightShell(src: string): Token[] {
  const out: Token[] = []
  for (const [n, line] of src.split('\n').entries()) {
    if (n > 0) out.push({ kind: 'plain', text: '\n' })
    const comment = line.indexOf('#')
    const code = comment >= 0 ? line.slice(0, comment) : line
    const m = /^(\s*)(\S+)(.*)$/.exec(code)
    if (m) {
      out.push({ kind: 'plain', text: m[1] })
      out.push({ kind: 'command', text: m[2] })
      for (const part of m[3].split(/("[^"]*")/)) {
        out.push({ kind: part.startsWith('"') ? 'string' : 'plain', text: part })
      }
    } else out.push({ kind: 'plain', text: code })
    if (comment >= 0) out.push({ kind: 'comment', text: line.slice(comment) })
  }
  return out
}

function highlightMod(src: string): Token[] {
  const out: Token[] = []
  for (const [n, line] of src.split('\n').entries()) {
    if (n > 0) out.push({ kind: 'plain', text: '\n' })
    const m = /^(module|version|vertex|require)(\s.*)?$/.exec(line)
    if (m) {
      out.push({ kind: 'keyword', text: m[1] })
      out.push({ kind: 'plain', text: m[2] ?? '' })
    } else out.push({ kind: line.startsWith('//') ? 'comment' : 'plain', text: line })
  }
  return out
}

// Obsidian IR: `%values`, `@symbols`, `ns.op` instructions, types, block labels.
const OBS = /(;[^\n]*|\/\/[^\n]*)|("(?:[^"\\]|\\.)*")|(%[\w.]+)|(@\w+)|(^[ \t]*[A-Za-z_]\w*(?=[(:]))|\b(module|target|export|local|extern|weak|fn|kernel|const|global|tls|align|cc|inline|cold|noreturn|variadic|device|read|write)\b|\b(void|i1|i8|i16|i32|i64|i128|f32|f64|ptr|v128)\b|\b([a-z_][\w]*(?:\.[\w]+)+|br_if|br_table|br|ret|call|tailcall|trap)\b|(-?\b\d+\b)/gm

function highlightObs(src: string): Token[] {
  const out: Token[] = []
  let last = 0
  for (const m of src.matchAll(OBS)) {
    if (m.index! > last) out.push({ kind: 'plain', text: src.slice(last, m.index) })
    const kind = m[1]
      ? 'comment'
      : m[2]
        ? 'string'
        : m[3]
          ? 'attr'
          : m[4]
            ? 'func'
            : m[5]
              ? 'type'
              : m[6]
                ? 'keyword'
                : m[7]
                  ? 'type'
                  : m[8]
                    ? 'keyword'
                    : 'number'
    out.push({ kind, text: m[0] })
    last = m.index! + m[0].length
  }
  if (last < src.length) out.push({ kind: 'plain', text: src.slice(last) })
  return out
}

function highlightToml(src: string): Token[] {
  const out: Token[] = []
  for (const [n, line] of src.split('\n').entries()) {
    if (n > 0) out.push({ kind: 'plain', text: '\n' })
    const section = /^\s*\[.*\]\s*$/.test(line)
    if (section) {
      out.push({ kind: 'keyword', text: line })
      continue
    }
    for (const part of line.split(/("[^"]*")/)) {
      if (part.startsWith('"')) out.push({ kind: 'string', text: part })
      else {
        const kv = /^(\s*)([\w-]+)(\s*=.*)$/.exec(part)
        if (kv) out.push({ kind: 'plain', text: kv[1] }, { kind: 'attr', text: kv[2] }, { kind: 'plain', text: kv[3] })
        else out.push({ kind: 'plain', text: part })
      }
    }
  }
  return out
}

// Grammar productions: `Name ->` definitions, `literal` text, TOKENS, notes.
function highlightGrammar(src: string): Token[] {
  const out: Token[] = []
  const re = /(`[^`\n]*`)|(\/\/[^\n]*)|(@root\b)|(\[\^[\w-]+\])|(\b[A-Z][A-Z0-9_]{2,}\b)|(\b[A-Z]\w*(?=\s*->))|(->|\||[?*+])/g
  let last = 0
  for (const m of src.matchAll(re)) {
    if (m.index! > last) out.push({ kind: 'plain', text: src.slice(last, m.index) })
    const kind = m[1] ? 'string' : m[2] ? 'comment' : m[3] ? 'attr' : m[4] ? 'comment' : m[5] ? 'number' : m[6] ? 'func' : 'keyword'
    out.push({ kind, text: m[0] })
    last = m.index! + m[0].length
  }
  if (last < src.length) out.push({ kind: 'plain', text: src.slice(last) })
  return out
}

export function highlight(src: string, lang: string): Token[] {
  switch (lang) {
    case 'vertex':
    case 'vs':
      return highlightVertex(src)
    case 'bash':
    case 'sh':
    case 'shell':
      return highlightShell(src)
    case 'mod':
      return highlightMod(src)
    case 'grammar':
      return highlightGrammar(src)
    case 'obs':
      return highlightObs(src)
    case 'rust':
    case 'rs':
      return highlightVertex(src, RUST_KEYWORDS, RUST_TYPES)
    case 'toml':
      return highlightToml(src)
    default:
      return [{ kind: 'plain', text: src }]
  }
}
