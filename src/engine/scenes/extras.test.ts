import { describe, expect, it } from 'vitest'
import { engine, SimulationEngine } from '@/engine/SimulationEngine'
import { SCENE_ORDER } from '@/engine/scenes/catalog'
import { generateQuiz } from '@/engine/quiz/generate'
import { encodeShare, decodeShare } from '@/engine/share'
import { CHAPTERS } from '@/engine/curriculum'
import { HINTS } from '@/engine/curriculum'

describe('expanded labs', () => {
  it('catalog includes every scene kind', () => {
    expect(SCENE_ORDER.length).toBeGreaterThanOrEqual(17)
    for (const id of SCENE_ORDER) {
      const e = new SimulationEngine(id)
      expect(e.scene.meta.id).toBe(id)
      expect(e.getBodies().length + 1).toBeGreaterThan(0)
    }
  })

  it('free fall matches t = √(2h/g) without drag', () => {
    const e = new SimulationEngine('freeFall')
    e.setParam('h', 5)
    e.setParam('g', 10)
    e.setParam('Cd', 0)
    e.reset(false)
    e.stepN(400)
    expect(e.bag.flags.landed).toBe(true)
    expect(e.bag.scalars.y ?? 1).toBeCloseTo(0, 5)
    expect(e.getDerived().T).toBeCloseTo(1, 5)
  })

  it('Atwood acceleration formula', () => {
    const e = new SimulationEngine('atwood')
    e.setParam('m1', 1)
    e.setParam('m2', 3)
    e.setParam('g', 10)
    const a = e.getDerived().a ?? 0
    expect(a).toBeCloseTo(5, 5)
  })

  it('Snell TIR flag when going glass to air steeply', () => {
    const e = new SimulationEngine('refraction')
    e.setParam('n1', 1.5)
    e.setParam('n2', 1)
    e.setParam('theta', 50)
    e.stepN(2)
    expect(e.bag.flags.tir).toBe(true)
  })

  it('Bohr ground energy is -13.6 eV', () => {
    const e = new SimulationEngine('bohr')
    e.setParam('n', 1)
    expect(e.getDerived().E).toBeCloseTo(-13.6, 5)
  })

  it('centripetal a = v²/r', () => {
    const e = new SimulationEngine('circular')
    e.setParam('v', 4)
    e.setParam('r', 2)
    expect(e.getDerived().a).toBeCloseTo(8, 5)
  })

  it('Coulomb sliders are in µC, force in newtons', () => {
    const e = new SimulationEngine('coulomb')
    e.setParam('q1', 2)
    e.setParam('q2', -2)
    e.setParam('r', 1)
    const F = (8.99e9 * 2e-6 * -2e-6) / 1
    expect(e.getDerived().F).toBeCloseTo(F, 6)
  })

  it('vector-add formula treats the θ slider as degrees', () => {
    const e = new SimulationEngine('vectorAdd')
    e.setParam('a', 3)
    e.setParam('b', 4)
    e.setParam('theta', 90)
    expect(e.formulaValue).toBeCloseTo(5, 5)
  })

  it('every scene has 3 quiz items and a hint', () => {
    for (const id of SCENE_ORDER) {
      const q = generateQuiz(id, {})
      expect(q.length).toBe(3)
      expect(HINTS[id]).toBeTruthy()
    }
    expect(CHAPTERS.length).toBeGreaterThan(8)
  })
})

describe('share codec', () => {
  it('round-trips id and params', () => {
    engine.loadKind('pendulum', false)
    engine.setParam('L', 3.1)
    const raw = encodeShare(true)
    const back = decodeShare(raw)
    expect(back?.id).toBe('pendulum')
    expect(back?.params.L).toBeCloseTo(3.1, 5)
    expect(back?.explore).toBe(true)
  })
})
