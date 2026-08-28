/** Classic RK4 for a 2nd-order ODE  y'' = acc(y, v). */
export function rk4(
  y: number,
  v: number,
  dt: number,
  acc: (y: number, v: number) => number,
): { y: number; v: number } {
  const k1y = v
  const k1v = acc(y, v)

  const k2y = v + 0.5 * dt * k1v
  const k2v = acc(y + 0.5 * dt * k1y, v + 0.5 * dt * k1v)

  const k3y = v + 0.5 * dt * k2v
  const k3v = acc(y + 0.5 * dt * k2y, v + 0.5 * dt * k2v)

  const k4y = v + dt * k3v
  const k4v = acc(y + dt * k3y, v + dt * k3v)

  return {
    y: y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y),
    v: v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v),
  }
}

export function hypot3(x: number, y: number, z: number): number {
  return Math.hypot(x, y, z)
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n))
}

export function deg(rad: number): number {
  return (rad * 180) / Math.PI
}

export function rad(degVal: number): number {
  return (degVal * Math.PI) / 180
}

export function nearly(a: number, b: number, eps = 1e-6): boolean {
  return Math.abs(a - b) <= eps
}

export function finiteOr(n: number, fallback = 0): number {
  return Number.isFinite(n) ? n : fallback
}
