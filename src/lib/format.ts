export function fmt(n: number, digits = 3): string {
  if (!Number.isFinite(n)) return '—'
  const abs = Math.abs(n)
  if (abs !== 0 && (abs >= 1e5 || abs < 1e-3)) return n.toExponential(2)
  const d = abs >= 100 ? 1 : digits
  return (Math.round(n * 10 ** d) / 10 ** d).toString()
}

export function fmtTime(t: number): string {
  const m = Math.floor(t / 60)
  const s = t - m * 60
  return `${String(m).padStart(2, '0')}:${s.toFixed(2).padStart(5, '0')}`
}

export function sliderDigits(step: number): number {
  if (step >= 1) return 0
  const s = String(step)
  const i = s.indexOf('.')
  return i < 0 ? 2 : s.length - i - 1
}
