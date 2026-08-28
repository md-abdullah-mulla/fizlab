import { SimulationEngine } from '@/engine/SimulationEngine'
import type { SceneKind } from '@/types/scene'

export const twinEngine = new SimulationEngine('projectile')

export function syncTwin(kind: SceneKind, params: Record<string, number>, moonG = 1.62) {
  twinEngine.loadKind(kind, false)
  for (const [k, v] of Object.entries(params)) twinEngine.setParam(k, v, false)
  if (Object.prototype.hasOwnProperty.call(twinEngine.params, 'g')) twinEngine.setParam('g', moonG, false)
  twinEngine.reset(false)
}
