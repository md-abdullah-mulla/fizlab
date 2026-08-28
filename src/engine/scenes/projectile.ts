import { emptyBody, type SceneSimulator } from '@/engine/physics/types'
import { finiteOr, hypot3, rad } from '@/engine/physics/rk4'
import type { EnergyState, VectorSet } from '@/types/scene'

function launch(params: Record<string, number>) {
  const u = params.u ?? 20
  const theta = rad(params.theta ?? 45)
  return {
    ux: u * Math.cos(theta),
    uy: u * Math.sin(theta),
    g: params.g ?? 9.8,
    m: Math.max(0.05, params.m ?? 1),
    Cd: Math.max(0, params.Cd ?? 0),
  }
}

export const projectileSim: SceneSimulator = {
  kind: 'projectile',

  init(params) {
    const { ux, uy } = launch(params)
    return {
      scalars: {
        x: 0,
        y: 0,
        z: 0,
        vx: ux,
        vy: uy,
        vz: 0,
        ax: 0,
        ay: -(params.g ?? 9.8),
        az: 0,
        range: 0,
        maxH: 0,
        tof: 0,
        tFlight: 0,
      },
      flags: { landed: false },
    }
  },

  step(bag, params, dt) {
    if (bag.flags.landed) return
    const { g, m, Cd } = launch(params)
    let { x, y, vx, vy, vz, maxH } = bag.scalars
    x = x ?? 0
    y = y ?? 0
    vx = vx ?? 0
    vy = vy ?? 0
    vz = vz ?? 0
    maxH = maxH ?? 0

    let ax: number
    let ay: number
    let az: number

    if (Cd <= 1e-9) {
      // Constant-g kinematics are exact with these updates.
      ax = 0
      ay = -g
      az = 0
      vx += ax * dt
      vy += ay * dt
      vz += az * dt
      x += (vx - 0.5 * ax * dt) * dt
      y += (vy - 0.5 * ay * dt) * dt
    } else {
      const speed = hypot3(vx, vy, vz)
      const k = (Cd * 0.35) / m
      ax = -k * speed * vx
      ay = -g - k * speed * vy
      az = -k * speed * vz
      vx += ax * dt
      vy += ay * dt
      vz += az * dt
      x += vx * dt
      y += vy * dt
    }

    if (y > maxH) maxH = y

    if (y <= 0 && (bag.scalars.tFlight ?? 0) > 1e-6) {
      // Linear interpolate the landing instant inside this step.
      const yPrev = bag.scalars.y ?? 0
      const frac = yPrev <= 0 ? 0 : yPrev / (yPrev - y)
      const f = Math.min(1, Math.max(0, frac))
      x = (bag.scalars.x ?? 0) + (x - (bag.scalars.x ?? 0)) * f
      y = 0
      vx = 0
      vy = 0
      vz = 0
      ax = 0
      ay = 0
      az = 0
      bag.flags.landed = true
      bag.scalars.range = x
      bag.scalars.tof = (bag.scalars.tFlight ?? 0) + dt * f
    }

    bag.scalars.x = finiteOr(x)
    bag.scalars.y = finiteOr(Math.max(0, y))
    bag.scalars.z = 0
    bag.scalars.vx = finiteOr(vx)
    bag.scalars.vy = finiteOr(vy)
    bag.scalars.vz = finiteOr(vz)
    bag.scalars.ax = finiteOr(ax!)
    bag.scalars.ay = finiteOr(ay!)
    bag.scalars.az = finiteOr(az!)
    bag.scalars.maxH = finiteOr(maxH)
    bag.scalars.tFlight = (bag.scalars.tFlight ?? 0) + dt
    if (!bag.flags.landed) bag.scalars.range = finiteOr(x)
  },

  bodies(bag) {
    const x = bag.scalars.x ?? 0
    const y = bag.scalars.y ?? 0
    return [
      emptyBody({
        id: 'ball',
        type: 'sphere',
        color: '#ffb020',
        position: [x, y + 0.18, 0],
        velocity: [bag.scalars.vx ?? 0, bag.scalars.vy ?? 0, 0],
        acceleration: [bag.scalars.ax ?? 0, bag.scalars.ay ?? 0, 0],
        radius: 0.18,
        mass: 1,
      }),
    ]
  },

  derived(bag, params) {
    const { ux, uy, g } = launch(params)
    const u = params.u ?? 20
    const theta = rad(params.theta ?? 45)
    const rangeTh = g === 0 ? 0 : (u * u * Math.sin(2 * theta)) / g
    const heightTh = g === 0 ? 0 : (u * u * Math.sin(theta) ** 2) / (2 * g)
    const tofTh = g === 0 ? 0 : (2 * u * Math.sin(theta)) / g
    const speed = hypot3(bag.scalars.vx ?? 0, bag.scalars.vy ?? 0, 0)
    return {
      x: bag.scalars.x ?? 0,
      y: bag.scalars.y ?? 0,
      v: speed,
      vx: bag.scalars.vx ?? 0,
      vy: bag.scalars.vy ?? 0,
      ax: bag.scalars.ax ?? 0,
      ay: bag.scalars.ay ?? 0,
      R: bag.flags.landed ? (bag.scalars.range ?? rangeTh) : rangeTh,
      h: bag.scalars.maxH ?? 0,
      h_theory: heightTh,
      R_theory: rangeTh,
      T: bag.flags.landed ? (bag.scalars.tof ?? tofTh) : tofTh,
      T_theory: tofTh,
      ux,
      uy,
      landed: bag.flags.landed ? 1 : 0,
    }
  },

  energy(bag, params): EnergyState {
    const m = Math.max(0.05, params.m ?? 1)
    const g = params.g ?? 9.8
    const vx = bag.scalars.vx ?? 0
    const vy = bag.scalars.vy ?? 0
    const y = bag.scalars.y ?? 0
    const ke = 0.5 * m * (vx * vx + vy * vy)
    const pe = m * g * y
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },

  vectors(bag, params): VectorSet[] {
    const origin: [number, number, number] = [bag.scalars.x ?? 0, (bag.scalars.y ?? 0) + 0.18, 0]
    const m = Math.max(0.05, params.m ?? 1)
    const g = params.g ?? 9.8
    const vx = bag.scalars.vx ?? 0
    const vy = bag.scalars.vy ?? 0
    const ax = bag.scalars.ax ?? 0
    const ay = bag.scalars.ay ?? 0
    const speed = hypot3(vx, vy, 0)
    const Cd = params.Cd ?? 0
    const forces = [
      { name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -m * g, 0] as [number, number, number] },
    ]
    if (Cd > 0 && speed > 1e-4) {
      const k = (Cd * 0.35) / m
      forces.push({
        name: 'Drag',
        nameBn: 'বায়ু প্রতিরোধ',
        color: '#c084fc',
        vec: [-m * k * speed * vx, -m * k * speed * vy, 0],
      })
    }
    return [
      {
        origin,
        velocity: [vx, vy, 0],
        acceleration: [ax, ay, 0],
        forces,
      },
    ]
  },

  graphValues(bag, params) {
    const e = projectileSim.energy(bag, params)
    const v = hypot3(bag.scalars.vx ?? 0, bag.scalars.vy ?? 0, 0)
    const a = hypot3(bag.scalars.ax ?? 0, bag.scalars.ay ?? 0, 0)
    return {
      x: bag.scalars.x ?? 0,
      y: bag.scalars.y ?? 0,
      v,
      a,
      ke: e.ke,
      pe: e.pe,
      energy: e.total,
    }
  },
}

export function projectileTheory(u: number, thetaDeg: number, g: number) {
  const theta = rad(thetaDeg)
  return {
    range: g === 0 ? 0 : (u * u * Math.sin(2 * theta)) / g,
    height: g === 0 ? 0 : (u * u * Math.sin(theta) ** 2) / (2 * g),
    time: g === 0 ? 0 : (2 * u * Math.sin(theta)) / g,
  }
}
