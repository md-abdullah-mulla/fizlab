import { GRAPH_CAPACITY } from '@/types/scene'

export class GraphBuffer {
  readonly cap: number
  n = 0
  start = 0
  readonly t: Float64Array
  readonly channels: Record<string, Float64Array>
  readonly keys: string[]

  constructor(keys: string[], cap = GRAPH_CAPACITY) {
    this.cap = cap
    this.keys = keys
    this.t = new Float64Array(cap)
    this.channels = {}
    for (const k of keys) this.channels[k] = new Float64Array(cap)
  }

  clear() {
    this.n = 0
    this.start = 0
  }

  push(time: number, values: Record<string, number>) {
    const i = (this.start + this.n) % this.cap
    if (this.n === this.cap) {
      this.start = (this.start + 1) % this.cap
    } else {
      this.n++
    }
    this.t[i] = time
    for (const k of this.keys) {
      const ch = this.channels[k]
      if (ch) ch[i] = values[k] ?? 0
    }
  }

  toSeries(): { t: number[]; values: Record<string, number[]> } {
    const t: number[] = new Array<number>(this.n)
    const values: Record<string, number[]> = {}
    for (const k of this.keys) values[k] = new Array<number>(this.n)
    for (let i = 0; i < this.n; i++) {
      const idx = (this.start + i) % this.cap
      t[i] = this.t[idx] ?? 0
      for (const k of this.keys) {
        const arr = values[k]
        const ch = this.channels[k]
        if (arr && ch) arr[i] = ch[idx] ?? 0
      }
    }
    return { t, values }
  }

  last(): { t: number; values: Record<string, number> } | null {
    if (this.n === 0) return null
    const idx = (this.start + this.n - 1) % this.cap
    const values: Record<string, number> = {}
    for (const k of this.keys) values[k] = this.channels[k]?.[idx] ?? 0
    return { t: this.t[idx] ?? 0, values }
  }

  toCsv(): string {
    const { t, values } = this.toSeries()
    const headers = ['t', ...this.keys]
    const lines = [headers.join(',')]
    for (let i = 0; i < t.length; i++) {
      const row = [t[i] ?? 0, ...this.keys.map((k) => values[k]?.[i] ?? 0)]
      lines.push(row.map((n) => (Number.isFinite(n) ? n.toFixed(6) : '')).join(','))
    }
    return lines.join('\n')
  }
}
