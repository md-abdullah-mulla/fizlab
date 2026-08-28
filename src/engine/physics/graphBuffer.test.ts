import { describe, expect, it } from 'vitest'
import { GraphBuffer } from './graphBuffer'

describe('GraphBuffer', () => {
  it('wraps without growing past capacity', () => {
    const b = new GraphBuffer(['x'], 8)
    for (let i = 0; i < 20; i++) b.push(i, { x: i })
    expect(b.n).toBe(8)
    const { t } = b.toSeries()
    expect(t[0]).toBe(12)
    expect(t[t.length - 1]).toBe(19)
  })

  it('csv has header and rows', () => {
    const b = new GraphBuffer(['x', 'v'], 10)
    b.push(0, { x: 1, v: 2 })
    const csv = b.toCsv()
    expect(csv.split('\n')[0]).toBe('t,x,v')
    expect(csv.split('\n').length).toBe(2)
  })
})
