// The latest Vertex release, from github.com/vertex-language/vertex/releases.
// Update this file when a new version is tagged.

export const RELEASES = 'https://github.com/vertex-language/vertex/releases'

export const release = {
  version: 'v0.2.0',
  date: 'December 17, 2026',
  notes: `${RELEASES}/tag/v0.2.0`,
  checksums: `${RELEASES}/download/v0.2.0/SHA256SUMS.txt`,
}

export type OS = 'macos' | 'linux' | 'windows'

export type Asset = {
  os: OS
  system: string
  arch: string
  archLabel: string
  file: string
  bytes: number
}

export const assets: Asset[] = [
  { os: 'macos', system: 'macOS', arch: 'aarch64', archLabel: 'Apple silicon', file: 'vertex-darwin-aarch64.tar.gz', bytes: 5907804 },
  { os: 'macos', system: 'macOS', arch: 'x86_64', archLabel: 'Intel', file: 'vertex-darwin-x86_64.tar.gz', bytes: 6350361 },
  { os: 'linux', system: 'Linux', arch: 'x86_64', archLabel: 'x86-64', file: 'vertex-linux-x86_64.tar.gz', bytes: 5902309 },
  { os: 'linux', system: 'Linux', arch: 'aarch64', archLabel: 'Arm64', file: 'vertex-linux-aarch64.tar.gz', bytes: 5457791 },
  { os: 'windows', system: 'Windows', arch: 'x86_64', archLabel: 'x86-64', file: 'vertex-windows-x86_64.zip', bytes: 6113653 },
  { os: 'windows', system: 'Windows', arch: 'aarch64', archLabel: 'Arm64', file: 'vertex-windows-aarch64.zip', bytes: 5765826 },
]

export const assetUrl = (a: Asset) => `${RELEASES}/download/${release.version}/${a.file}`

export const megabytes = (bytes: number) => `${(bytes / 1_000_000).toFixed(1)} MB`

export const installers: Record<OS, { shell: string; prompt: string; command: string }> = {
  macos: { shell: 'Terminal', prompt: '$ ', command: 'curl -fsSL https://vertex-language.github.io/install.sh | sh' },
  linux: { shell: 'Terminal', prompt: '$ ', command: 'curl -fsSL https://vertex-language.github.io/install.sh | sh' },
  windows: { shell: 'PowerShell', prompt: 'PS> ', command: 'irm https://vertex-language.github.io/install.ps1 | iex' },
}

export function detectOS(): OS {
  if (typeof navigator === 'undefined') return 'macos'
  const ua = navigator.userAgent
  if (/Windows/.test(ua)) return 'windows'
  if (/Linux|X11|CrOS/.test(ua) && !/Android/.test(ua)) return 'linux'
  return 'macos'
}

export const osNames: Record<OS, string> = { macos: 'macOS', linux: 'Linux', windows: 'Windows' }
