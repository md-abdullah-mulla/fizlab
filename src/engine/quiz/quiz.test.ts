import { describe, expect, it } from 'vitest'
import { generateQuiz } from './generate'
import { SCENE_ORDER } from '@/engine/scenes/catalog'
import { defaultParams, PRESET_SCENES } from '@/engine/scenes/catalog'

describe('quiz generator', () => {
  it('emits 3 well-formed MCQs per scene', () => {
    for (const kind of SCENE_ORDER) {
      const q = generateQuiz(kind, defaultParams(PRESET_SCENES[kind]))
      expect(q).toHaveLength(3)
      for (const item of q) {
        expect(item.options).toHaveLength(4)
        expect(item.optionsBn).toHaveLength(4)
        expect(item.answerIndex).toBeGreaterThanOrEqual(0)
        expect(item.answerIndex).toBeLessThan(4)
        const uniq = new Set(item.options)
        expect(uniq.size).toBe(4)
        expect(item.prompt.length).toBeGreaterThan(8)
        expect(item.explanation.length).toBeGreaterThan(8)
      }
    }
  })

  it('pendulum doubling-L answer is √2 T', () => {
    const q = generateQuiz('pendulum', { L: 2.5, g: 9.8, m: 1 })
    const item = q.find((x) => x.id === 'p-double-L')
    expect(item).toBeTruthy()
    expect(item!.options[item!.answerIndex]).toBe('√2 T')
  })
})
