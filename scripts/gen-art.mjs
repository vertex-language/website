#!/usr/bin/env node
// Renders the site's gradient artwork: soft, painterly colour fields made by
// domain-warped noise, with fine film grain so they don't band. Writes PNGs,
// then converts them to JPEG with macOS `sips` (or keeps PNGs elsewhere).
//
//   node scripts/gen-art.mjs
//
// Every image is generated here, so the site carries no third-party imagery.

import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const outDir = path.join(here, '..', 'frontend/public/art')
fs.mkdirSync(outDir, { recursive: true })

// ------------------------------------------------------------------ noise

function mulberry32(seed) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function makeNoise(seed) {
  const rand = mulberry32(seed)
  const perm = new Uint8Array(512)
  const p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
  const grad = (h, x, y) => {
    const a = (h & 7) * (Math.PI / 4)
    return Math.cos(a) * x + Math.sin(a) * y
  }
  const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10)
  // Gradient (Perlin) noise in [-1, 1].
  return (x, y) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const xf = x - xi
    const yf = y - yi
    const X = xi & 255
    const Y = yi & 255
    const u = fade(xf)
    const v = fade(yf)
    const aa = perm[perm[X] + Y]
    const ab = perm[perm[X] + Y + 1]
    const ba = perm[perm[X + 1] + Y]
    const bb = perm[perm[X + 1] + Y + 1]
    const x1 = grad(aa, xf, yf) + u * (grad(ba, xf - 1, yf) - grad(aa, xf, yf))
    const x2 = grad(ab, xf, yf - 1) + u * (grad(bb, xf - 1, yf - 1) - grad(ab, xf, yf - 1))
    return (x1 + v * (x2 - x1)) * 1.4
  }
}

function fbm(noise, x, y, octaves = 4) {
  let sum = 0
  let amp = 0.5
  let f = 1
  for (let i = 0; i < octaves; i++) {
    sum += amp * noise(x * f, y * f)
    f *= 2.02
    amp *= 0.5
  }
  return sum
}

// ------------------------------------------------------------------ colour

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
// sRGB <-> linear, so blends stay luminous instead of going muddy.
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toSrgb = (c) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)
const smooth = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

/** Samples a palette (an array of colour stops) at t in [0, 1]. */
function ramp(stops, t) {
  const n = stops.length - 1
  const x = Math.min(0.9999, Math.max(0, t)) * n
  const i = Math.floor(x)
  const f = smooth(0, 1, x - i)
  return stops[i].map((c, k) => c + (stops[i + 1][k] - c) * f)
}

// ------------------------------------------------------------------ render

function render({ name, width, height, seed, base, blobs, warp = 0.12, light = [0.8, 0.15] }) {
  const noise = makeNoise(seed)
  const rand = mulberry32(seed * 31 + 1)
  const bg = hex(base).map(toLin)
  const fields = blobs.map(([color, x, y, r, strength = 1]) => ({ c: hex(color).map(toLin), x, y, r, strength }))

  // The colour field is smooth, so render it small and upscale.
  const lw = Math.ceil(width / 4)
  const lh = Math.ceil(height / 4)
  const field = new Float32Array(lw * lh * 3)
  const aspect = width / height
  for (let y = 0; y < lh; y++) {
    for (let x = 0; x < lw; x++) {
      let u = x / lw
      let v = y / lh
      // A gentle, low-frequency warp makes the fields organic instead of round.
      u += warp * fbm(noise, u * 1.6, v * 1.6, 3)
      v += warp * fbm(noise, u * 1.6 + 7.3, v * 1.6 + 2.1, 3)
      let c = bg.slice()
      for (const f of fields) {
        const dx = (u - f.x) * aspect
        const dy = v - f.y
        const w = f.strength * Math.exp(-(dx * dx + dy * dy) / (f.r * f.r))
        c = c.map((ch, k) => ch + (f.c[k] - ch) * Math.min(1, w))
      }
      const d = Math.hypot((x / lw - light[0]) * aspect, y / lh - light[1])
      const lift = (1 - smooth(0, 1.2, d)) * 0.12
      c = c.map((ch) => ch + (1 - ch) * lift)
      field.set(c, (y * lw + x) * 3)
    }
  }

  // Bicubic-smooth upscale (smoothstep between samples), then grain.
  const raw = Buffer.alloc((width * 3 + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (width * 3 + 1)] = 0
    const fy = Math.min(lh - 1.001, (y / height) * lh)
    const y0 = Math.floor(fy)
    const ty = smooth(0, 1, fy - y0)
    for (let x = 0; x < width; x++) {
      const fx = Math.min(lw - 1.001, (x / width) * lw)
      const x0 = Math.floor(fx)
      const tx = smooth(0, 1, fx - x0)
      const grain = (rand() + rand() - 1) * 0.028
      for (let k = 0; k < 3; k++) {
        const a = field[(y0 * lw + x0) * 3 + k]
        const b = field[(y0 * lw + x0 + 1) * 3 + k]
        const c = field[((y0 + 1) * lw + x0) * 3 + k]
        const d = field[((y0 + 1) * lw + x0 + 1) * 3 + k]
        const lin = a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty
        const s = toSrgb(Math.min(1, Math.max(0, lin))) + grain
        raw[y * (width * 3 + 1) + 1 + x * 3 + k] = Math.round(Math.min(1, Math.max(0, s)) * 255)
      }
    }
  }

  const png = encodePng(width, height, raw)
  const pngPath = path.join(outDir, `${name}.png`)
  fs.writeFileSync(pngPath, png)
  try {
    const jpgPath = path.join(outDir, `${name}.jpg`)
    execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '80', pngPath, '--out', jpgPath], {
      stdio: 'ignore',
    })
    fs.rmSync(pngPath)
    console.log(`${name}.jpg  ${width}x${height}  ${(fs.statSync(jpgPath).size / 1024).toFixed(0)} KB`)
  } catch {
    console.log(`${name}.png  ${width}x${height}  ${(png.length / 1024).toFixed(0)} KB (no sips: kept PNG)`)
  }
}

