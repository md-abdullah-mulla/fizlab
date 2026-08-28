import { normalizeExpr } from './normalize'

/**
 * Lightweight LaTeX → infix for the HSC physics formula set.
 * Not a full TeX engine — just enough for classroom equations.
 */
export function latexToExpr(latex: string): string {
  let s = latex.trim()
  s = s.replace(/\$/g, '')
  s = s.replace(/\\left/g, '').replace(/\\right/g, '')
  s = s.replace(/\\,/g, ' ').replace(/\\; /g, ' ').replace(/\\!/g, '')
  s = s.replace(/\\cdot/g, '*').replace(/\\times/g, '*').replace(/\\div/g, '/')

  // Keep applying frac/sqrt until stable (nested)
  for (let i = 0; i < 8; i++) {
    const before = s
    s = replaceCommand(s, 'frac', 2, (a, b) => `((${a})/(${b}))`)
    s = replaceCommand(s, 'sqrt', 1, (a) => `sqrt(${a})`)
    s = s.replace(/\\sqrt\s*([A-Za-z0-9]+)/g, 'sqrt($1)')
    if (s === before) break
  }

  s = s.replace(/\\pi/g, ' pi ')
  s = s.replace(/\\theta/g, ' theta ')
  s = s.replace(/\\mu/g, ' mu ')
  s = s.replace(/\\omega/g, ' omega ')
  s = s.replace(/\\alpha/g, 'alpha')
  s = s.replace(/\\Delta/g, 'delta')
  s = s.replace(/\\sin/g, 'sin')
  s = s.replace(/\\cos/g, 'cos')
  s = s.replace(/\\tan/g, 'tan')
  s = s.replace(/\\abs/g, 'abs')
  s = s.replace(/\^\{([^{}]+)\}/g, '^($1)')
  s = s.replace(/_\{([^{}]+)\}/g, '_$1')
  s = s.replace(/[{}]/g, '')
  s = s.replace(/\\\\/g, '')
  return normalizeExpr(s)
}

function replaceCommand(
  src: string,
  name: string,
  arity: 1 | 2,
  build: (...args: string[]) => string,
): string {
  const needle = '\\' + name
  let out = ''
  let i = 0
  while (i < src.length) {
    const idx = src.indexOf(needle, i)
    if (idx < 0) {
      out += src.slice(i)
      break
    }
    out += src.slice(i, idx)
    let cursor = idx + needle.length
    while (src[cursor] === ' ') cursor++
    const args: string[] = []
    let ok = true
    for (let a = 0; a < arity; a++) {
      while (src[cursor] === ' ') cursor++
      if (src[cursor] !== '{') {
        ok = false
        break
      }
      const grabbed = grabBrace(src, cursor)
      if (!grabbed) {
        ok = false
        break
      }
      args.push(grabbed.inner)
      cursor = grabbed.end
    }
    if (!ok) {
      out += needle
      i = idx + needle.length
      continue
    }
    out += build(...args)
    i = cursor
  }
  return out
}

function grabBrace(src: string, openIdx: number): { inner: string; end: number } | null {
  if (src[openIdx] !== '{') return null
  let depth = 0
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i]
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return { inner: src.slice(openIdx + 1, i), end: i + 1 }
    }
  }
  return null
}

export function exprToLatex(expr: string): string {
  let s = expr.trim()
  s = s.replaceAll('theta', '\\theta')
  s = s.replaceAll('omega', '\\omega')
  s = s.replaceAll('mu', '\\mu')
  s = s.replaceAll('pi', '\\pi')
  s = s.replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}')
  s = s.replace(/\*\*/g, '^')
  s = s.replace(/\*/g, ' \\cdot ')
  return s
}
