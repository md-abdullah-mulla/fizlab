import type { BodyState, EnergyState, SceneKind, VectorSet } from '@/types/scene'

export interface SimBag {
  scalars: Record<string, number>
  flags: Record<string, boolean>
}

export interface SceneSimulator {
  kind: SceneKind
  init(params: Record<string, number>): SimBag
  step(bag: SimBag, params: Record<string, number>, dt: number): void
  bodies(bag: SimBag, params: Record<string, number>): BodyState[]
  derived(bag: SimBag, params: Record<string, number>): Record<string, number>
  energy(bag: SimBag, params: Record<string, number>): EnergyState
  vectors(bag: SimBag, params: Record<string, number>): VectorSet[]
  graphValues(bag: SimBag, params: Record<string, number>): Record<string, number>
}

export function cloneBag(bag: SimBag): SimBag {
  return {
    scalars: { ...bag.scalars },
    flags: { ...bag.flags },
  }
}

export function emptyBody(partial: Partial<BodyState> & Pick<BodyState, 'id' | 'type' | 'color'>): BodyState {
  const p = partial.position ?? [0, 0, 0]
  return {
    id: partial.id,
    type: partial.type,
    color: partial.color,
    position: p,
    prevPosition: partial.prevPosition ?? [...p],
    renderPosition: partial.renderPosition ?? [...p],
    velocity: partial.velocity ?? [0, 0, 0],
    acceleration: partial.acceleration ?? [0, 0, 0],
    rotation: partial.rotation ?? [0, 0, 0],
    radius: partial.radius,
    size: partial.size,
    mass: partial.mass ?? 1,
  }
}
