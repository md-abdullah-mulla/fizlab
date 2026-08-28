/** Unicode / classroom-text → mathjs-friendly ASCII. */

const REPLACEMENTS: [RegExp, string][] = [
  [/θ/g, 'theta'],
  [/Θ/g, 'theta'],
  [/π/g, 'pi'],
  [/µ/g, 'mu'],
  [/μ/g, 'mu'],
  [/ω/g, 'omega'],
  [/Ω/g, 'omega'],
  [/α/g, 'alpha'],
  [/Δ/g, 'delta'],
  [/√\s*/g, 'sqrt'],
  [/²/g, '^2'],
  [/³/g, '^3'],
  [/·/g, '*'],
  [/×/g, '*'],
  [/÷/g, '/'],
  [/−/g, '-'],
  [/–/g, '-'],
  [/—/g, '-'],
]

export function normalizeExpr(input: string): string {
  let s = input.trim()
  for (const [re, to] of REPLACEMENTS) s = s.replace(re, to)
  // sqrt without parens: sqrt L/g  or sqrt( already handled
  s = s.replace(/sqrt(?!\s*\()/g, 'sqrt')
  s = s.replace(/sqrt\s+([A-Za-z0-9_]+)/g, 'sqrt($1)')
  // 2pi → 2*pi ; 2theta → 2*theta (but not existing *)
  s = s.replace(/(\d)\s*(pi|theta|mu|omega|alpha|sin|cos|tan|sqrt)/gi, '$1*$2')
  s = s.replace(/(pi|theta|mu|omega)(sqrt|sin|cos|tan)/gi, '$1*$2')
  s = s.replace(/([A-Za-z0-9)])\s+(sqrt|sin|cos|tan|pi|theta)/g, '$1*$2')
  s = s.replace(/\)\s*\(/g, ')*(')
  s = s.replace(/\)\s*([A-Za-z])/g, ')*$1')
  return s.replace(/\s+/g, ' ').trim()
}

export function splitAssignment(raw: string): { lhs: string | null; rhs: string } {
  const s = normalizeExpr(raw)
  const eq = s.indexOf('=')
  if (eq <= 0) return { lhs: null, rhs: s }
  const lhs = s.slice(0, eq).trim()
  const rhs = s.slice(eq + 1).trim()
  if (!lhs || !rhs) return { lhs: null, rhs: s }
  // keep only simple lhs identifiers
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(lhs)) return { lhs: null, rhs: s }
  return { lhs, rhs }
}
