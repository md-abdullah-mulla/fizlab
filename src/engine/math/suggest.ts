import type { SceneKind } from '@/types/scene'
import { SCENE_ORDER } from '@/engine/scenes/catalog'

export function suggestScene(variables: string[], raw: string): SceneKind | null {
  const v = new Set(variables)
  const s = raw.toLowerCase().replace(/\s+/g, '')
  const scores: Partial<Record<SceneKind, number>> = {}
  const add = (k: SceneKind, n: number) => {
    scores[k] = (scores[k] ?? 0) + n
  }

  if (s.includes('sqrt(l/g)') || s.includes('sqrt((l)/(') || (v.has('T') && v.has('L') && v.has('g'))) add('pendulum', 6)
  if (s.includes('sin(theta)') && v.has('L')) add('pendulum', 2)
  if (s.includes('sqrt(m/k)') || (v.has('T') && v.has('m') && v.has('k')) || v.has('k')) add('springMass', 5)
  if (v.has('u') && (v.has('theta') || s.includes('sin(2'))) add('projectile', 5)
  if ((v.has('R') || v.has('h')) && v.has('u') && v.has('g')) add('projectile', 4)
  if (s.includes('sin(2*theta)')) add('projectile', 4)
  if (v.has('mu')) add('inclinedPlane', 5)
  if (v.has('m1') && v.has('m2') && (v.has('e') || v.has('v1'))) add('collision', 5)
  if (v.has('m1') && v.has('m2') && s.includes('g')) add('atwood', 6)
  if (s.includes('v^2/r') || (v.has('v') && v.has('r') && s.includes('v^2'))) add('circular', 6)
  if (s.includes('q1') || s.includes('coulomb') || (v.has('q1') && v.has('q2'))) add('coulomb', 6)
  if (s.includes('v/r') && v.has('V') && v.has('R')) add('circuit', 5)
  if (s.includes('i=v/r') || (v.has('V') && v.has('R') && v.has('I'))) add('circuit', 5)
  if (s.includes('sin') && v.has('n1')) add('refraction', 6)
  if (s.includes('hf') || (v.has('W') && v.has('f'))) add('photoelectric', 6)
  if (s.includes('13.6') || (v.has('n') && s.includes('e'))) add('bohr', 4)
  if (s.includes('0.5*g*t') || (v.has('h') && v.has('g') && !v.has('u'))) add('freeFall', 5)
  if (s.includes('sqrt(g*m/r)') || s.includes('gm/r')) add('orbit', 6)
  if (s.includes('2*l/n') || s.includes('lambda')) add('wave', 5)
  if (s.includes('rho') || s.includes('buoy')) add('buoyancy', 5)
  if (s.includes('cos(theta)') && v.has('a') && v.has('b')) add('vectorAdd', 6)

  let best: SceneKind | null = null
  let bestScore = 0
  for (const kind of SCENE_ORDER) {
    const score = scores[kind] ?? 0
    if (score > bestScore) {
      best = kind
      bestScore = score
    }
  }
  return bestScore >= 3 ? best : null
}
