import { describe, expect, it } from 'vitest'
import { evaluateFormula, parseFormula } from './formula'
import { latexToExpr } from './latex'
import { extractVariables } from './bindings'
import { suggestScene } from './suggest'
import { normalizeExpr } from './normalize'

describe('formula parser', () => {
  it('parses v = u + a t', () => {
    const p = parseFormula('v = u + a*t')
    expect(p.ok).toBe(true)
    expect(p.lhs).toBe('v')
    expect(p.variables.sort()).toEqual(['a', 't', 'u', 'v'].sort())
  })

  it('parses pendulum period with unicode', () => {
    const p = parseFormula('T = 2π√(L/g)')
    expect(p.ok).toBe(true)
    expect(p.lhs).toBe('T')
    expect(p.variables).toEqual(expect.arrayContaining(['T', 'L', 'g']))
    const T = evaluateFormula(p.expr, { L: 1, g: 9.8 })
    expect(T).toBeCloseTo(2 * Math.PI * Math.sqrt(1 / 9.8), 6)
  })

  it('parses latex T = 2\\pi\\sqrt{L/g}', () => {
    const expr = latexToExpr('T = 2\\pi\\sqrt{\\frac{L}{g}}')
    expect(expr.replace(/\s/g, '')).toMatch(/2\*pi/)
    expect(expr).toContain('sqrt')
    const p = parseFormula('T = 2\\pi\\sqrt{\\frac{L}{g}}')
    expect(p.ok).toBe(true)
    const T = evaluateFormula(p.rhs ?? p.expr, { L: 2.5, g: 9.8 })
    expect(T).toBeCloseTo(2 * Math.PI * Math.sqrt(2.5 / 9.8), 5)
  })

  it('evaluates projectile range with theta in radians via caller', () => {
    const theta = (45 * Math.PI) / 180
    const R = evaluateFormula('u^2 * sin(2*theta) / g', { u: 20, theta, g: 10 })
    expect(R).toBeCloseTo(40, 8)
  })

  it('rejects empty', () => {
    expect(parseFormula('').ok).toBe(false)
  })

  it('flags unknown variables', () => {
    const p = parseFormula('Q = foo * m')
    expect(p.ok).toBe(true)
    expect(p.unknown).toContain('foo')
  })
})

describe('bindings + suggest', () => {
  it('extracts aliases to canonical names', () => {
    expect(extractVariables('mass * gravity')).toEqual(expect.arrayContaining(['m']))
  })

  it('suggests pendulum from T=2pi sqrt(L/g)', () => {
    const p = parseFormula('T = 2*pi*sqrt(L/g)')
    expect(p.suggestedScene).toBe('pendulum')
    expect(suggestScene(p.variables, p.expr)).toBe('pendulum')
  })

  it('suggests spring from T=2pi sqrt(m/k)', () => {
    expect(parseFormula('T = 2*pi*sqrt(m/k)').suggestedScene).toBe('springMass')
  })

  it('suggests projectile from range formula', () => {
    expect(parseFormula('R = u^2 * sin(2*theta) / g').suggestedScene).toBe('projectile')
  })

  it('suggests incline from mu', () => {
    expect(parseFormula('a = g*(sin(theta) - mu*cos(theta))').suggestedScene).toBe('inclinedPlane')
  })

  it('suggests collision from m1 m2 e', () => {
    expect(parseFormula('p = m1*v1 + m2*v2').suggestedScene).toBe('collision')
  })

  it('normalizes 2pi', () => {
    expect(normalizeExpr('2pi')).toContain('2*pi')
  })
})
