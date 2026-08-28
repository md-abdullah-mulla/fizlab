import type { SceneDocument, SceneKind } from '@/types/scene'
import { PRESET_SCENES } from '@/engine/scenes/catalog'

const STORAGE_KEY = 'fizlab.scenes.v1'
const LAST_KEY = 'fizlab.last.v1'

export function isSceneKind(v: string): v is SceneKind {
  return v in PRESET_SCENES
}

export function parseSceneJson(text: string): SceneDocument {
  const data = JSON.parse(text) as SceneDocument
  if (!data || data.version !== 1 || !data.meta || !Array.isArray(data.sliders)) {
    throw new Error('Invalid FizLab scene JSON')
  }
  if (!isSceneKind(data.meta.id)) throw new Error('Unknown scene kind')
  return data
}

export function saveToLibrary(doc: SceneDocument, name?: string): SceneDocument[] {
  const list = loadLibrary()
  const copy = structuredClone(doc)
  if (name) copy.meta = { ...copy.meta, name }
  copy.meta = { ...copy.meta, name: copy.meta.name || 'Untitled' }
  const stamped = { ...copy, savedAt: Date.now() } as SceneDocument & { savedAt: number }
  list.unshift(stamped)
  const trimmed = list.slice(0, 24)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed))
  return trimmed
}

export function loadLibrary(): SceneDocument[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SceneDocument[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function persistLast(doc: SceneDocument, params: Record<string, number>) {
  try {
    localStorage.setItem(LAST_KEY, JSON.stringify({ doc, params }))
  } catch {
    /* quota */
  }
}

export function loadLast(): { doc: SceneDocument; params: Record<string, number> } | null {
  try {
    const raw = localStorage.getItem(LAST_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { doc: SceneDocument; params: Record<string, number> }
    if (!parsed?.doc?.meta) return null
    return parsed
  } catch {
    return null
  }
}

export function downloadText(filename: string, text: string, mime = 'application/json') {
  const blob = new Blob([text], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function downloadDataUrl(filename: string, dataUrl: string) {
  const a = document.createElement('a')
  a.href = dataUrl
  a.download = filename
  a.click()
}
