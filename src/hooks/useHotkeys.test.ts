import { describe, expect, it } from 'vitest'
import { engine } from '@/engine/SimulationEngine'
import { handleHotkey } from './useHotkeys'
import { useUIStore } from '@/store/uiStore'

function key(code: string, keyName: string, extra: Partial<KeyboardEvent> = {}) {
  return new KeyboardEvent('keydown', { code, key: keyName, bubbles: true, cancelable: true, ...extra })
}

describe('hotkeys', () => {
  it('does not play while a modal is open', () => {
    engine.pause()
    useUIStore.getState().setModal('quiz')
    handleHotkey(key('Space', ' '))
    expect(engine.playing).toBe(false)
    useUIStore.getState().setModal(null)
    handleHotkey(key('Space', ' '))
    expect(engine.playing).toBe(true)
    engine.pause()
  })

  it('Escape closes the modal', () => {
    useUIStore.getState().setModal('about')
    handleHotkey(key('Escape', 'Escape'))
    expect(useUIStore.getState().modal).toBeNull()
  })
})
