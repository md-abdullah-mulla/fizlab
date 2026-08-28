import { emptyBody, type SceneSimulator } from '@/engine/physics/types'
import { finiteOr, rad, rk4 } from '@/engine/physics/rk4'
import type { EnergyState, VectorSet } from '@/types/scene'

export function getPivotY(L: number): number {
  return Math.max(0.4, L) + 0.7
}

export const pendulumSim: SceneSimulator = {
  kind: 'pendulum',

  init(params) {
    const theta0 = rad(params.theta ?? 25)
    return {
      scalars: {
        theta: theta0,
        omega: 0,
        alpha: 0,
        L: params.L ?? 2.5,
      },
      flags: {},
    }
  },

  step(bag, params, dt) {
    const L = Math.max(0.2, params.L ?? 2.5)
    const g = params.g ?? 9.8
    const m = Math.max(0.05, params.m ?? 1)
    const c = Math.max(0, params.c ?? 0)
    let theta = bag.scalars.theta ?? 0
    let omega = bag.scalars.omega ?? 0

    const acc = (th: number, om: number) => -(g / L) * Math.sin(th) - (c / m) * om
    const next = rk4(theta, omega, dt, acc)
    theta = next.y
    omega = next.v
    const alpha = acc(theta, omega)

    bag.scalars.theta = finiteOr(theta)
    bag.scalars.omega = finiteOr(omega)
    bag.scalars.alpha = finiteOr(alpha)
    bag.scalars.L = L
  },

  bodies(bag, params) {
    const L = Math.max(0.2, params.L ?? bag.scalars.L ?? 2.5)
    const pivotY = getPivotY(L)
    const theta = bag.scalars.theta ?? 0
    const x = L * Math.sin(theta)
    const y = pivotY - L * Math.cos(theta)
    const omega = bag.scalars.omega ?? 0
    const alpha = bag.scalars.alpha ?? 0
    const vt = L * omega
    const at = L * alpha
    return [
      emptyBody({
        id: 'pivot',
        type: 'anchor',
        color: '#8b95a8',
        position: [0, pivotY, 0],
        radius: 0.08,
        mass: 0,
      }),
      emptyBody({
        id: 'bob',
        type: 'sphere',
        color: '#ff6d3d',
        position: [x, y, 0],
        velocity: [vt * Math.cos(theta), vt * Math.sin(theta), 0],
        acceleration: [
          at * Math.cos(theta) - L * omega * omega * Math.sin(theta),
          at * Math.sin(theta) + L * omega * omega * Math.cos(theta),
          0,
        ],
        radius: 0.22,
        mass: params.m ?? 1,
      }),
    ]
  },

  derived(bag, params) {
    const L = Math.max(0.2, params.L ?? 2.5)
    const g = params.g ?? 9.8
    const theta = bag.scalars.theta ?? 0
    const omega = bag.scalars.omega ?? 0
    const T = 2 * Math.PI * Math.sqrt(L / g)
    const Tlarge = T * (1 + (1 / 16) * theta * theta)
    return {
      theta,
      thetaDeg: (theta * 180) / Math.PI,
      omega,
      alpha: bag.scalars.alpha ?? 0,
      L,
      T,
      T_large: Tlarge,
      v: Math.abs(L * omega),
      x: L * Math.sin(theta),
      y: getPivotY(L) - L * Math.cos(theta),
    }
  },

  energy(bag, params): EnergyState {
    const L = Math.max(0.2, params.L ?? 2.5)
    const g = params.g ?? 9.8
    const m = Math.max(0.05, params.m ?? 1)
    const theta = bag.scalars.theta ?? 0
    const omega = bag.scalars.omega ?? 0
    const v = L * omega
    const ke = 0.5 * m * v * v
    const pe = m * g * L * (1 - Math.cos(theta))
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },

  vectors(bag, params): VectorSet[] {
    const L = Math.max(0.2, params.L ?? 2.5)
    const g = params.g ?? 9.8
    const m = Math.max(0.05, params.m ?? 1)
    const theta = bag.scalars.theta ?? 0
    const omega = bag.scalars.omega ?? 0
    const x = L * Math.sin(theta)
    const y = getPivotY(L) - L * Math.cos(theta)
    const vt = L * omega
    const bob: [number, number, number] = [x, y, 0]
    const weight: [number, number, number] = [0, -m * g, 0]
    // Tension ≈ mg cosθ + m L ω² along rope toward pivot
    const Tmag = m * g * Math.cos(theta) + m * L * omega * omega
    const tension: [number, number, number] = [-Tmag * Math.sin(theta), Tmag * Math.cos(theta), 0]
    return [
      {
        origin: bob,
        velocity: [vt * Math.cos(theta), vt * Math.sin(theta), 0],
        acceleration: [-(g / L) * Math.sin(theta) * L * Math.cos(theta), -(g) * Math.sin(theta) * Math.sin(theta), 0],
        forces: [
          { name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: weight },
          { name: 'Tension', nameBn: 'টান', color: '#6aa8ff', vec: tension },
        ],
      },
    ]
  },

  graphValues(bag, params) {
    const e = pendulumSim.energy(bag, params)
    const L = Math.max(0.2, params.L ?? 2.5)
    return {
      x: L * Math.sin(bag.scalars.theta ?? 0),
      y: (bag.scalars.theta ?? 0) * (180 / Math.PI),
      v: L * (bag.scalars.omega ?? 0),
      a: L * (bag.scalars.alpha ?? 0),
      ke: e.ke,
      pe: e.pe,
      energy: e.total,
    }
  },
}

export const PENDULUM_PIVOT_Y = getPivotY(2.5)
