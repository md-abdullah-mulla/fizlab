import type { SVGProps } from 'react'

type P = SVGProps<SVGSVGElement>
const base = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }

export const IconPlay = (p: P) => (
  <svg {...base} {...p}><path d="M7 4v16l13-8z" fill="currentColor" stroke="none" /></svg>
)
export const IconPause = (p: P) => (
  <svg {...base} {...p}><rect x="6" y="5" width="4" height="14" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" fill="currentColor" stroke="none" /></svg>
)
export const IconStep = (p: P) => (
  <svg {...base} {...p}><path d="M6 5v14l9-7z" fill="currentColor" stroke="none" /><path d="M18 5v14" /></svg>
)
export const IconReset = (p: P) => (
  <svg {...base} {...p}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
)
export const IconRecord = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="6" fill="currentColor" stroke="none" /></svg>
)
export const IconPencil = (p: P) => (
  <svg {...base} {...p}><path d="M4 20l4.5-1.2L19 8.3 15.7 5 5.2 15.5z" /><path d="M13.5 7.2l3.3 3.3" /></svg>
)
export const IconQuiz = (p: P) => (
  <svg {...base} {...p}><path d="M9 9a3 3 0 1 1 5.2 2.1C13.4 12 12 13 12 15" /><circle cx="12" cy="19" r="1" fill="currentColor" stroke="none" /></svg>
)
export const IconPresent = (p: P) => (
  <svg {...base} {...p}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>
)
export const IconVectors = (p: P) => (
  <svg {...base} {...p}><path d="M5 19V6m0 0l-3 3M5 6l3 3" /><path d="M5 19h13m0 0l-3-3m3 3l-3 3" /></svg>
)
export const IconGraph = (p: P) => (
  <svg {...base} {...p}><path d="M4 19V5" /><path d="M4 19h16" /><path d="M7 15l4-5 3 3 5-7" /></svg>
)
export const IconFit = (p: P) => (
  <svg {...base} {...p}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
)
export const IconLogo = () => (
  <svg width="22" height="22" viewBox="0 0 64 64" fill="none" aria-hidden>
    <rect width="64" height="64" rx="14" fill="#0b0c10" />
    <path d="M10 46 C22 46, 26 18, 38 18 S54 34, 56 22" stroke="#3ee0c5" strokeWidth="3" strokeLinecap="round" />
    <circle cx="18" cy="46" r="5" fill="#ffb020" />
    <circle cx="56" cy="22" r="3.5" fill="#3ee0c5" />
  </svg>
)
