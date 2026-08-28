import { emptyBody, type SceneSimulator } from '@/engine/physics/types'
import { finiteOr } from '@/engine/physics/rk4'
import type { EnergyState, VectorSet } from '@/types/scene'

function radius(mass: number) {
  return 0.28 + 0.08 * Math.cbrt(Math.max(0.2, mass))
}

export function collide1D(m1: number, m2: number, u1: number, u2: number, e: number) {
  const M = m1 + m2
  const v1 = (m1 * u1 + m2 * u2 - m2 * e * (u1 - u2)) / M
  const v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / M
  return { v1, v2 }
}

export const collisionSim: SceneSimulator = {
  kind: 'collision',

  init(params) {
    const m1 = params.m1 ?? 2
    const m2 = params.m2 ?? 2
    const r1 = radius(m1)
    const r2 = radius(m2)
    return {
      scalars: {
        x1: -2.4,
        x2: 2.4,
        v1: params.v1 ?? 8,
        v2: params.v2 ?? -4,
        a1: 0,
        a2: 0,
        r1,
        r2,
        hits: 0,
        p: (params.m1 ?? 2) * (params.v1 ?? 8) + (params.m2 ?? 2) * (params.v2 ?? -4),
      },
      flags: { collided: false },
    }
  },

  step(bag, params, dt) {
    const m1 = Math.max(0.05, params.m1 ?? 2)
    const m2 = Math.max(0.05, params.m2 ?? 2)
    const e = Math.min(1, Math.max(0, params.e ?? 1))
    const r1 = radius(m1)
    const r2 = radius(m2)
    let x1 = bag.scalars.x1 ?? -2.4
    let x2 = bag.scalars.x2 ?? 2.4
    let v1 = bag.scalars.v1 ?? 8
    let v2 = bag.scalars.v2 ?? -4

    const x1n = x1 + v1 * dt
    const x2n = x2 + v2 * dt
    const minDist = r1 + r2

    if (x2n - x1n < minDist && v1 - v2 > 0) {
      const gap = x2 - x1 - minDist
      const rel = v1 - v2
      const toi = rel > 1e-9 ? Math.max(0, Math.min(dt, gap / rel)) : 0
      x1 = x1 + v1 * toi
      x2 = x2 + v2 * toi
      const hit = collide1D(m1, m2, v1, v2, e)
      v1 = hit.v1
      v2 = hit.v2
      const leftover = dt - toi
      x1 += v1 * leftover
      x2 += v2 * leftover
      if (x2 - x1 < minDist) {
        const overlap = minDist - (x2 - x1)
        x1 -= overlap / 2
        x2 += overlap / 2
      }
      bag.flags.collided = true
      bag.scalars.hits = (bag.scalars.hits ?? 0) + 1
    } else {
      x1 = x1n
      x2 = x2n
    }

    bag.scalars.x1 = finiteOr(x1)
    bag.scalars.x2 = finiteOr(x2)
    bag.scalars.v1 = finiteOr(v1)
    bag.scalars.v2 = finiteOr(v2)
    bag.scalars.r1 = r1
    bag.scalars.r2 = r2
    bag.scalars.p = m1 * v1 + m2 * v2
  },

  bodies(bag, params) {
    const y = 0.45
    return [
      emptyBody({
        id: 'ball1',
        type: 'sphere',
        color: '#ffb020',
        position: [bag.scalars.x1 ?? -2.4, y, 0],
        velocity: [bag.scalars.v1 ?? 0, 0, 0],
        radius: bag.scalars.r1 ?? 0.4,
        mass: params.m1 ?? 2,
      }),
      emptyBody({
        id: 'ball2',
        type: 'sphere',
        color: '#3ee0c5',
        position: [bag.scalars.x2 ?? 2.4, y, 0],
        velocity: [bag.scalars.v2 ?? 0, 0, 0],
        radius: bag.scalars.r2 ?? 0.4,
        mass: params.m2 ?? 2,
      }),
    ]
  },

  derived(bag, params) {
    const m1 = params.m1 ?? 2
    const m2 = params.m2 ?? 2
    const v1 = bag.scalars.v1 ?? 0
    const v2 = bag.scalars.v2 ?? 0
    const p = m1 * v1 + m2 * v2
    const ke = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2
    return {
      x1: bag.scalars.x1 ?? 0,
      x2: bag.scalars.x2 ?? 0,
      v1,
      v2,
      p,
      KE: ke,
      e: params.e ?? 1,
      hits: bag.scalars.hits ?? 0,
    }
  },

  energy(bag, params): EnergyState {
    const m1 = params.m1 ?? 2
    const m2 = params.m2 ?? 2
    const v1 = bag.scalars.v1 ?? 0
    const v2 = bag.scalars.v2 ?? 0
    const ke = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2
    return { ke, pe: 0, elastic: 0, dissipated: 0, total: ke }
  },

  vectors(bag): VectorSet[] {
    const y = 0.45
    return [
      {
        origin: [bag.scalars.x1 ?? 0, y, 0],
        velocity: [bag.scalars.v1 ?? 0, 0, 0],
        acceleration: [0, 0, 0],
        forces: [],
      },
      {
        origin: [bag.scalars.x2 ?? 0, y, 0],
        velocity: [bag.scalars.v2 ?? 0, 0, 0],
        acceleration: [0, 0, 0],
        forces: [],
      },
    ]
  },

  graphValues(bag, params) {
    const e = collisionSim.energy(bag, params)
    const m1 = params.m1 ?? 2
    const m2 = params.m2 ?? 2
    return {
      x: bag.scalars.x1 ?? 0,
      y: bag.scalars.x2 ?? 0,
      v: bag.scalars.v1 ?? 0,
      a: bag.scalars.v2 ?? 0,
      ke: e.ke,
      pe: m1 * (bag.scalars.v1 ?? 0) + m2 * (bag.scalars.v2 ?? 0),
      energy: e.ke,
    }
  },
}
