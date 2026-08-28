import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { fmtTime } from '@/lib/format'
import { useSimStore } from '@/store/simStore'
import { useEffect, useRef } from 'react'

export function Timeline() {
  const t = useT()
  const time = useSimStore((s) => s.time)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    let raf = 0
    const loop = () => {
      const canvas = canvasRef.current
      if (canvas) paint(canvas)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const maxT = Math.max(8, engine.timeline.at(-1)?.t ?? time, time)
  const pct = Math.min(100, (time / maxT) * 100)

  return (
    <div className="timeline">
      <div className="tl-meta">
        <strong>{fmtTime(time)}</strong>
        <span>{t('panel.timeline')}</span>
      </div>
      <div
        className="tl-track"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect()
          const a = (e.clientX - rect.left) / rect.width
          engine.restoreTime(a * maxT)
        }}
      >
        <canvas ref={canvasRef} className="tl-wave" width={900} height={54} />
        <div className="tl-playhead" style={{ left: `${pct}%` }} />
      </div>
      <div className="tl-meta">
        <strong>{fmtTime(maxT)}</strong>
        <span>Δt 1/60 s</span>
      </div>
    </div>
  )
}

function paint(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  const { t, values } = engine.graph.toSeries()
  const y = values.energy ?? values.v ?? values.x
  if (!y || y.length < 2) return
  let min = Infinity
  let max = -Infinity
  for (const v of y) {
    if (v < min) min = v
    if (v > max) max = v
  }
  if (min === max) {
    min -= 1
    max += 1
  }
  const t0 = t[0] ?? 0
  const t1 = t[t.length - 1] ?? 1
  ctx.beginPath()
  ctx.strokeStyle = '#3ee0c5'
  ctx.lineWidth = 1.4
  for (let i = 0; i < y.length; i++) {
    const x = ((t[i]! - t0) / Math.max(1e-6, t1 - t0)) * w
    const py = h - ((y[i]! - min) / (max - min)) * (h - 8) - 4
    if (i === 0) ctx.moveTo(x, py)
    else ctx.lineTo(x, py)
  }
  ctx.stroke()
}