function encodePng(width, height, raw) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    return c >>> 0
  })
  const crc = (buf) => {
    let c = 0xffffffff
    for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
    return (c ^ 0xffffffff) >>> 0
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const td = Buffer.concat([Buffer.from(type), data])
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(td))
    return Buffer.concat([len, td, c])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 2
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

// ------------------------------------------------------------------ images

// Each image: a base colour and fields of colour [hex, x, y, radius, strength].
const images = [
  // The home page showcase, behind the code window.
  {
    name: 'hero', width: 2400, height: 1400, seed: 11, base: '#e9eefc',
    blobs: [
      ['#9dbdfc', 0.12, 0.2, 0.45], ['#c9b4f6', 0.55, 0.05, 0.4], ['#f7c3d8', 0.92, 0.3, 0.42],
      ['#fde1c8', 0.78, 0.95, 0.4], ['#a7e8dc', 0.2, 0.95, 0.38], ['#7fa4f7', 0.45, 0.6, 0.3, 0.7],
    ],
  },
  {
    name: 'sky', width: 1600, height: 1200, seed: 23, base: '#e3ecfd',
    blobs: [['#7ea6f8', 0.2, 0.25, 0.5], ['#b8a2f4', 0.85, 0.2, 0.45], ['#cfe1ff', 0.6, 0.9, 0.45], ['#5f86f0', 0.3, 0.85, 0.3, 0.6]],
  },
  {
    name: 'lagoon', width: 1600, height: 1200, seed: 37, base: '#e2f7f1',
    blobs: [['#7fd8c0', 0.15, 0.7, 0.5], ['#86c3ee', 0.8, 0.25, 0.5], ['#b9f0de', 0.55, 0.1, 0.4], ['#a6b9f6', 0.9, 0.95, 0.35, 0.8]],
  },
  {
    name: 'bloom', width: 1600, height: 1200, seed: 41, base: '#fbeef5',
    blobs: [['#f4a3c5', 0.2, 0.3, 0.5], ['#c9a4f1', 0.85, 0.6, 0.5], ['#ffd6e5', 0.6, 0.05, 0.4], ['#a9b5f7', 0.25, 0.95, 0.35, 0.8]],
  },
  {
    name: 'dusk', width: 1600, height: 1200, seed: 53, base: '#fdf1e4',
    blobs: [['#ffc79a', 0.2, 0.2, 0.5], ['#f5a0b2', 0.8, 0.45, 0.5], ['#c8a6ee', 0.5, 0.95, 0.45], ['#ffe2b8', 0.9, 0.05, 0.35]],
  },
  // Obsidian: deeper, cooler.
  {
    name: 'obsidian', width: 2400, height: 1000, seed: 67, base: '#141729', light: [0.15, 0.1],
    blobs: [['#2e3f9c', 0.2, 0.3, 0.45], ['#6a4fc4', 0.65, 0.15, 0.4], ['#9b7be8', 0.9, 0.7, 0.35, 0.8], ['#2a7fb8', 0.4, 1.0, 0.4, 0.8]],
  },
]

for (const img of images) render(img)
