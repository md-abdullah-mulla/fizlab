import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Toolbar } from './Toolbar'
import { engine } from '@/engine/SimulationEngine'

describe('Toolbar', () => {
  it('toggles play/pause', async () => {
    engine.pause()
    engine.reset(false)
    render(<Toolbar />)
    const btn = screen.getByRole('button', { name: /play|চালাও/i })
    await userEvent.click(btn)
    expect(engine.playing).toBe(true)
    const pause = screen.getByRole('button', { name: /pause|থামাও/i })
    await userEvent.click(pause)
    expect(engine.playing).toBe(false)
  })

  it('resets time', async () => {
    engine.stepN(10)
    render(<Toolbar />)
    await userEvent.click(screen.getByRole('button', { name: /reset|রিসেট/i }))
    expect(engine.time).toBeCloseTo(0, 6)
  })
})
