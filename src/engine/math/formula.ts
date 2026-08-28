import { compile, evaluate } from 'mathjs'
import type { FormulaParseResult } from '@/types/scene'
import { classifyVariables, extractVariables } from './bindings'
import { latexToExpr, exprToLatex } from './latex'
import { normalizeExpr, splitAssignment } from './normalize'
import { suggestScene } from './suggest'

export interface CompiledFormula {
  raw: string
  expr: string
  lhs: string | null
  rhs: string
  variables: string[]
  evaluate: (scope: Record<string, number>) => number
}

const MATH_CONST: Record<string, number> = {
  pi: Math.PI,
  PI: Math.PI,
}

export function looksLikeLatex(input: string): boolean {
  return /\\[a-zA-Z]+|\{|\}/.test(input)
}

export function toExpression(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  const asLatex = looksLikeLatex(trimmed) ? latexToExpr(trimmed) : normalizeExpr(trimmed)
  return asLatex
}

export function parseFormula(raw: string): FormulaParseResult {
  const empty: FormulaParseResult = {
    ok: false,
    raw,
    expr: '',
    lhs: null,
    rhs: null,
    variables: [],
    independent: [],
    derived: [],
    unknown: [],
    value: null,
    error: 'Empty formula',
    latex: '',
    suggestedScene: null,
  }
  if (!raw.trim()) return empty

  try {
    const expr = toExpression(raw)
    const { lhs, rhs } = splitAssignment(expr)
    const body = rhs
    if (!body) {
      return { ...empty, error: 'Missing right-hand side', expr }
    }
    const variables = extractVariables(lhs ? `${lhs}=${body}` : body)
    const { independent, derived, unknown } = classifyVariables(variables)
    const suggestedScene = suggestScene(variables, expr)
    // compile to validate
    compile(body)
    return {
      ok: true,
      raw,
      expr,
      lhs,
      rhs: body,
      variables,
      independent,
      derived,
      unknown,
      value: null,
      error: null,
      latex: looksLikeLatex(raw) ? raw.replace(/\$/g, '').trim() : exprToLatex(expr),
      suggestedScene,
    }
  } catch (err) {
    return {
      ...empty,
      error: err instanceof Error ? err.message : 'Parse error',
      expr: toExpression(raw),
    }
  }
}

export function compileFormula(raw: string): CompiledFormula {
  const parsed = parseFormula(raw)
  if (!parsed.ok || !parsed.rhs) {
    throw new Error(parsed.error ?? 'Invalid formula')
  }
  const compiled = compile(parsed.rhs)
  return {
    raw,
    expr: parsed.expr,
    lhs: parsed.lhs,
    rhs: parsed.rhs,
    variables: parsed.variables,
    evaluate: (scope: Record<string, number>) => {
      const result = compiled.evaluate({ ...MATH_CONST, ...scope })
      const n = typeof result === 'number' ? result : Number(result)
      if (!Number.isFinite(n)) throw new Error('Non-finite evaluation')
      return n
    },
  }
}

export function evaluateFormula(raw: string, scope: Record<string, number>): number {
  const expr = toExpression(raw)
  const { rhs } = splitAssignment(expr)
  const result = evaluate(rhs, { ...MATH_CONST, ...scope })
  const n = typeof result === 'number' ? result : Number(result)
  if (!Number.isFinite(n)) throw new Error('Non-finite evaluation')
  return n
}

export function evaluateParsed(parsed: FormulaParseResult, scope: Record<string, number>): number {
  if (!parsed.ok || !parsed.rhs) throw new Error(parsed.error ?? 'Invalid formula')
  return evaluateFormula(parsed.rhs, scope)
}
