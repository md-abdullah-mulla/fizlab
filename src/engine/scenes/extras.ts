import { emptyBody, type SceneSimulator, type SimBag } from '@/engine/physics/types'
import { finiteOr, rad } from '@/engine/physics/rk4'
import type { BodyState, EnergyState, SceneDocument, SceneKind, VectorSet } from '@/types/scene'

const K_E = 8.99e9
const H_PLANCK = 4.14e-15 // eV·s
const E0_BOHR = 13.6

function E0(): EnergyState {
  return { ke: 0, pe: 0, elastic: 0, dissipated: 0, total: 0 }
}

function vec(origin: [number, number, number], forces: VectorSet['forces'] = [], velocity: [number, number, number] = [0, 0, 0], acceleration: [number, number, number] = [0, 0, 0]): VectorSet {
  return { origin, velocity, acceleration, forces }
}

function graph(bag: SimBag, extra: Record<string, number> = {}): Record<string, number> {
  return {
    x: bag.scalars.x ?? bag.scalars.s ?? bag.scalars.y ?? 0,
    y: bag.scalars.y ?? bag.scalars.theta ?? 0,
    v: bag.scalars.v ?? bag.scalars.vy ?? bag.scalars.I ?? 0,
    a: bag.scalars.a ?? bag.scalars.ay ?? 0,
    ke: extra.ke ?? 0,
    pe: extra.pe ?? 0,
    energy: extra.energy ?? (extra.ke ?? 0) + (extra.pe ?? 0),
  }
}

export const freeFallSim: SceneSimulator = {
  kind: 'freeFall',
  init(p) {
    const h = p.h ?? 12
    return { scalars: { y: h, vy: 0, ay: -(p.g ?? 9.8), x: 0 }, flags: { landed: false } }
  },
  step(bag, p, dt) {
    if (bag.flags.landed) return
    const g = p.g ?? 9.8
    const Cd = p.Cd ?? 0
    let y = bag.scalars.y ?? 0
    let vy = bag.scalars.vy ?? 0
    const ay = -g - Math.sign(vy || -1) * Cd * vy * vy
    vy += ay * dt
    y += vy * dt
    if (y <= 0) {
      y = 0
      vy = 0
      bag.flags.landed = true
    }
    bag.scalars.y = finiteOr(y)
    bag.scalars.vy = finiteOr(vy)
    bag.scalars.ay = finiteOr(ay)
    bag.scalars.v = Math.abs(vy)
    bag.scalars.a = Math.abs(ay)
  },
  bodies(bag, p) {
    return [
      emptyBody({
        id: 'ball',
        type: 'sphere',
        color: '#ffb020',
        position: [0, (bag.scalars.y ?? 0) + 0.2, 0],
        velocity: [0, bag.scalars.vy ?? 0, 0],
        radius: 0.2,
        mass: p.m ?? 1,
      }),
    ]
  },
  derived(bag, p) {
    const h = p.h ?? 12
    const g = p.g ?? 9.8
    return {
      y: bag.scalars.y ?? h,
      v: Math.abs(bag.scalars.vy ?? 0),
      a: bag.scalars.ay ?? -g,
      T: Math.sqrt((2 * h) / g),
      h,
    }
  },
  energy(bag, p) {
    const m = p.m ?? 1
    const g = p.g ?? 9.8
    const y = bag.scalars.y ?? 0
    const vy = bag.scalars.vy ?? 0
    const ke = 0.5 * m * vy * vy
    const pe = m * g * y
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },
  vectors(bag, p) {
    const m = p.m ?? 1
    const g = p.g ?? 9.8
    return [vec([0, (bag.scalars.y ?? 0) + 0.2, 0], [{ name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -m * g, 0] }], [0, bag.scalars.vy ?? 0, 0], [0, bag.scalars.ay ?? -g, 0])]
  },
  graphValues(bag, p) {
    const e = freeFallSim.energy(bag, p)
    return graph(bag, { ke: e.ke, pe: e.pe, energy: e.total })
  },
}

export const atwoodSim: SceneSimulator = {
  kind: 'atwood',
  init(p) {
    const L = p.L ?? 4
    return { scalars: { s: 0, vs: 0, as: 0, L }, flags: {} }
  },
  step(bag, p, dt) {
    const m1 = Math.max(0.05, p.m1 ?? 1)
    const m2 = Math.max(0.05, p.m2 ?? 2)
    const g = p.g ?? 9.8
    const L = p.L ?? 4
    const as = ((m2 - m1) / (m1 + m2)) * g
    let s = bag.scalars.s ?? 0
    let vs = bag.scalars.vs ?? 0
    vs += as * dt
    s += vs * dt
    const lim = L / 2 - 0.3
    if (s > lim) {
      s = lim
      vs = 0
    }
    if (s < -lim) {
      s = -lim
      vs = 0
    }
    bag.scalars.s = finiteOr(s)
    bag.scalars.vs = finiteOr(vs)
    bag.scalars.as = finiteOr(as)
    bag.scalars.a = as
    bag.scalars.v = vs
    bag.scalars.x = s
  },
  bodies(bag, p) {
    const L = p.L ?? 4
    const s = bag.scalars.s ?? 0
    const y1 = L / 2 - s
    const y2 = L / 2 + s
    return [
      emptyBody({ id: 'pulley', type: 'cylinder', color: '#8b95a8', position: [0, L / 2 + 0.25, 0], radius: 0.22, size: [0.44, 0.16, 0.44], mass: 0 }),
      emptyBody({ id: 'm1', type: 'box', color: '#ffb020', position: [-0.35, y1, 0], size: [0.4, 0.4, 0.4], mass: p.m1 ?? 1, velocity: [0, -(bag.scalars.vs ?? 0), 0] }),
      emptyBody({ id: 'm2', type: 'box', color: '#3ee0c5', position: [0.35, y2, 0], size: [0.45, 0.45, 0.45], mass: p.m2 ?? 2, velocity: [0, bag.scalars.vs ?? 0, 0] }),
    ]
  },
  derived(bag, p) {
    const m1 = p.m1 ?? 1
    const m2 = p.m2 ?? 2
    const g = p.g ?? 9.8
    const a = ((m2 - m1) / (m1 + m2)) * g
    const T = (2 * m1 * m2 * g) / (m1 + m2)
    return { a, T, s: bag.scalars.s ?? 0, v: bag.scalars.vs ?? 0 }
  },
  energy(bag, p) {
    const m1 = p.m1 ?? 1
    const m2 = p.m2 ?? 2
    const g = p.g ?? 9.8
    const L = p.L ?? 4
    const s = bag.scalars.s ?? 0
    const vs = bag.scalars.vs ?? 0
    const ke = 0.5 * (m1 + m2) * vs * vs
    const pe = m1 * g * (L / 2 - s) + m2 * g * (L / 2 + s)
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },
  vectors(bag, p) {
    const m1 = p.m1 ?? 1
    const m2 = p.m2 ?? 2
    const g = p.g ?? 9.8
    const L = p.L ?? 4
    const s = bag.scalars.s ?? 0
    return [
      vec([-0.35, L / 2 - s, 0], [{ name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -m1 * g, 0] }]),
      vec([0.35, L / 2 + s, 0], [{ name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -m2 * g, 0] }]),
    ]
  },
  graphValues(bag, p) {
    const e = atwoodSim.energy(bag, p)
    return graph(bag, { ke: e.ke, pe: e.pe, energy: e.total })
  },
}

