import { create } from 'zustand'
import { engine } from '@/engine/SimulationEngine'
import type { EnergyState } from '@/types/scene'

interface SimUI {
  rev: number
  time: number
  playing: boolean
  speed: number
  energy: EnergyState
  derived: Record<string, number>
  fps: number
  bump: () => void
  publishRuntime: (patch: Partial<Pick<SimUI, 'time' | 'playing' | 'speed' | 'energy' | 'derived' | 'fps'>>) => void
}

export const useSimStore = create<SimUI>((set, get) => ({
  rev: 0,
  time: 0,
  playing: false,
  speed: 1,
  energy: { ke: 0, pe: 0, elastic: 0, dissipated: 0, total: 0 },
  derived: {},
  fps: 0,
  bump: () =>
    set({
      rev: get().rev + 1,
      playing: engine.playing,
      speed: engine.speed,
      time: engine.time,
      energy: engine.getEnergy(),
      derived: engine.getDerived(),
    }),
  publishRuntime: (patch) => set(patch),
}))

engine.onChange(() => {
  useSimStore.getState().bump()
})

export { engine }
