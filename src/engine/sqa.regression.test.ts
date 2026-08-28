import { describe, expect, it } from 'vitest'
import { SimulationEngine } from '@/engine/SimulationEngine'
import { getPivotY } from '@/engine/scenes/pendulum'
import { isInitialParam } from '@/engine/math/bindings'

describe('SQA regressions', () => {
  it('paused L slider live-updates bob distance without requiring Play', () => {
    const e = new SimulationEngine('pendulum')
    e.setParam('theta', 30)
    e.setParam('L', 2)
    const bob0 = e.getBodies().find((b) => b.id === 'bob')
    expect(bob0).toBeTruthy()
    const pivot = e.getBodies().find((b) => b.id === 'pivot')!
    const d0 = Math.hypot(
      (bob0!.position[0] ?? 0) - pivot.position[0],
      (bob0!.position[1] ?? 0) - pivot.position[1],
    )
    expect(d0).toBeCloseTo(2, 2)

    e.setParam('L', 4)
    expect(e.time).toBeCloseTo(0, 6)
    const bob1 = e.getBodies().find((b) => b.id === 'bob')!
    const pivot1 = e.getBodies().find((b) => b.id === 'pivot')!
    const d1 = Math.hypot(bob1.position[0] - pivot1.position[0], bob1.position[1] - pivot1.position[1])
    expect(d1).toBeCloseTo(4, 2)
  })

  it('changing launch speed after flight resets the projectile', () => {
    const e = new SimulationEngine('projectile')
    e.setParam('Cd', 0)
    e.stepN(40)
    expect(e.time).toBeGreaterThan(0.5)
    e.setParam('u', 30)
    expect(e.time).toBeCloseTo(0, 6)
    expect(e.bag.flags.landed).toBeFalsy()
  })

  it('g is live and does not reset elapsed time', () => {
    const e = new SimulationEngine('pendulum')
    e.stepN(30)
    const t = e.time
    e.setParam('g', 5)
    expect(e.time).toBeCloseTo(t, 8)
  })

  it('inclined-plane theta is an initial condition (block returns to top)', () => {
    const e = new SimulationEngine('inclinedPlane')
    e.setParam('mu', 0)
    e.stepN(40)
    expect(e.bag.scalars.s ?? 0).toBeGreaterThan(0.2)
    e.setParam('theta', 40)
    expect(e.time).toBeCloseTo(0, 6)
    expect(e.bag.scalars.s ?? 0).toBeLessThan(0.2)
  })

  it('scene-specific initial params', () => {
    expect(isInitialParam('projectile', 'u')).toBe(true)
    expect(isInitialParam('projectile', 'g')).toBe(false)
    expect(isInitialParam('pendulum', 'L')).toBe(false)
    expect(isInitialParam('pendulum', 'theta')).toBe(true)
    expect(isInitialParam('inclinedPlane', 'mu')).toBe(false)
    expect(isInitialParam('inclinedPlane', 'theta')).toBe(true)
    expect(isInitialParam('collision', 'v1')).toBe(true)
    expect(isInitialParam('collision', 'e')).toBe(false)
  })

  it('pivot sits above the bob for long ropes', () => {
    expect(getPivotY(5)).toBeGreaterThan(5)
    const e = new SimulationEngine('pendulum')
    e.setParam('L', 5)
    const pivot = e.getBodies().find((b) => b.id === 'pivot')!
    expect(pivot.position[1]).toBeCloseTo(getPivotY(5), 6)
  })
})
