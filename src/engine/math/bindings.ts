import type { SceneKind } from '@/types/scene'

export type VarKind = 'independent' | 'derived' | 'constant'

export interface VariableMeta {
  canonical: string
  kind: VarKind
  unit: string
  label: string
  labelBn: string
  aliases: string[]
}

export const VARIABLE_CATALOG: Record<string, VariableMeta> = {
  m: {
    canonical: 'm',
    kind: 'independent',
    unit: 'kg',
    label: 'Mass m',
    labelBn: 'ভর m',
    aliases: ['m', 'mass'],
  },
  m1: {
    canonical: 'm1',
    kind: 'independent',
    unit: 'kg',
    label: 'Mass m₁',
    labelBn: 'ভর m₁',
    aliases: ['m1', 'm_1'],
  },
  m2: {
    canonical: 'm2',
    kind: 'independent',
    unit: 'kg',
    label: 'Mass m₂',
    labelBn: 'ভর m₂',
    aliases: ['m2', 'm_2'],
  },
  u: {
    canonical: 'u',
    kind: 'independent',
    unit: 'm/s',
    label: 'Initial speed u',
    labelBn: 'আদি বেগ u',
    aliases: ['u', 'u0'],
  },
  v: {
    canonical: 'v',
    kind: 'derived',
    unit: 'm/s',
    label: 'Speed v',
    labelBn: 'বেগ v',
    aliases: ['v', 'speed'],
  },
  v1: {
    canonical: 'v1',
    kind: 'independent',
    unit: 'm/s',
    label: 'Velocity v₁',
    labelBn: 'বেগ v₁',
    aliases: ['v1', 'u1'],
  },
  v2: {
    canonical: 'v2',
    kind: 'independent',
    unit: 'm/s',
    label: 'Velocity v₂',
    labelBn: 'বেগ v₂',
    aliases: ['v2', 'u2'],
  },
  a: {
    canonical: 'a',
    kind: 'derived',
    unit: 'm/s²',
    label: 'Acceleration a',
    labelBn: 'ত্বরণ a',
    aliases: ['a', 'acc'],
  },
  theta: {
    canonical: 'theta',
    kind: 'independent',
    unit: '°',
    label: 'Angle θ',
    labelBn: 'কোণ θ',
    aliases: ['theta', 'angle'],
  },
  L: {
    canonical: 'L',
    kind: 'independent',
    unit: 'm',
    label: 'Length L',
    labelBn: 'দৈর্ঘ্য L',
    aliases: ['L', 'l', 'length'],
  },
  g: {
    canonical: 'g',
    kind: 'independent',
    unit: 'm/s²',
    label: 'Gravity g',
    labelBn: 'অভিকর্ষ g',
    aliases: ['g', 'gravity'],
  },
  mu: {
    canonical: 'mu',
    kind: 'independent',
    unit: '',
    label: 'Friction μ',
    labelBn: 'ঘর্ষণ μ',
    aliases: ['mu', 'friction'],
  },
  k: {
    canonical: 'k',
    kind: 'independent',
    unit: 'N/m',
    label: 'Spring k',
    labelBn: 'স্প্রিং ধ্রুবক k',
    aliases: ['k'],
  },
  e: {
    canonical: 'e',
    kind: 'independent',
    unit: '',
    label: 'Restitution e',
    labelBn: 'স্থিতিস্থাপক গুণাঙ্ক e',
    aliases: ['e', 'cor', 'eps'],
  },
  t: {
    canonical: 't',
    kind: 'derived',
    unit: 's',
    label: 'Time t',
    labelBn: 'সময় t',
    aliases: ['t', 'time'],
  },
  T: {
    canonical: 'T',
    kind: 'derived',
    unit: 's',
    label: 'Period T',
    labelBn: 'পর্যায়কাল T',
    aliases: ['T', 'period'],
  },
  R: {
    canonical: 'R',
    kind: 'derived',
    unit: 'm',
    label: 'Range R',
    labelBn: 'পাল্লা R',
    aliases: ['R', 'range'],
  },
  h: {
    canonical: 'h',
    kind: 'derived',
    unit: 'm',
    label: 'Max height h',
    labelBn: 'সর্বোচ্চ উচ্চতা h',
    aliases: ['h', 'H', 'height'],
  },
  Cd: {
    canonical: 'Cd',
    kind: 'independent',
    unit: '',
    label: 'Air drag',
    labelBn: 'বায়ু প্রতিরোধ',
    aliases: ['Cd', 'drag'],
  },
  c: {
    canonical: 'c',
    kind: 'independent',
    unit: 'N·s/m',
    label: 'Damping c',
    labelBn: 'ড্যাম্পিং c',
    aliases: ['c', 'damping', 'b'],
  },
  A: {
    canonical: 'A',
    kind: 'independent',
    unit: 'm',
    label: 'Amplitude A',
    labelBn: 'বিস্তার A',
    aliases: ['A', 'amp'],
  },
  omega: {
    canonical: 'omega',
    kind: 'derived',
    unit: 'rad/s',
    label: 'ω',
    labelBn: 'কোণীয় বেগ ω',
    aliases: ['omega', 'w'],
  },
  F: {
    canonical: 'F',
    kind: 'derived',
    unit: 'N',
    label: 'Force F',
    labelBn: 'বল F',
    aliases: ['F', 'force'],
  },
  N: {
    canonical: 'N',
    kind: 'derived',
    unit: 'N',
    label: 'Normal N',
    labelBn: 'নর্মাল N',
    aliases: ['N', 'normal'],
  },
  KE: {
    canonical: 'KE',
    kind: 'derived',
    unit: 'J',
    label: 'Kinetic energy',
    labelBn: 'গতিশক্তি',
    aliases: ['KE', 'ke', 'K'],
  },
  PE: {
    canonical: 'PE',
    kind: 'derived',
    unit: 'J',
    label: 'Potential energy',
    labelBn: 'স্থিতিশক্তি',
    aliases: ['PE', 'pe', 'U'],
  },
  p: {
    canonical: 'p',
    kind: 'derived',
    unit: 'kg·m/s',
    label: 'Momentum p',
    labelBn: 'ভরবেগ p',
    aliases: ['p', 'momentum'],
  },
  s: {
    canonical: 's',
    kind: 'derived',
    unit: 'm',
    label: 'Displacement s',
    labelBn: 'সরণ s',
    aliases: ['s'],
  },
}

