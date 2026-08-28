import { engine } from '@/engine/SimulationEngine'
import { isSceneKind } from '@/engine/serialize'

export interface SharePayload {
  id: string
  params: Record<string, number>
  explore?: boolean
}

export function encodeShare(explore = false): string {
  const payload: SharePayload = { id: engine.scene.meta.id, params: engine.params, explore: explore || undefined }
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
}

export function decodeShare(raw: string): SharePayload | null {
  try {
    const json = decodeURIComponent(escape(atob(raw)))
    const data = JSON.parse(json) as SharePayload
    if (!data?.id || !data.params || !isSceneKind(data.id)) return null
    return data
  } catch {
    return null
  }
}

export function shareUrl(explore = false): string {
  const hash = encodeShare(explore)
  const url = new URL(window.location.href)
  url.hash = `fiz=${hash}`
  if (explore) url.searchParams.set('explore', '1')
  else url.searchParams.delete('explore')
  return url.toString()
}

export function readShareFromLocation(): SharePayload | null {
  if (typeof window === 'undefined') return null
  const params = new URLSearchParams(window.location.search)
  const hash = window.location.hash.startsWith('#fiz=') ? window.location.hash.slice(5) : ''
  const payload = hash ? decodeShare(hash) : null
  if (payload && params.get('explore') === '1') payload.explore = true
  return payload
}