export const vectorAddSim: SceneSimulator = {
  kind: 'vectorAdd',
  init(p) {
    return { scalars: { phi: 0, a: p.a ?? 4, b: p.b ?? 3, theta: p.theta ?? 60 }, flags: {} }
  },
  step(bag, p, dt) {
    bag.scalars.phi = (bag.scalars.phi ?? 0) + dt * 0.4
    bag.scalars.a = p.a ?? 4
    bag.scalars.b = p.b ?? 3
    bag.scalars.theta = p.theta ?? 60
  },
  bodies() {
    return [emptyBody({ id: 'origin', type: 'anchor', color: '#8b95a8', position: [0, 0.05, 0], radius: 0.08, mass: 0 })]
  },
  derived(_b, p) {
    const a = p.a ?? 4
    const b = p.b ?? 3
    const th = rad(p.theta ?? 60)
    const R = Math.sqrt(a * a + b * b + 2 * a * b * Math.cos(th))
    const ang = (Math.atan2(b * Math.sin(th), a + b * Math.cos(th)) * 180) / Math.PI
    return { R, a, b, theta: p.theta ?? 60, ang }
  },
  energy: () => E0(),
  vectors(_b, p) {
    const a = p.a ?? 4
    const b = p.b ?? 3
    const th = rad(p.theta ?? 60)
    const ax = a
    const ay = 0
    const bx = b * Math.cos(th)
    const by = b * Math.sin(th)
    return [
      vec([0, 0.2, 0], [
        { name: 'A', nameBn: 'A', color: '#5cff8d', vec: [ax, ay, 0] },
        { name: 'B', nameBn: 'B', color: '#6aa8ff', vec: [bx, by, 0] },
        { name: 'R', nameBn: 'R', color: '#ffb020', vec: [ax + bx, ay + by, 0] },
      ]),
    ]
  },
  graphValues(bag, p) {
    const d = vectorAddSim.derived(bag, p)
    return { x: d.R, y: d.ang, v: d.a, a: d.b, ke: 0, pe: 0, energy: d.R } as Record<string, number>
  },
}

export const circularSim: SceneSimulator = {
  kind: 'circular',
  init(p) {
    return { scalars: { phi: 0, r: p.r ?? 2.2, v: p.v ?? 4 }, flags: {} }
  },
  step(bag, p, dt) {
    const r = Math.max(0.3, p.r ?? 2.2)
    const v = p.v ?? 4
    const omega = v / r
    bag.scalars.phi = (bag.scalars.phi ?? 0) + omega * dt
    bag.scalars.r = r
    bag.scalars.v = v
    bag.scalars.a = (v * v) / r
    bag.scalars.omega = omega
    bag.scalars.x = r * Math.cos(bag.scalars.phi)
    bag.scalars.y = r * Math.sin(bag.scalars.phi)
  },
  bodies(bag) {
    const r = bag.scalars.r ?? 2.2
    const phi = bag.scalars.phi ?? 0
    return [
      emptyBody({ id: 'center', type: 'anchor', color: '#8b95a8', position: [0, 0.15, 0], radius: 0.1, mass: 0 }),
      emptyBody({
        id: 'bob',
        type: 'sphere',
        color: '#ff6d3d',
        position: [r * Math.cos(phi), 0.22, r * Math.sin(phi)],
        radius: 0.22,
        mass: 1,
      }),
    ]
  },
  derived(_bag, p) {
    const r = p.r ?? 2.2
    const v = p.v ?? 4
    const ac = (v * v) / r
    const T = (2 * Math.PI * r) / v
    return { r, v, a: ac, T, omega: v / r, F: (p.m ?? 1) * ac }
  },
  energy(_bag, p) {
    const m = p.m ?? 1
    const v = p.v ?? 4
    const ke = 0.5 * m * v * v
    return { ke, pe: 0, elastic: 0, dissipated: 0, total: ke }
  },
  vectors(bag, p) {
    const r = bag.scalars.r ?? 2.2
    const phi = bag.scalars.phi ?? 0
    const v = p.v ?? 4
    const origin: [number, number, number] = [r * Math.cos(phi), 0.22, r * Math.sin(phi)]
    const tang: [number, number, number] = [-Math.sin(phi) * v, 0, Math.cos(phi) * v]
    const acc: [number, number, number] = [-Math.cos(phi) * ((v * v) / r), 0, -Math.sin(phi) * ((v * v) / r)]
    return [vec(origin, [{ name: 'Centripetal', nameBn: 'কেন্দ্রমুখী', color: '#ff4d6d', vec: acc }], tang, acc)]
  },
  graphValues(bag, p) {
    const d = circularSim.derived(bag, p)
    const v = d.v ?? 0
    const a = d.a ?? 0
    return { x: bag.scalars.x ?? 0, y: bag.scalars.y ?? 0, v, a, ke: 0.5 * (p.m ?? 1) * v * v, pe: 0, energy: a }
  },
}

