import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>

const base = {
  width: 16,
  height: 16,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.75,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const ArrowUpRight = (p: P) => (
  <svg {...base} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>
)
export const ArrowRight = (p: P) => (
  <svg {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const ArrowLeft = (p: P) => (
  <svg {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)
export const SearchIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>
)
export const CopyIcon = (p: P) => (
  <svg {...base} {...p}><rect x="8.5" y="8.5" width="11" height="11" rx="2.5" /><path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" /></svg>
)
export const CheckIcon = (p: P) => (
  <svg {...base} {...p}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
)
export const MenuIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 8h16M4 16h16" /></svg>
)
export const CloseIcon = (p: P) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
)
export const ChevronDown = (p: P) => (
  <svg {...base} {...p}><path d="m7 10 5 5 5-5" /></svg>
)

/* Concept icons, drawn on the same 24px grid with the same stroke. */
export const IconOwnership = (p: P) => (
  <svg {...base} {...p}><circle cx="8" cy="12" r="4" /><path d="M12 12h8M17 9l3 3-3 3" /></svg>
)
export const IconErrors = (p: P) => (
  <svg {...base} {...p}><path d="M5 5h14v14H5z" /><path d="M9 12h6M12 9v6" transform="rotate(45 12 12)" /></svg>
)
export const IconTraits = (p: P) => (
  <svg {...base} {...p}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /><path d="M13 7.5h4.5V11M11 16.5H6.5V13" /></svg>
)
export const IconConcurrency = (p: P) => (
  <svg {...base} {...p}><path d="M4 7h11M4 12h16M4 17h8" /><circle cx="18" cy="7" r="1.5" /><circle cx="15" cy="17" r="1.5" /></svg>
)
export const IconPackages = (p: P) => (
  <svg {...base} {...p}><path d="M3.5 7.5A1.5 1.5 0 0 1 5 6h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5z" /></svg>
)
export const IconNative = (p: P) => (
  <svg {...base} {...p}><rect x="6" y="6" width="12" height="12" rx="2" /><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3" /></svg>
)
export const IconTerminal = (p: P) => (
  <svg {...base} {...p}><path d="m5 8 4 4-4 4M12 17h7" /></svg>
)
export const IconBook = (p: P) => (
  <svg {...base} {...p}><path d="M5 5.5A1.5 1.5 0 0 1 6.5 4H19v14H6.5A1.5 1.5 0 0 0 5 19.5zM5 19.5A1.5 1.5 0 0 0 6.5 21H19" /></svg>
)
export const IconBug = (p: P) => (
  <svg {...base} {...p}><rect x="7" y="8" width="10" height="12" rx="5" /><path d="M9.5 8V6.5a2.5 2.5 0 0 1 5 0V8M4 13h3M17 13h3M5 8l2.5 2M19 8l-2.5 2M5 19l2.5-2M19 19l-2.5-2" /></svg>
)
export const IconCode = (p: P) => (
  <svg {...base} {...p}><path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" /></svg>
)
export const IconEditor = (p: P) => (
  <svg {...base} {...p}><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 9h17M8 13l2 2-2 2M12 17h4" /></svg>
)
