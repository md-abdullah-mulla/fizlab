import { useEffect } from 'react'
import { engine } from '@/engine/SimulationEngine'
import { persistLast, downloadText } from '@/engine/serialize'
import { useUIStore } from '@/store/uiStore'

function typingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export function handleHotkey(e: KeyboardEvent): boolean {
  const ui = useUIStore.getState()
  if (typingTarget(e.target)) {
    if (e.key === 'Escape') (e.target as HTMLElement).blur()
    return false
  }

  if (ui.modal && e.key !== 'Escape') return false

  const ctrl = e.ctrlKey || e.metaKey

  if (e.code === 'Space') {
    e.preventDefault()
    engine.toggle()
    return true
  }
  if (e.key === 's' || e.key === 'S') {
    if (ctrl) {
      e.preventDefault()
      persistLast(engine.toJSON(), engine.params)
      downloadText(`fizlab-${engine.scene.meta.id}.json`, JSON.stringify(engine.toJSON(), null, 2))
      ui.toast(ui.locale === 'bn' ? 'সিন সেভ হয়েছে' : 'Scene saved')
      return true
    }
    engine.stepOnce()
    return true
  }
  if ((e.key === 'r' || e.key === 'R') && !ctrl) {
    engine.reset()
    return true
  }
  if (e.key === 'v' || e.key === 'V') {
    ui.toggleVectors()
    return true
  }
  if ((e.key === 'g' || e.key === 'G') && !ctrl) {
    ui.toggleGraph()
    return true
  }
  if ((e.key === 'f' || e.key === 'F') && !ctrl) {
    e.preventDefault()
    ui.requestFit()
    return true
  }
  if (e.key === '1') {
    engine.setSpeed(0.5)
    return true
  }
  if (e.key === '2') {
    engine.setSpeed(1)
    return true
  }
  if (e.key === '3') {
    engine.setSpeed(2)
    return true
  }
  if (e.key === 'p' || e.key === 'P') {
    ui.togglePresentation()
    return true
  }
  if (e.key === '?' || (e.shiftKey && e.key === '/')) {
    ui.setModal('shortcuts')
    return true
  }
  if (e.key === 'Escape') {
    if (ui.presentation) ui.setPresentation(false)
    else if (ui.modal) ui.setModal(null)
    else if (ui.menu) ui.setMenu(null)
    else if (ui.annotate) ui.setAnnotate(false)
    return true
  }
  if (ctrl && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    if (e.shiftKey) engine.doRedo()
    else engine.doUndo()
    return true
  }
  if (ctrl && e.key.toLowerCase() === 'e') {
    e.preventDefault()
    ui.setModal('export')
    return true
  }
  return false
}

export function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      handleHotkey(e)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