export const orbitSim: SceneSimulator = {
  kind: 'orbit',
  init(p) {
    const r = p.r ?? 4
    const G = 1.2
    const M = p.M ?? 40
    const v = Math.sqrt((G * M) / r)
    return { scalars: { x: r, y: 0, vx: 0, vy: v, G, M }, flags: {} }
  },
  step(bag, p, dt) {
    const G = 1.2
    const M = p.M ?? 40
    let x = bag.scalars.x ?? 4
    let y = bag.scalars.y ?? 0
    let vx = bag.scalars.vx ?? 0
    let vy = bag.scalars.vy ?? 0
    const r2 = x * x + y * y
    const r = Math.sqrt(Math.max(r2, 0.16))
    const a = (G * M) / r2
    const ax = (-a * x) / r
    const ay = (-a * y) / r
    vx += ax * dt
    vy += ay * dt
    x += vx * dt
    y += vy * dt
    bag.scalars.x = finiteOr(x)
    bag.scalars.y = finiteOr(y)
    bag.scalars.vx = finiteOr(vx)
    bag.scalars.vy = finiteOr(vy)
    bag.scalars.v = Math.hypot(vx, vy)
    bag.scalars.a = a
  },
  bodies(bag, p) {
    return [
      emptyBody({ id: 'star', type: 'sphere', color: '#ffb020', position: [0, 0.4, 0], radius: 0.45, mass: p.M ?? 40 }),
      emptyBody({
        id: 'planet',
        type: 'sphere',
        color: '#6aa8ff',
        position: [bag.scalars.x ?? 4, 0.25, bag.scalars.y ?? 0],
        radius: 0.18,
        mass: p.m ?? 1,
      }),
    ]
  },
  derived(bag, p) {
    const G = 1.2
    const M = p.M ?? 40
    const r = Math.hypot(bag.scalars.x ?? 4, bag.scalars.y ?? 0)
    const v = bag.scalars.v ?? 0
    return { r, v, T: (2 * Math.PI * Math.sqrt(r * r * r)) / Math.sqrt(G * M), a: (G * M) / (r * r) }
  },
  energy(bag, p) {
    const G = 1.2
    const M = p.M ?? 40
    const m = p.m ?? 1
    const r = Math.hypot(bag.scalars.x ?? 4, bag.scalars.y ?? 0)
    const v = bag.scalars.v ?? 0
    const ke = 0.5 * m * v * v
    const pe = (-G * M * m) / Math.max(r, 0.2)
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },
  vectors(bag) {
    return [vec([bag.scalars.x ?? 4, 0.25, bag.scalars.y ?? 0], [], [bag.scalars.vx ?? 0, 0, bag.scalars.vy ?? 0])]
  },
  graphValues(bag, p) {
    const e = orbitSim.energy(bag, p)
    return graph(bag, { ke: e.ke, pe: e.pe, energy: e.total })
  },
}

export const waveSim: SceneSimulator = {
  kind: 'wave',
  init() {
    return { scalars: { x: 0, y: 0 }, flags: {} }
  },
  step(bag, p, dt) {
    const t = (bag.scalars.t ?? 0) + dt
    bag.scalars.t = t
    const A = p.A ?? 0.6
    const n = Math.max(1, Math.round(p.n ?? 2))
    const f = p.f ?? 0.6
    const L = p.L ?? 6
    bag.scalars.y = 2 * A * Math.sin((n * Math.PI * 0.5) / 1) * Math.cos(2 * Math.PI * f * t)
    bag.scalars.x = t
    bag.scalars.v = A
    bag.scalars.a = n
    bag.scalars.L = L
  },
  bodies: () => [],
  derived(_b, p) {
    const A = p.A ?? 0.6
    const n = Math.max(1, Math.round(p.n ?? 2))
    const f = p.f ?? 0.6
    const L = p.L ?? 6
    const lambda = (2 * L) / n
    return { A, n, f, L, lambda, v: f * lambda, T: 1 / f }
  },
  energy: () => E0(),
  vectors: () => [],
  graphValues(bag) {
    return graph(bag, { energy: bag.scalars.y ?? 0 })
  },
}

