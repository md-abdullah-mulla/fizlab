import { emptyBody, type SceneSimulator } from '@/engine/physics/types'
import { finiteOr, rk4 } from '@/engine/physics/rk4'
import type { EnergyState, VectorSet } from '@/types/scene'

const WALL_X = 0
const REST = 2.2
const MASS_Y = 0.45

export const springMassSim: SceneSimulator = {
  kind: 'springMass',

  init(params) {
    const A = params.A ?? 0.8
    return {
      scalars: { x: A, vx: 0, ax: 0 },
      flags: {},
    }
  },

  step(bag, params, dt) {
    const k = Math.max(0.1, params.k ?? 40)
    const m = Math.max(0.05, params.m ?? 1)
    const c = Math.max(0, params.c ?? 0)
    let x = bag.scalars.x ?? 0
    let vx = bag.scalars.vx ?? 0
    const acc = (disp: number, vel: number) => -(k / m) * disp - (c / m) * vel
    const next = rk4(x, vx, dt, acc)
    x = next.y
    vx = next.v
    bag.scalars.x = finiteOr(x)
    bag.scalars.vx = finiteOr(vx)
    bag.scalars.ax = finiteOr(acc(x, vx))
  },

  bodies(bag, params) {
    const x = bag.scalars.x ?? 0
    const px = WALL_X + REST + x
    return [
      emptyBody({
        id: 'wall',
        type: 'box',
        color: '#2a3348',
        position: [WALL_X - 0.15, 0.7, 0],
        size: [0.3, 1.4, 1.2],
        mass: 0,
      }),
      emptyBody({
        id: 'mass',
        type: 'box',
        color: '#3ee0c5',
        position: [px, MASS_Y, 0],
        velocity: [bag.scalars.vx ?? 0, 0, 0],
        acceleration: [bag.scalars.ax ?? 0, 0, 0],
        size: [0.55, 0.55, 0.55],
        mass: params.m ?? 1,
      }),
    ]
  },

  derived(bag, params) {
    const k = Math.max(0.1, params.k ?? 40)
    const m = Math.max(0.05, params.m ?? 1)
    const x = bag.scalars.x ?? 0
    const T = 2 * Math.PI * Math.sqrt(m / k)
    const omega = Math.sqrt(k / m)
    return {
      x,
      v: bag.scalars.vx ?? 0,
      a: bag.scalars.ax ?? 0,
      T,
      omega,
      F: -k * x,
    }
  },

  energy(bag, params): EnergyState {
    const k = Math.max(0.1, params.k ?? 40)
    const m = Math.max(0.05, params.m ?? 1)
    const x = bag.scalars.x ?? 0
    const vx = bag.scalars.vx ?? 0
    const ke = 0.5 * m * vx * vx
    const elastic = 0.5 * k * x * x
    return { ke, pe: 0, elastic, dissipated: 0, total: ke + elastic }
  },

  vectors(bag, params): VectorSet[] {
    const k = Math.max(0.1, params.k ?? 40)
    const x = bag.scalars.x ?? 0
    const px = WALL_X + REST + x
    return [
      {
        origin: [px, MASS_Y, 0],
        velocity: [bag.scalars.vx ?? 0, 0, 0],
        acceleration: [bag.scalars.ax ?? 0, 0, 0],
        forces: [
          {
            name: 'Spring force',
            nameBn: 'স্প্রিং বল',
            color: '#ff4d6d',
            vec: [-k * x, 0, 0],
          },
        ],
      },
    ]
  },

  graphValues(bag, params) {
    const e = springMassSim.energy(bag, params)
    return {
      x: bag.scalars.x ?? 0,
      y: bag.scalars.x ?? 0,
      v: bag.scalars.vx ?? 0,
      a: bag.scalars.ax ?? 0,
      ke: e.ke,
      pe: e.elastic,
      energy: e.total,
    }
  },
}

export const SPRING_REST = REST
export const SPRING_WALL_X = WALL_X
