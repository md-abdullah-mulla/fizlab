import { useEffect } from 'react'
import { engine } from '@/engine/SimulationEngine'
import { useUIStore } from '@/store/uiStore'
import { persistLast } from '@/engine/serialize'

function typingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable
}

export function useHotkeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const ui = useUIStore.getState()
      if (typingTarget(e.target)) {
        if (e.key === 'Escape') (e.target as HTMLElement).blur()
        return
      }
      const ctrl = e.ctrlKey || e.metaKey
      if (e.code === 'Space') {
        e.preventDefault()
        engine.toggle()
        return
      }
      if (e.key === 's' || e.key === 'S') {
        if (ctrl) {
          e.preventDefault()
          persistLast(engine.toJSON(), engine.params)
          ui.toast(ui.locale === 'bn' ? 'সিন সেভ হয়েছে' : 'Scene saved')
          return
        }
        engine.stepOnce()
        return
      }
      if (e.key === 'r' || e.key === 'R') {
        if (!ctrl) engine.reset()
        return
      }
      if (e.key === 'v' || e.key === 'V') {
        ui.toggleVectors()
        return
      }
      if (e.key === 'g' || e.key === 'G') {
        if (!ctrl) ui.toggleGraph()
        return
      }
      if (e.key === 'f' || e.key === 'F') {
        ui.requestFit()
        return
      }
      if (e.key === '1') engine.setSpeed(0.5)
      if (e.key === '2') engine.setSpeed(1)
      if (e.key === '3') engine.setSpeed(2)
      if (e.key === 'p' || e.key === 'P') {
        ui.togglePresentation()
        return
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        ui.setModal('shortcuts')
        return
      }
      if (e.key === 'Escape') {
        if (ui.presentation) ui.setPresentation(false)
        else if (ui.modal) ui.setModal(null)
        else if (ui.menu) ui.setMenu(null)
        return
      }
      if (ctrl && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        if (e.shiftKey) engine.doRedo()
        else engine.doUndo()
        return
      }
      if (ctrl && e.key.toLowerCase() === 'e') {
        e.preventDefault()
        ui.setModal('export')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