export const coulombSim: SceneSimulator = {
  kind: 'coulomb',
  init(p) {
    const sep = p.r ?? 2.4
    return { scalars: { x1: -sep / 2, x2: sep / 2, F: 0 }, flags: {} }
  },
  step(bag, p) {
    const q1 = (p.q1 ?? 2) * 1e-6
    const q2 = (p.q2 ?? -2) * 1e-6
    const r = Math.max(0.4, p.r ?? 2.4)
    bag.scalars.x1 = -r / 2
    bag.scalars.x2 = r / 2
    bag.scalars.F = (K_E * q1 * q2) / (r * r)
    bag.scalars.x = r
    bag.scalars.v = bag.scalars.F
  },
  bodies(bag, p) {
    const r1 = 0.22 + 0.04 * Math.abs(p.q1 ?? 2)
    const r2 = 0.22 + 0.04 * Math.abs(p.q2 ?? 2)
    return [
      emptyBody({ id: 'q1', type: 'sphere', color: (p.q1 ?? 2) >= 0 ? '#ff4d6d' : '#6aa8ff', position: [bag.scalars.x1 ?? -1.2, 0.4, 0], radius: r1, mass: 1 }),
      emptyBody({ id: 'q2', type: 'sphere', color: (p.q2 ?? -2) >= 0 ? '#ff4d6d' : '#6aa8ff', position: [bag.scalars.x2 ?? 1.2, 0.4, 0], radius: r2, mass: 1 }),
    ]
  },
  derived(_b, p) {
    const q1u = p.q1 ?? 2
    const q2u = p.q2 ?? -2
    const q1 = q1u * 1e-6
    const q2 = q2u * 1e-6
    const r = Math.max(0.4, p.r ?? 2.4)
    const F = (K_E * q1 * q2) / (r * r)
    return { F, r, q1: q1u, q2: q2u, E: (K_E * q1) / (r * r) }
  },
  energy: () => E0(),
  vectors(bag, _p) {
    const F = bag.scalars.F ?? 0
    const sign = F >= 0 ? 1 : -1
    return [
      vec([bag.scalars.x1 ?? -1, 0.4, 0], [{ name: 'F', nameBn: 'F', color: '#ffb020', vec: [-sign * 2.2, 0, 0] }]),
      vec([bag.scalars.x2 ?? 1, 0.4, 0], [{ name: 'F', nameBn: 'F', color: '#ffb020', vec: [sign * 2.2, 0, 0] }]),
    ]
  },
  graphValues(bag, p) {
    const d = coulombSim.derived(bag, p)
    const F = d.F ?? 0
    return { x: d.r ?? 0, y: F, v: d.q1 ?? 0, a: d.q2 ?? 0, ke: 0, pe: 0, energy: F }
  },
}

export const circuitSim: SceneSimulator = {
  kind: 'circuit',
  init(p) {
    return { scalars: { Q: 0, I: (p.V ?? 12) / Math.max(0.1, p.R ?? 8), V: p.V ?? 12 }, flags: {} }
  },
  step(bag, p, dt) {
    const V = p.V ?? 12
    const R = Math.max(0.1, p.R ?? 8)
    const C = Math.max(0.01, p.C ?? 1)
    const tau = R * C
    let Q = bag.scalars.Q ?? 0
    const Qinf = C * V
    Q += ((Qinf - Q) / tau) * dt
    const I = (Qinf - Q) / tau
    bag.scalars.Q = finiteOr(Q)
    bag.scalars.I = finiteOr(I)
    bag.scalars.V = V
    bag.scalars.x = Q
    bag.scalars.y = I
    bag.scalars.v = I
    bag.scalars.a = V / R
  },
  bodies: () => [
    emptyBody({ id: 'bulb', type: 'sphere', color: '#ffb020', position: [1.6, 0.55, 0], radius: 0.28, mass: 0 }),
    emptyBody({ id: 'batt', type: 'box', color: '#3ee0c5', position: [-1.6, 0.35, 0], size: [0.7, 0.35, 0.35], mass: 0 }),
  ],
  derived(bag, p) {
    const V = p.V ?? 12
    const R = Math.max(0.1, p.R ?? 8)
    const C = p.C ?? 1
    return { V, R, C, I: bag.scalars.I ?? V / R, Q: bag.scalars.Q ?? 0, P: V * (bag.scalars.I ?? 0), tau: R * C }
  },
  energy(bag, p) {
    const C = p.C ?? 1
    const Q = bag.scalars.Q ?? 0
    const elastic = (Q * Q) / (2 * C)
    return { ke: 0, pe: 0, elastic, dissipated: 0, total: elastic }
  },
  vectors: () => [],
  graphValues(bag, p) {
    const e = circuitSim.energy(bag, p)
    return { x: bag.scalars.Q ?? 0, y: bag.scalars.I ?? 0, v: bag.scalars.I ?? 0, a: p.V ?? 12, ke: 0, pe: e.elastic, energy: e.total }
  },
}

export const refractionSim: SceneSimulator = {
  kind: 'refraction',
  init(p) {
    return { scalars: { theta1: p.theta ?? 35, theta2: 0 }, flags: { tir: false } }
  },
  step(bag, p) {
    const n1 = p.n1 ?? 1
    const n2 = p.n2 ?? 1.5
    const th1 = rad(p.theta ?? 35)
    const s = (n1 / n2) * Math.sin(th1)
    const tir = Math.abs(s) > 1
    bag.flags.tir = tir
    bag.scalars.theta1 = p.theta ?? 35
    bag.scalars.theta2 = tir ? p.theta ?? 35 : (Math.asin(Math.min(1, Math.max(-1, s))) * 180) / Math.PI
    bag.scalars.x = bag.scalars.theta1
    bag.scalars.y = bag.scalars.theta2
    bag.scalars.v = n1
    bag.scalars.a = n2
  },
  bodies: () => [emptyBody({ id: 'iface', type: 'box', color: '#1c2433', position: [0, 0.02, 0], size: [8, 0.04, 4], mass: 0 })],
  derived(_b, p) {
    const n1 = p.n1 ?? 1
    const n2 = p.n2 ?? 1.5
    const th1 = rad(p.theta ?? 35)
    const s = (n1 / n2) * Math.sin(th1)
    const tir = Math.abs(s) > 1
    const th2 = tir ? p.theta ?? 35 : (Math.asin(Math.min(1, s)) * 180) / Math.PI
    const crit = (Math.asin(Math.min(1, n2 / n1)) * 180) / Math.PI
    return { n1, n2, theta: p.theta ?? 35, theta2: th2, tir: tir ? 1 : 0, crit }
  },
  energy: () => E0(),
  vectors: () => [],
  graphValues(bag) {
    return graph(bag)
  },
}

