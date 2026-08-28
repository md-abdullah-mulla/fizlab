import { describe, expect, it } from 'vitest'
import { useUIStore } from './uiStore'

describe('uiStore', () => {
  it('G-toggle hides graph by switching back to readout', () => {
    useUIStore.setState({ graphOn: false, rightTab: 'readout' })
    useUIStore.getState().toggleGraph()
    expect(useUIStore.getState().graphOn).toBe(true)
    expect(useUIStore.getState().rightTab).toBe('graph')
    useUIStore.getState().toggleGraph()
    expect(useUIStore.getState().graphOn).toBe(false)
    expect(useUIStore.getState().rightTab).toBe('readout')
  })

  it('mobile sheet can open labs then close', () => {
    useUIStore.setState({ mobilePanel: 'none' })
    useUIStore.getState().setMobilePanel('labs')
    expect(useUIStore.getState().mobilePanel).toBe('labs')
    useUIStore.getState().setMobilePanel('none')
    expect(useUIStore.getState().mobilePanel).toBe('none')
  })
})
