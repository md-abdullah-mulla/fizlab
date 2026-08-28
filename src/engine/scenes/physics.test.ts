import { describe, expect, it } from 'vitest'
import { SimulationEngine } from '@/engine/SimulationEngine'
import { collide1D } from '@/engine/scenes/collision'
import { projectileTheory } from '@/engine/scenes/projectile'
import { FIXED_DT } from '@/types/scene'

function periodFromZeroCrossings(samples: { t: number; y: number }[]): number | null {
  const crosses: number[] = []
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1]!
    const b = samples[i]!
    if (a.y === 0) continue
    if (a.y > 0 && b.y <= 0) {
      const f = a.y / (a.y - b.y)
      crosses.push(a.t + (b.t - a.t) * f)
    }
  }
  if (crosses.length < 2) return null
  const spans: number[] = []
  for (let i = 1; i < crosses.length; i++) spans.push(crosses[i]! - crosses[i - 1]!)
  return spans.reduce((s, x) => s + x, 0) / spans.length
}

describe('projectile', () => {
  it('matches range, height and TOF for u=20, θ=45°, g=10, no drag', () => {
    const th = projectileTheory(20, 45, 10)
    expect(th.range).toBeCloseTo(40, 8)
    expect(th.height).toBeCloseTo(10, 8)
    expect(th.time).toBeCloseTo(2 * Math.SQRT2, 8)

    const e = new SimulationEngine('projectile')
    e.setParam('u', 20)
    e.setParam('theta', 45)
    e.setParam('g', 10)
    e.setParam('Cd', 0)
    e.reset(false)
    e.stepN(Math.ceil(5 / FIXED_DT))
    const d = e.getDerived()
    expect(e.bag.flags.landed).toBe(true)
    expect(d.R).toBeCloseTo(40, 1)
    expect(d.h).toBeCloseTo(10, 1)
    expect(d.T).toBeCloseTo(th.time, 2)
  })
})

describe('pendulum', () => {
  it('small-angle period matches 2π√(L/g)', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('L', 1)
    e.setParam('g', 9.8)
    e.setParam('theta', 5)
    e.setParam('c', 0)
    e.reset(false)
    const samples: { t: number; y: number }[] = []
    const n = Math.ceil(8 / FIXED_DT)
    for (let i = 0; i < n; i++) {
      e.stepN(1)
      samples.push({ t: e.time, y: e.bag.scalars.theta ?? 0 })
    }
    const T = periodFromZeroCrossings(samples)
    const theory = 2 * Math.PI * Math.sqrt(1 / 9.8)
    expect(T).not.toBeNull()
    expect(T!).toBeCloseTo(theory, 1)
  })

  it('conserves energy without damping', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('c', 0)
    e.reset(false)
    const e0 = e.getEnergy().total
    e.stepN(240)
    const e1 = e.getEnergy().total
    expect(Math.abs(e1 - e0) / Math.max(e0, 1e-6)).toBeLessThan(0.02)
  })
})

describe('spring-mass', () => {
  it('period matches 2π√(m/k)', () => {
    const e = new SimulationEngine('springMass')
    e.setParam('m', 1)
    e.setParam('k', 4 * Math.PI * Math.PI)
    e.setParam('c', 0)
    e.setParam('A', 0.5)
    e.reset(false)
    const samples: { t: number; y: number }[] = []
    for (let i = 0; i < Math.ceil(6 / FIXED_DT); i++) {
      e.stepN(1)
      samples.push({ t: e.time, y: e.bag.scalars.x ?? 0 })
    }
    const T = periodFromZeroCrossings(samples)
    expect(T).not.toBeNull()
    expect(T!).toBeCloseTo(1, 1)
  })

  it('conserves mechanical energy when undamped', () => {
    const e = new SimulationEngine('springMass')
    e.setParam('c', 0)
    e.reset(false)
    const e0 = e.getEnergy().total
    e.stepN(300)
    const e1 = e.getEnergy().total
    expect(Math.abs(e1 - e0) / e0).toBeLessThan(0.01)
  })
})