export const photoelectricSim: SceneSimulator = {
  kind: 'photoelectric',
  init() {
    return { scalars: { KE: 0, n: 0, emit: 0 }, flags: { emitting: false } }
  },
  step(bag, p, dt) {
    const f = (p.f ?? 8) * 1e14
    const W = p.W ?? 2.3
    const KE = H_PLANCK * f - W
    bag.flags.emitting = KE > 0
    bag.scalars.KE = Math.max(0, KE)
    bag.scalars.f = p.f ?? 8
    if (KE > 0) bag.scalars.n = (bag.scalars.n ?? 0) + (p.I ?? 0.5) * dt * 8
    bag.scalars.x = p.f ?? 8
    bag.scalars.y = bag.scalars.KE
    bag.scalars.v = bag.scalars.KE
  },
  bodies(bag) {
    const n = bag.flags.emitting ? Math.min(6, 1 + Math.floor((bag.scalars.n ?? 0) % 6)) : 0
    const out: BodyState[] = [
      emptyBody({ id: 'plate', type: 'box', color: '#3ee0c5', position: [0, 0.15, 0], size: [2.2, 0.12, 1.2], mass: 0 }),
    ]
    for (let i = 0; i < 6; i++) {
      out.push(
        emptyBody({
          id: `e${i}`,
          type: 'sphere',
          color: '#6aa8ff',
          position: i < n ? [(i - 2.5) * 0.4, 0.55 + (i % 3) * 0.28, 0] : [0, -8, 0],
          radius: 0.08,
          mass: 0,
        }),
      )
    }
    return out
  },
  derived(_bag, p) {
    const f = (p.f ?? 8) * 1e14
    const W = p.W ?? 2.3
    const KE = Math.max(0, H_PLANCK * f - W)
    const f0 = W / H_PLANCK / 1e14
    return { KE, W, f: p.f ?? 8, f0, emitting: KE > 0 ? 1 : 0 }
  },
  energy(bag) {
    return { ke: bag.scalars.KE ?? 0, pe: 0, elastic: 0, dissipated: 0, total: bag.scalars.KE ?? 0 }
  },
  vectors: () => [],
  graphValues(bag) {
    return graph(bag, { ke: bag.scalars.KE ?? 0, energy: bag.scalars.KE ?? 0 })
  },
}

export const bohrSim: SceneSimulator = {
  kind: 'bohr',
  init(p) {
    return { scalars: { phi: 0, n: p.n ?? 2 }, flags: {} }
  },
  step(bag, p, dt) {
    const n = Math.max(1, Math.round(p.n ?? 2))
    const r = n * n * 0.35
    const omega = 1.2 / n
    bag.scalars.phi = (bag.scalars.phi ?? 0) + omega * dt
    bag.scalars.n = n
    bag.scalars.r = r
    bag.scalars.E = -E0_BOHR / (n * n)
    bag.scalars.x = r * Math.cos(bag.scalars.phi)
    bag.scalars.y = r * Math.sin(bag.scalars.phi)
    bag.scalars.v = omega * r
  },
  bodies(bag) {
    const r = bag.scalars.r ?? 0.7
    const phi = bag.scalars.phi ?? 0
    return [
      emptyBody({ id: 'nucleus', type: 'sphere', color: '#ff4d6d', position: [0, 0.2, 0], radius: 0.16, mass: 1 }),
      emptyBody({
        id: 'electron',
        type: 'sphere',
        color: '#6aa8ff',
        position: [r * Math.cos(phi), 0.2, r * Math.sin(phi)],
        radius: 0.1,
        mass: 0,
      }),
    ]
  },
  derived(_bag, p) {
    const n = Math.max(1, Math.round(p.n ?? 2))
    return { n, r: n * n * 0.053, E: -E0_BOHR / (n * n), f: E0_BOHR * (1 / (n * n) - 1 / ((n + 1) * (n + 1))) }
  },
  energy(bag, _params) {
    const E = bag.scalars.E ?? -E0_BOHR
    return { ke: Math.abs(E) / 2, pe: E, elastic: 0, dissipated: 0, total: E }
  },
  vectors: () => [],
  graphValues(bag) {
    return { x: bag.scalars.x ?? 0, y: bag.scalars.y ?? 0, v: bag.scalars.v ?? 0, a: bag.scalars.n ?? 1, ke: 0, pe: bag.scalars.E ?? 0, energy: bag.scalars.E ?? 0 }
  },
}

