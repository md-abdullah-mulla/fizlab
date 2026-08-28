import { emptyBody, type SceneSimulator } from '@/engine/physics/types'
import { finiteOr, rad } from '@/engine/physics/rk4'
import type { EnergyState, VectorSet } from '@/types/scene'

const PLANE_LEN = 6

export const inclinedPlaneSim: SceneSimulator = {
  kind: 'inclinedPlane',

  init() {
    return {
      scalars: { s: 0.15, vs: 0, as: 0 },
      flags: { sliding: true, resting: false, finished: false },
    }
  },

  step(bag, params, dt) {
    if (bag.flags.finished) return
    const theta = rad(params.theta ?? 30)
    const mu = Math.max(0, params.mu ?? 0.2)
    const g = params.g ?? 9.8
    let s = bag.scalars.s ?? 0
    let vs = bag.scalars.vs ?? 0

    const gParallel = g * Math.sin(theta)
    const gPerp = g * Math.cos(theta)
    const maxStatic = mu * gPerp

    if (Math.abs(vs) < 1e-4 && gParallel <= maxStatic + 1e-9) {
      vs = 0
      bag.scalars.as = 0
      bag.flags.sliding = false
      bag.flags.resting = true
      bag.scalars.s = s
      bag.scalars.vs = 0
      return
    }

    const frictionDir = vs === 0 ? (gParallel > 0 ? 1 : -1) : Math.sign(vs)
    const as = gParallel - frictionDir * mu * gPerp
    vs += as * dt
    // stop if friction reversed velocity through zero
    if (bag.scalars.vs && Math.sign(vs) !== Math.sign(bag.scalars.vs) && mu * gPerp >= gParallel) {
      vs = 0
    }
    s += vs * dt
    if (s < 0) {
      s = 0
      vs = 0
    }
    if (s >= PLANE_LEN) {
      s = PLANE_LEN
      vs = 0
      bag.flags.finished = true
    }
    bag.flags.sliding = Math.abs(vs) > 1e-4
    bag.flags.resting = !bag.flags.sliding
    bag.scalars.s = finiteOr(s)
    bag.scalars.vs = finiteOr(vs)
    bag.scalars.as = finiteOr(as)
  },

  bodies(bag, params) {
    const theta = rad(params.theta ?? 30)
    const s = bag.scalars.s ?? 0
    const pos = blockPos(theta, s)
    return [
      emptyBody({
        id: 'block',
        type: 'box',
        color: '#6aa8ff',
        position: pos,
        rotation: [0, 0, -theta],
        velocity: downDir(theta).map((c) => c * (bag.scalars.vs ?? 0)) as [number, number, number],
        acceleration: downDir(theta).map((c) => c * (bag.scalars.as ?? 0)) as [number, number, number],
        size: [0.5, 0.32, 0.5],
        mass: params.m ?? 2,
      }),
    ]
  },

  derived(bag, params) {
    const theta = rad(params.theta ?? 30)
    const mu = Math.max(0, params.mu ?? 0.2)
    const g = params.g ?? 9.8
    const m = params.m ?? 2
    const N = m * g * Math.cos(theta)
    const a = g * (Math.sin(theta) - mu * Math.cos(theta))
    const willSlide = mu < Math.tan(theta) - 1e-9
    return {
      s: bag.scalars.s ?? 0,
      v: bag.scalars.vs ?? 0,
      a: bag.scalars.as ?? (willSlide ? a : 0),
      a_theory: willSlide ? a : 0,
      N,
      f: mu * N,
      theta: params.theta ?? 30,
      willSlide: willSlide ? 1 : 0,
    }
  },

  energy(bag, params): EnergyState {
    const theta = rad(params.theta ?? 30)
    const g = params.g ?? 9.8
    const m = params.m ?? 2
    const s = bag.scalars.s ?? 0
    const vs = bag.scalars.vs ?? 0
    const h = (PLANE_LEN - s) * Math.sin(theta)
    const ke = 0.5 * m * vs * vs
    const pe = m * g * h
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },

  vectors(bag, params): VectorSet[] {
    const theta = rad(params.theta ?? 30)
    const mu = Math.max(0, params.mu ?? 0.2)
    const g = params.g ?? 9.8
    const m = params.m ?? 2
    const pos = blockPos(theta, bag.scalars.s ?? 0)
    const Nmag = m * g * Math.cos(theta)
    const fmag = mu * Nmag
    const nDir: [number, number, number] = [-Math.sin(theta), Math.cos(theta), 0]
    const down = downDir(theta)
    const vs = bag.scalars.vs ?? 0
    const fDir: [number, number, number] = vs >= 0 ? [-down[0], -down[1], -down[2]] : down
    return [
      {
        origin: pos,
        velocity: down.map((c) => c * vs) as [number, number, number],
        acceleration: down.map((c) => c * (bag.scalars.as ?? 0)) as [number, number, number],
        forces: [
          { name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -m * g, 0] },
          { name: 'Normal', nameBn: 'নর্মাল', color: '#3ee0c5', vec: [nDir[0] * Nmag, nDir[1] * Nmag, 0] },
          {
            name: 'Friction',
            nameBn: 'ঘর্ষণ',
            color: '#ffb020',
            vec: [fDir[0] * fmag, fDir[1] * fmag, 0],
          },
        ],
      },
    ]
  },

  graphValues(bag, params) {
    const e = inclinedPlaneSim.energy(bag, params)
    return {
      x: bag.scalars.s ?? 0,
      y: bag.scalars.s ?? 0,
      v: bag.scalars.vs ?? 0,
      a: bag.scalars.as ?? 0,
      ke: e.ke,
      pe: e.pe,
      energy: e.total,
    }
  },
}

function downDir(theta: number): [number, number, number] {
  return [Math.cos(theta), -Math.sin(theta), 0]
}

function blockPos(theta: number, s: number): [number, number, number] {
  // Top of plane at (0, L sinθ, 0), going down along +x
  const top: [number, number, number] = [0, PLANE_LEN * Math.sin(theta), 0]
  const d = downDir(theta)
  const n: [number, number, number] = [-Math.sin(theta), Math.cos(theta), 0]
  return [top[0] + d[0] * s + n[0] * 0.2, top[1] + d[1] * s + n[1] * 0.2, 0]
}

export const INCLINE_LEN = PLANE_LEN
export { blockPos, downDir }