describe('inclined plane', () => {
  it('a = g sinθ when μ = 0', () => {
    const e = new SimulationEngine('inclinedPlane')
    e.setParam('theta', 30)
    e.setParam('mu', 0)
    e.setParam('g', 9.8)
    e.reset(false)
    e.stepN(60)
    const a = e.getDerived().a_theory ?? 0
    expect(a).toBeCloseTo(9.8 * 0.5, 5)
    expect(e.bag.scalars.vs ?? 0).toBeGreaterThan(0)
  })

  it('stays at rest when μ ≥ tanθ', () => {
    const e = new SimulationEngine('inclinedPlane')
    e.setParam('theta', 30)
    e.setParam('mu', 0.8)
    e.reset(false)
    const s0 = e.bag.scalars.s ?? 0
    e.stepN(120)
    expect(e.bag.flags.resting).toBe(true)
    expect(e.bag.scalars.s ?? 0).toBeCloseTo(s0, 5)
  })
})

describe('collision', () => {
  it('1D elastic equal-mass swaps velocities', () => {
    const hit = collide1D(2, 2, 8, -4, 1)
    expect(hit.v1).toBeCloseTo(-4, 8)
    expect(hit.v2).toBeCloseTo(8, 8)
  })

  it('perfectly inelastic equal mass share velocity', () => {
    const hit = collide1D(2, 2, 8, -4, 0)
    expect(hit.v1).toBeCloseTo(2, 8)
    expect(hit.v2).toBeCloseTo(2, 8)
  })

  it('sim conserves momentum and swaps for e=1', () => {
    const e = new SimulationEngine('collision')
    e.setParam('m1', 2)
    e.setParam('m2', 2)
    e.setParam('v1', 8)
    e.setParam('v2', -4)
    e.setParam('e', 1)
    e.reset(false)
    const p0 = 2 * 8 + 2 * -4
    e.stepN(90)
    const d = e.getDerived()
    expect(e.bag.flags.collided).toBe(true)
    expect(d.p).toBeCloseTo(p0, 5)
    expect(d.v1).toBeCloseTo(-4, 1)
    expect(d.v2).toBeCloseTo(8, 1)
  })

  it('inelastic collision loses kinetic energy', () => {
    const e = new SimulationEngine('collision')
    e.setParam('e', 0)
    e.reset(false)
    const ke0 = e.getEnergy().ke
    e.stepN(90)
    expect(e.getEnergy().ke).toBeLessThan(ke0 - 1e-6)
  })
})

describe('engine contract', () => {
  it('is deterministic', () => {
    const a = new SimulationEngine('projectile')
    const b = new SimulationEngine('projectile')
    a.stepN(100)
    b.stepN(100)
    expect(a.bag.scalars.x).toBeCloseTo(b.bag.scalars.x ?? 0, 12)
    expect(a.time).toBeCloseTo(b.time, 12)
  })

  it('clamps sliders', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('L', 999)
    expect(e.params.L).toBeLessThanOrEqual(5)
    e.setParam('L', 0)
    expect(e.params.L).toBeGreaterThanOrEqual(0.5)
  })

  it('fixed timestep spiral-of-death cap', () => {
    const e = new SimulationEngine('springMass')
    e.play()
    e.tick(5)
    expect(e.time).toBeLessThanOrEqual((8 + 1) / 60 + 1e-9)
  })

  it('serializes round-trip', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('L', 3.1)
    const json = JSON.stringify(e.toJSON())
    const e2 = new SimulationEngine('projectile')
    e2.loadDocument(JSON.parse(json))
    expect(e2.scene.meta.id).toBe('pendulum')
    expect(e2.params.L).toBeCloseTo(3.1, 6)
  })

  it('undo/redo scene load', () => {
    const e = new SimulationEngine('projectile')
    e.loadKind('pendulum')
    expect(e.scene.meta.id).toBe('pendulum')
    e.doUndo()
    expect(e.scene.meta.id).toBe('projectile')
    e.doRedo()
    expect(e.scene.meta.id).toBe('pendulum')
  })

  it('evaluates bound period formula', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('L', 2.5)
    e.setParam('g', 9.8)
    const p = e.setFormula('T = 2*pi*sqrt(L/g)', false)
    expect(p.ok).toBe(true)
    expect(e.formulaValue).toBeCloseTo(2 * Math.PI * Math.sqrt(2.5 / 9.8), 5)
  })
})