export const buoyancySim: SceneSimulator = {
  kind: 'buoyancy',
  init(_p) {
    return { scalars: { y: 2.2, vy: 0 }, flags: {} }
  },
  step(bag, p, dt) {
    const rho = p.rho ?? 1000
    const rhoB = p.rhoB ?? 600
    const g = p.g ?? 9.8
    let y = bag.scalars.y ?? 2.2
    let vy = bag.scalars.vy ?? 0
    const submerged = Math.min(1, Math.max(0, (0.8 - (y - 0.9)) / 0.8))
    const a = g * (rho * submerged / rhoB - 1)
    vy += a * dt * 0.35
    vy *= 0.985
    y += vy * dt
    if (y < 0.4) {
      y = 0.4
      vy = 0
    }
    if (y > 4) {
      y = 4
      vy = 0
    }
    bag.scalars.y = finiteOr(y)
    bag.scalars.vy = finiteOr(vy)
    bag.scalars.a = a
    bag.scalars.v = vy
    bag.scalars.x = y
  },
  bodies(bag) {
    return [
      emptyBody({
        id: 'block',
        type: 'box',
        color: '#ffb020',
        position: [0, bag.scalars.y ?? 2, 0],
        size: [0.7, 0.5, 0.7],
        mass: 1,
      }),
    ]
  },
  derived(bag, p) {
    const rho = p.rho ?? 1000
    const rhoB = p.rhoB ?? 600
    const floats = rhoB < rho
    return { rho, rhoB, floats: floats ? 1 : 0, y: bag.scalars.y ?? 0, a: bag.scalars.a ?? 0 }
  },
  energy(bag, p) {
    const pe = (p.m ?? 1) * (p.g ?? 9.8) * (bag.scalars.y ?? 0)
    const ke = 0.5 * (p.m ?? 1) * (bag.scalars.vy ?? 0) ** 2
    return { ke, pe, elastic: 0, dissipated: 0, total: ke + pe }
  },
  vectors(bag, p) {
    const g = p.g ?? 9.8
    return [
      vec([0, bag.scalars.y ?? 2, 0], [
        { name: 'Weight', nameBn: 'ওজন', color: '#ff4d6d', vec: [0, -g, 0] },
        { name: 'Buoyancy', nameBn: 'উচ্ছ্বাস', color: '#3ee0c5', vec: [0, g * ((p.rho ?? 1000) / (p.rhoB ?? 600)) * 0.5, 0] },
      ]),
    ]
  },
  graphValues(bag, p) {
    const e = buoyancySim.energy(bag, p)
    return graph(bag, { ke: e.ke, pe: e.pe, energy: e.total })
  },
}

export const EXTRA_SIMULATORS: Record<string, SceneSimulator> = {
  freeFall: freeFallSim,
  atwood: atwoodSim,
  vectorAdd: vectorAddSim,
  circular: circularSim,
  orbit: orbitSim,
  wave: waveSim,
  coulomb: coulombSim,
  circuit: circuitSim,
  refraction: refractionSim,
  photoelectric: photoelectricSim,
  bohr: bohrSim,
  buoyancy: buoyancySim,
}

function doc(
  id: SceneKind,
  name: string,
  nameBn: string,
  topic: string,
  topicBn: string,
  curriculum: string,
  description: string,
  descriptionBn: string,
  rest: Partial<SceneDocument>,
): SceneDocument {
  return {
    version: 1,
    objects: [],
    constraints: [],
    forces: [],
    formulas: [],
    sliders: [],
    camera: { position: [6, 4, 8], target: [0, 1.2, 0] },
    graphSeries: [
      { id: 'x', label: 'x', labelBn: 'x', color: '#3ee0c5', unit: '' },
      { id: 'y', label: 'y', labelBn: 'y', color: '#ffb020', unit: '' },
      { id: 'v', label: 'v', labelBn: 'v', color: '#5cff8d', unit: '' },
      { id: 'energy', label: 'E', labelBn: 'E', color: '#6aa8ff', unit: '' },
    ],
    ...rest,
    meta: { id, name, nameBn, topic, topicBn, curriculum, description, descriptionBn },
  }
}

