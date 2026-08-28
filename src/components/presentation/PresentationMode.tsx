import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { useSimStore } from '@/store/simStore'
import { useUIStore } from '@/store/uiStore'
import { IconPause, IconPlay, IconReset } from '@/components/icons'
import { useEffect, useRef, useState } from 'react'

export function PresentationOverlay() {
  const present = useUIStore((s) => s.presentation)
  const annotate = useUIStore((s) => s.annotate)
  const laserOn = useUIStore((s) => s.laser)
  const playing = useSimStore((s) => s.playing)
  const t = useT()
  const [pos, setPos] = useState({ x: -40, y: -40 })
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const resize = () => {
      const parent = canvas.parentElement
      if (!parent) return
      canvas.width = parent.clientWidth
      canvas.height = parent.clientHeight
    }
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [present, annotate])

  if (!present && !annotate) return null

  return (
    <>
      {present && <div className="present-hint">{t('present.hint')}</div>}
      {present && (
        <div className="present-bar">
          <button className="icon-btn play" data-on={playing} onClick={() => engine.toggle()}>
            {playing ? <IconPause /> : <IconPlay />}
            {playing ? t('toolbar.pause') : t('toolbar.play')}
          </button>
          <button className="icon-btn" onClick={() => engine.reset()}>
            <IconReset />
          </button>
          <button
            className="chip"
            data-on={useUIStore.getState().laser}
            onClick={() => useUIStore.getState().setLaser(!useUIStore.getState().laser)}
          >
            {t('present.laser')}
          </button>
          <button
            className="chip"
            data-on={annotate}
            onClick={() => useUIStore.getState().setAnnotate(!annotate)}
          >
            {t('present.draw')}
          </button>
          <button
            className="chip"
            onClick={() => {
              const c = canvasRef.current
              if (!c) return
              c.getContext('2d')?.clearRect(0, 0, c.width, c.height)
            }}
          >
            {t('present.clear')}
          </button>
          <button className="chip" onClick={() => useUIStore.getState().setPresentation(false)}>
            {t('present.exit')}
          </button>
        </div>
      )}
      {laserOn && present && <div className="laser" style={{ left: pos.x, top: pos.y }} />}
      <canvas
        ref={canvasRef}
        className={`draw-layer${annotate ? ' active' : ''}`}
        onMouseMove={(e) => {
          const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect()
          setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
          if (!drawing.current || !annotate) return
          const ctx = canvasRef.current?.getContext('2d')
          if (!ctx) return
          ctx.strokeStyle = '#ffb020'
          ctx.lineWidth = 3
          ctx.lineCap = 'round'
          ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
          ctx.stroke()
        }}
        onMouseDown={(e) => {
          if (!annotate) return
          drawing.current = true
          const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect()
          const ctx = canvasRef.current?.getContext('2d')
          ctx?.beginPath()
          ctx?.moveTo(e.clientX - rect.left, e.clientY - rect.top)
        }}
        onMouseUp={() => {
          drawing.current = false
        }}
      />
    </>
  )
}