const ALIAS_TO_CANONICAL: Record<string, string> = {}
for (const meta of Object.values(VARIABLE_CATALOG)) {
  for (const alias of meta.aliases) {
    ALIAS_TO_CANONICAL[alias] = meta.canonical
    const lower = alias.toLowerCase()
    // Case-sensitive single letters (a vs A, t vs T) must not collide.
    if (lower !== alias && !(lower in ALIAS_TO_CANONICAL)) {
      ALIAS_TO_CANONICAL[lower] = meta.canonical
    }
  }
}

export function canonicalName(name: string): string {
  return ALIAS_TO_CANONICAL[name] ?? ALIAS_TO_CANONICAL[name.toLowerCase()] ?? name
}

export function metaFor(name: string): VariableMeta | undefined {
  const c = canonicalName(name)
  return VARIABLE_CATALOG[c]
}

export const FUNCTIONS = new Set([
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'sqrt',
  'abs',
  'exp',
  'log',
  'ln',
  'min',
  'max',
  'pow',
  'floor',
  'ceil',
  'round',
  'sign',
  'pi',
  'PI',
])

export function extractVariables(expr: string): string[] {
  const names = expr.match(/[A-Za-z_][A-Za-z0-9_]*/g) ?? []
  const out: string[] = []
  const seen = new Set<string>()
  for (const n of names) {
    if (FUNCTIONS.has(n) || FUNCTIONS.has(n.toLowerCase())) continue
    const c = canonicalName(n)
    if (!seen.has(c)) {
      seen.add(c)
      out.push(c)
    }
  }
  return out
}

export function classifyVariables(names: string[]): {
  independent: string[]
  derived: string[]
  unknown: string[]
} {
  const independent: string[] = []
  const derived: string[] = []
  const unknown: string[] = []
  for (const n of names) {
    const meta = metaFor(n)
    if (!meta) unknown.push(n)
    else if (meta.kind === 'independent') independent.push(meta.canonical)
    else derived.push(meta.canonical)
  }
  return { independent, derived, unknown }
}

export const SCENE_PARAMS: Partial<Record<SceneKind, string[]>> = {
  projectile: ['u', 'theta', 'g', 'm', 'Cd'],
  pendulum: ['L', 'm', 'g', 'theta', 'c'],
  springMass: ['k', 'm', 'A', 'c', 'g'],
  inclinedPlane: ['theta', 'mu', 'm', 'g'],
  collision: ['m1', 'm2', 'v1', 'v2', 'e'],
}

export const INITIAL_PARAMS = new Set(['u', 'theta', 'A', 'v1', 'v2'])

const INITIAL_BY_SCENE: Record<SceneKind, Set<string>> = {
  projectile: new Set(['u', 'theta']),
  pendulum: new Set(['theta']),
  springMass: new Set(['A']),
  inclinedPlane: new Set(['theta']),
  collision: new Set(['v1', 'v2']),
  freeFall: new Set(['h']),
  atwood: new Set(),
  vectorAdd: new Set(),
  circular: new Set(),
  orbit: new Set(['r', 'M']),
  wave: new Set(),
  coulomb: new Set(),
  circuit: new Set(['V', 'C']),
  refraction: new Set(),
  photoelectric: new Set(),
  bohr: new Set(),
  buoyancy: new Set(),
}

export function isInitialParam(kind: SceneKind, name: string): boolean {
  return INITIAL_BY_SCENE[kind].has(name)
}

export function defaultSlider(name: string): {
  var: string
  min: number
  max: number
  value: number
  step: number
  unit: string
  label: string
  labelBn: string
} {
  const meta = metaFor(name)
  const presets: Record<string, { min: number; max: number; value: number; step: number }> = {
    m: { min: 0.1, max: 20, value: 1, step: 0.1 },
    m1: { min: 0.2, max: 20, value: 2, step: 0.1 },
    m2: { min: 0.2, max: 20, value: 2, step: 0.1 },
    u: { min: 1, max: 60, value: 20, step: 0.5 },
    v1: { min: -20, max: 20, value: 8, step: 0.1 },
    v2: { min: -20, max: 20, value: -4, step: 0.1 },
    theta: { min: 0, max: 85, value: 45, step: 1 },
    L: { min: 0.4, max: 6, value: 2.5, step: 0.05 },
    g: { min: 1.6, max: 20, value: 9.8, step: 0.1 },
    mu: { min: 0, max: 1.2, value: 0.2, step: 0.01 },
    k: { min: 1, max: 200, value: 40, step: 1 },
    e: { min: 0, max: 1, value: 1, step: 0.05 },
    Cd: { min: 0, max: 1, value: 0, step: 0.01 },
    c: { min: 0, max: 5, value: 0, step: 0.05 },
    A: { min: 0.1, max: 2, value: 0.8, step: 0.05 },
  }
  const p = presets[name] ?? { min: -10, max: 10, value: 1, step: 0.1 }
  return {
    var: name,
    ...p,
    unit: meta?.unit ?? '',
    label: meta?.label ?? name,
    labelBn: meta?.labelBn ?? name,
  }
}