export const EXTRA_SCENES: Partial<Record<SceneKind, SceneDocument>> = {
  freeFall: doc('freeFall', 'Free Fall', 'মুক্ত পতন', 'Kinematics', 'গতিবিদ্যা', 'HSC-1, Ch-3', 'Drop a ball. y = h − ½gt². Mass does not change the fall — a classic misconception.', 'একটি বল ফেলুন। y = h − ½gt²। ভর পতন বদলায় না।', {
    formulas: [{ id: 'y', raw: 'y = h - 0.5*g*t^2', latex: 'y = h - \\tfrac{1}{2}gt^{2}', bindings: {} }],
    sliders: [
      { var: 'h', min: 2, max: 20, value: 12, step: 0.5, unit: 'm', label: 'Height h', labelBn: 'উচ্চতা h' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
      { var: 'm', min: 0.2, max: 10, value: 1, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
      { var: 'Cd', min: 0, max: 0.4, value: 0, step: 0.01, unit: '', label: 'Air drag', labelBn: 'বায়ু প্রতিরোধ' },
    ],
    camera: { position: [5, 6, 10], target: [0, 4, 0] },
  }),
  atwood: doc('atwood', 'Atwood Machine', 'অ্যাটউড যন্ত্র', "Newton's laws", 'নিউটন', 'HSC-1, Ch-4', 'a = (m₂−m₁)g / (m₁+m₂). Unequal masses make the pulley turn.', 'a = (m₂−m₁)g / (m₁+m₂)। ভর অসমান হলে কপিকল ঘোরে।', {
    formulas: [{ id: 'a', raw: 'a = (m2 - m1)*g / (m1 + m2)', latex: 'a = \\frac{(m_2-m_1)g}{m_1+m_2}', bindings: {} }],
    sliders: [
      { var: 'm1', min: 0.4, max: 8, value: 1.2, step: 0.1, unit: 'kg', label: 'Mass m₁', labelBn: 'ভর m₁' },
      { var: 'm2', min: 0.4, max: 8, value: 2.0, step: 0.1, unit: 'kg', label: 'Mass m₂', labelBn: 'ভর m₂' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
      { var: 'L', min: 2, max: 6, value: 4, step: 0.1, unit: 'm', label: 'Rope L', labelBn: 'দড়ি L' },
    ],
    camera: { position: [5, 3, 7], target: [0, 2, 0] },
  }),
  vectorAdd: doc('vectorAdd', 'Vector Addition', 'ভেক্টর যোগ', 'Vectors', 'ভেক্টর', 'HSC-1, Ch-2', 'R² = a² + b² + 2ab cosθ. Drag the angle and watch the resultant.', 'R² = a² + b² + 2ab cosθ। কোণ ঘোরালে লব্ধি বদলায়।', {
    formulas: [{ id: 'R', raw: 'R = sqrt(a^2 + b^2 + 2*a*b*cos(theta))', latex: 'R = \\sqrt{a^{2}+b^{2}+2ab\\cos\\theta}', bindings: {} }],
    sliders: [
      { var: 'a', min: 0.5, max: 8, value: 4, step: 0.1, unit: '', label: '|A|', labelBn: '|A|' },
      { var: 'b', min: 0.5, max: 8, value: 3, step: 0.1, unit: '', label: '|B|', labelBn: '|B|' },
      { var: 'theta', min: 0, max: 180, value: 60, step: 1, unit: '°', label: 'Angle θ', labelBn: 'কোণ θ' },
    ],
    camera: { position: [2, 6, 10], target: [2, 1, 0] },
  }),
  circular: doc('circular', 'Uniform Circular Motion', 'সমবৃত্তীয় গতি', 'Centripetal force', 'কেন্দ্রমুখী বল', 'HSC-1, Ch-4', 'a = v²/r toward the centre. Faster or tighter → bigger centripetal acceleration.', 'a = v²/r কেন্দ্রের দিকে। বেগ বা কম ব্যাসার্ধে ত্বরণ বাড়ে।', {
    formulas: [{ id: 'ac', raw: 'a = v^2 / r', latex: 'a = v^{2}/r', bindings: {} }],
    sliders: [
      { var: 'r', min: 0.8, max: 4, value: 2.2, step: 0.1, unit: 'm', label: 'Radius r', labelBn: 'ব্যাসার্ধ r' },
      { var: 'v', min: 0.5, max: 10, value: 4, step: 0.1, unit: 'm/s', label: 'Speed v', labelBn: 'বেগ v' },
      { var: 'm', min: 0.2, max: 8, value: 1, step: 0.1, unit: 'kg', label: 'Mass m', labelBn: 'ভর m' },
    ],
    camera: { position: [5, 5, 5], target: [0, 0.2, 0] },
  }),
  orbit: doc('orbit', 'Gravity & Orbit', 'মহাকর্ষ ও কক্ষপথ', 'Gravitation', 'মহাকর্ষ', 'HSC-1, Ch-6', 'A planet around a star. v ≈ √(GM/r) for a circular orbit. Try lowering speed to fall in.', 'নক্ষত্রকে ঘিরে গ্রহ। বৃত্তাকার কক্ষে v ≈ √(GM/r)।', {
    formulas: [{ id: 'v', raw: 'v = sqrt(G*M/r)', latex: 'v = \\sqrt{GM/r}', bindings: {} }],
    sliders: [
      { var: 'M', min: 10, max: 80, value: 40, step: 1, unit: '', label: 'Star mass M', labelBn: 'নক্ষত্র ভর M' },
      { var: 'r', min: 2, max: 7, value: 4, step: 0.1, unit: '', label: 'Start radius', labelBn: 'আদি ব্যাসার্ধ' },
      { var: 'm', min: 0.2, max: 5, value: 1, step: 0.1, unit: '', label: 'Planet m', labelBn: 'গ্রহ m' },
    ],
    camera: { position: [0, 9, 12], target: [0, 0, 0] },
  }),
  wave: doc('wave', 'Standing Wave on a String', 'দড়িতে স্থির তরঙ্গ', 'Waves', 'তরঙ্গ', 'HSC-1, Ch-9', 'Harmonic n: λ = 2L/n. Watch nodes sit still and antinodes breathe.', 'হারমোনিক n: λ = 2L/n। নোড স্থির, অ্যান্টিনোড দোলে।', {
    formulas: [{ id: 'lam', raw: 'lambda = 2*L/n', latex: '\\lambda = 2L/n', bindings: {} }],
    sliders: [
      { var: 'L', min: 3, max: 8, value: 6, step: 0.1, unit: 'm', label: 'Length L', labelBn: 'দৈর্ঘ্য L' },
      { var: 'A', min: 0.15, max: 1.2, value: 0.55, step: 0.05, unit: 'm', label: 'Amplitude', labelBn: 'বিস্তার' },
      { var: 'n', min: 1, max: 6, value: 2, step: 1, unit: '', label: 'Harmonic n', labelBn: 'হারমোনিক n' },
      { var: 'f', min: 0.2, max: 2, value: 0.7, step: 0.05, unit: 'Hz', label: 'Frequency f', labelBn: 'কম্পাঙ্ক f' },
    ],
    camera: { position: [3, 2.5, 8], target: [3, 0.8, 0] },
  }),
  coulomb: doc('coulomb', 'Coulomb Force', 'কুলম্ব বল', 'Electrostatics', 'স্থির তড়িৎ', 'HSC-2, Ch-2', 'F = k q₁q₂ / r². Same signs repel, opposite signs attract.', 'F = k q₁q₂ / r²। সম চিহ্ন বিকর্ষণ, বিপরীত আকর্ষণ।', {
    formulas: [{ id: 'F', raw: 'F = k*q1*q2 / r^2', latex: 'F = k q_1 q_2 / r^{2}', bindings: {} }],
    sliders: [
      { var: 'q1', min: -5, max: 5, value: 2, step: 0.1, unit: 'µC', label: 'q₁', labelBn: 'q₁' },
      { var: 'q2', min: -5, max: 5, value: -2, step: 0.1, unit: 'µC', label: 'q₂', labelBn: 'q₂' },
      { var: 'r', min: 0.8, max: 5, value: 2.4, step: 0.1, unit: 'm', label: 'Separation r', labelBn: 'দূরত্ব r' },
    ],
    camera: { position: [0, 3, 8], target: [0, 0.4, 0] },
  }),
  circuit: doc('circuit', 'DC Circuit + Capacitor', 'DC বর্তনী + ক্যাপাসিটর', 'Current electricity', 'চল তড়িৎ', 'HSC-2, Ch-3', 'Charging: Q = CE(1 − e^{−t/RC}). The bulb fades as the capacitor fills.', 'Q = CE(1 − e^{−t/RC})। ক্যাপাসিটর ভর্তি হলে বাল্ব ম্লান হয়।', {
    formulas: [{ id: 'I', raw: 'I = V/R', latex: 'I = V/R', bindings: {} }],
    sliders: [
      { var: 'V', min: 1, max: 24, value: 12, step: 0.5, unit: 'V', label: 'Voltage V', labelBn: 'ভোল্টেজ V' },
      { var: 'R', min: 1, max: 40, value: 8, step: 0.5, unit: 'Ω', label: 'Resistance R', labelBn: 'রোধ R' },
      { var: 'C', min: 0.2, max: 8, value: 1.5, step: 0.1, unit: 'F', label: 'Capacitance C', labelBn: 'ধারকত্ব C' },
    ],
    camera: { position: [0, 3, 7], target: [0, 0.5, 0] },
  }),
  refraction: doc('refraction', 'Refraction & TIR', 'প্রতিসরণ ও TIR', 'Ray optics', 'জ্যামিতিক আলো', 'HSC-2, Ch-6', "Snell's law: n₁ sinθ₁ = n₂ sinθ₂. Cross the critical angle for total internal reflection.", 'n₁ sinθ₁ = n₂ sinθ₂। ক্রান্তি কোণ পেরোলে পূর্ণ অভ্যন্তরীণ প্রতিফলন।', {
    formulas: [{ id: 'snell', raw: 'n1*sin(theta) = n2*sin(theta2)', latex: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2', bindings: {} }],
    sliders: [
      { var: 'n1', min: 1, max: 2.4, value: 1.5, step: 0.05, unit: '', label: 'n₁ (from)', labelBn: 'n₁' },
      { var: 'n2', min: 1, max: 2.4, value: 1.0, step: 0.05, unit: '', label: 'n₂ (to)', labelBn: 'n₂' },
      { var: 'theta', min: 1, max: 85, value: 40, step: 1, unit: '°', label: 'Incident θ', labelBn: 'আপতন কোণ' },
    ],
    camera: { position: [0, 5, 9], target: [0, 0, 0] },
  }),
  photoelectric: doc('photoelectric', 'Photoelectric Effect', 'আলোক তড়িৎ ক্রিয়া', 'Modern physics', 'আধুনিক পদার্থ', 'HSC-2, Ch-8', 'KE = hf − φ. Below the cutoff frequency, no electrons leave — intensity cannot save you.', 'KE = hf − φ। থ্রেশহোল্ডের নিচে ইলেকট্রন বেরোয় না।', {
    formulas: [{ id: 'ke', raw: 'KE = h*f - W', latex: 'K_{max} = hf - \\phi', bindings: {} }],
    sliders: [
      { var: 'f', min: 3, max: 16, value: 8, step: 0.1, unit: '×10¹⁴ Hz', label: 'Frequency f', labelBn: 'কম্পাঙ্ক f' },
      { var: 'W', min: 1.5, max: 5, value: 2.3, step: 0.1, unit: 'eV', label: 'Work function φ', labelBn: 'কার্যফলন φ' },
      { var: 'I', min: 0.1, max: 1, value: 0.5, step: 0.05, unit: '', label: 'Intensity', labelBn: 'তীব্রতা' },
    ],
    camera: { position: [3, 2.4, 6], target: [0, 0.6, 0] },
  }),
  bohr: doc('bohr', 'Bohr Hydrogen Atom', 'বোরের হাইড্রোজেন পরমাণু', 'Atomic model', 'পরমাণু মডেল', 'HSC-2, Ch-9', 'Eₙ = −13.6 eV / n². Jump n and the orbit radius grows as n².', 'Eₙ = −13.6 eV / n²। n বাড়লে কক্ষপথ n² অনুসারে বাড়ে।', {
    formulas: [{ id: 'E', raw: 'E = -13.6 / n^2', latex: 'E_n = -13.6\\,\\mathrm{eV}/n^{2}', bindings: {} }],
    sliders: [{ var: 'n', min: 1, max: 5, value: 2, step: 1, unit: '', label: 'Level n', labelBn: 'স্তর n' }],
    camera: { position: [4, 5, 6], target: [0, 0.2, 0] },
  }),
  buoyancy: doc('buoyancy', 'Buoyancy', 'উচ্ছ্বাস', 'Fluids', 'তরল', 'HSC-1, Ch-7', 'Floats if density is less than the fluid. Archimedes: F_b = ρ V g.', 'ঘনত্ব কম হলে ভাসে। আর্কিমিডিস: F_b = ρVg।', {
    formulas: [{ id: 'Fb', raw: 'F = rho * V * g', latex: 'F_b = \\rho V g', bindings: {} }],
    sliders: [
      { var: 'rhoB', min: 200, max: 2000, value: 600, step: 20, unit: 'kg/m³', label: 'Block density', labelBn: 'ব্লক ঘনত্ব' },
      { var: 'rho', min: 400, max: 1400, value: 1000, step: 20, unit: 'kg/m³', label: 'Fluid density', labelBn: 'তরল ঘনত্ব' },
      { var: 'g', min: 1.6, max: 20, value: 9.8, step: 0.1, unit: 'm/s²', label: 'Gravity g', labelBn: 'অভিকর্ষ g' },
    ],
    camera: { position: [4, 3, 7], target: [0, 1.2, 0] },
  }),
}

export const EXTRA_ORDER: SceneKind[] = [
  'freeFall',
  'atwood',
  'vectorAdd',
  'circular',
  'orbit',
  'wave',
  'coulomb',
  'circuit',
  'refraction',
  'photoelectric',
  'bohr',
  'buoyancy',
]
