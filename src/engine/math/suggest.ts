import type { SceneKind } from '@/types/scene'

export function suggestScene(variables: string[], raw: string): SceneKind | null {
  const v = new Set(variables)
  const s = raw.toLowerCase().replace(/\s+/g, '')

  const scores: Record<SceneKind, number> = {
    projectile: 0,
    pendulum: 0,
    springMass: 0,
    inclinedPlane: 0,
    collision: 0,
  }

  if (s.includes('sqrt(l/g)') || s.includes('sqrt((l)/(') || (v.has('T') && v.has('L') && v.has('g'))) {
    scores.pendulum += 6
  }
  if (s.includes('sin(theta)') && v.has('L')) scores.pendulum += 2
  if (s.includes('damped') || s.includes('দোলক')) scores.pendulum += 1

  if (s.includes('sqrt(m/k)') || (v.has('T') && v.has('m') && v.has('k')) || s.includes('-k') || v.has('k')) {
    scores.springMass += 5
  }
  if (v.has('A') && v.has('k')) scores.springMass += 2

  if (v.has('u') && (v.has('theta') || s.includes('sin(2') || s.includes('sin2'))) scores.projectile += 5
  if ((v.has('R') || v.has('h')) && v.has('u') && v.has('g')) scores.projectile += 4
  if (s.includes('sin(2*theta)') || s.includes('sin(2theta)')) scores.projectile += 4
  if (s.includes('u+at') || s.includes('u+a*t') || s.includes('ut+')) scores.projectile += 3
  if (v.has('h') && v.has('u') && v.has('theta')) scores.projectile += 3

  if (v.has('mu') || s.includes('friction') || s.includes('নত')) scores.inclinedPlane += 5
  if (s.includes('sin(theta)-mu') || s.includes('sincos')) scores.inclinedPlane += 4
  if (v.has('N') && v.has('theta') && v.has('m')) scores.inclinedPlane += 2

  if (v.has('m1') || v.has('m2') || v.has('e') || v.has('v1') || v.has('v2')) scores.collision += 5
  if (s.includes('momentum') || s.includes('ভরবেগ') || s.includes('m1*') || s.includes('m1v')) {
    scores.collision += 3
  }

  let best: SceneKind | null = null
  let bestScore = 0
  for (const [kind, score] of Object.entries(scores) as [SceneKind, number][]) {
    if (score > bestScore) {
      best = kind
      bestScore = score
    }
  }
  return bestScore >= 3 ? best : null
}
