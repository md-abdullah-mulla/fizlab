import { KatexView } from '@/components/KatexView'
import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { fmt } from '@/lib/format'
import { useSimStore } from '@/store/simStore'
import { useUIStore } from '@/store/uiStore'
import { useEffect, useRef } from 'react'

export function RightDock() {
  const t = useT()
  const tab = useUIStore((s) => s.rightTab)
  const setTab = useUIStore((s) => s.setRightTab)
  const width = useUIStore((s) => s.rightWidth)

  return (
    <aside className="dock right" style={{ width }} aria-label="Right dock">
      <div className="dock-tabs">
        {(['readout', 'graph', 'equations', 'inspector'] as const).map((id) => (
          <button key={id} data-on={tab === id} onClick={() => setTab(id)}>
            {id === 'readout'
              ? t('panel.readout')
              : id === 'graph'
                ? t('panel.graph')
                : id === 'equations'
                  ? t('panel.equations')
                  : t('panel.properties')}
          </button>
        ))}
      </div>
      <div className="dock-body">
        {tab === 'readout' && <ValueReadout />}
        {tab === 'graph' && <GraphPanel />}
        {tab === 'equations' && <EquationPanel />}
        {tab === 'inspector' && <Inspector />}
      </div>
    </aside>
  )
}

function ValueReadout() {
  const t = useT()
  const derived = useSimStore((s) => s.derived)
  const energy = useSimStore((s) => s.energy)
  const time = useSimStore((s) => s.time)
  useSimStore((s) => s.rev)
  const skip = new Set(['t', 'landed', 'ux', 'uy', 'emitting', 'floats', 'tir', 'x', 'y', 'v'])
  const units: Record<string, string> = {
    T: 's',
    R: 'm',
    F: 'N',
    I: 'A',
    Q: 'C',
    P: 'W',
    tau: 's',
    KE: 'eV',
    E: 'eV',
    W: 'eV',
    lambda: 'm',
    a: 'm/s²',
    s: 'm',
    omega: 'rad/s',
    ang: '°',
    theta: '°',
    theta2: '°',
    crit: '°',
    r: 'm',
    h: 'm',
    n: '',
    f: '',
    f0: '',
    V: 'V',
    C: 'F',
    n1: '',
    n2: '',
  }
  const cells: { k: string; v: number; unit: string }[] = [
    { k: t('readout.time'), v: time, unit: 's' },
    { k: 'x', v: derived.x ?? 0, unit: 'm' },
    { k: 'y', v: derived.y ?? 0, unit: '' },
    { k: 'v', v: derived.v ?? 0, unit: 'm/s' },
  ]
  for (const [k, v] of Object.entries(derived)) {
    if (skip.has(k) || typeof v !== 'number' || !Number.isFinite(v)) continue
    cells.push({ k, v, unit: units[k] ?? '' })
  }
  cells.push(
    { k: t('readout.ke'), v: energy.ke, unit: 'J' },
    { k: t('readout.pe'), v: energy.pe + energy.elastic, unit: 'J' },
    { k: t('readout.total'), v: energy.total, unit: 'J' },
  )
  const maxE = Math.max(energy.total, energy.ke, energy.pe + energy.elastic, 1e-6)
  return (
    <div>
      <p className="panel-title">{t('panel.readout')}</p>
      <div className="readout-grid">
        {cells.map((c) => (
          <div className="readout-cell" key={c.k}>
            <div className="k">{c.k}</div>
            <div className="v">
              {fmt(c.v)} <small>{c.unit}</small>
            </div>
          </div>
        ))}
      </div>
      <div className="energy-bars">
        <div className="k">{t('readout.ke')}</div>
        <div className="ebar">
          <span style={{ width: `${(energy.ke / maxE) * 100}%`, background: '#6aa8ff' }} />
        </div>
        <div className="k">{t('readout.pe')}</div>
        <div className="ebar">
          <span style={{ width: `${((energy.pe + energy.elastic) / maxE) * 100}%`, background: '#ff4d6d' }} />
        </div>
      </div>
    </div>
  )
}

function GraphPanel() {
  const t = useT()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const locale = useUIStore((s) => s.locale)

  useEffect(() => {
    let raf = 0
    const draw = () => {
      const canvas = canvasRef.current
      if (canvas) paintGraph(canvas)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [])

  const series = engine.scene.graphSeries
  return (
    <div>
      <p className="panel-title">{t('panel.graph')}</p>
      <canvas ref={canvasRef} className="graph-canvas" width={640} height={280} />
      <div className="graph-legend">
        {series.map((s) => (
          <span key={s.id}>
            <i className="sw" style={{ background: s.color }} />
            {locale === 'bn' ? s.labelBn : s.label} ({s.unit})
          </span>
        ))}
      </div>
    </div>
  )
}

function paintGraph(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const w = canvas.width
  const h = canvas.height
  ctx.fillStyle = '#07090f'
  ctx.fillRect(0, 0, w, h)
  const { t, values } = engine.graph.toSeries()
  if (t.length < 2) {
    ctx.fillStyle = '#8b93a7'
    ctx.font = '14px ui-monospace, monospace'
    ctx.fillText('Press Play', 16, h / 2)
    return
  }
  const t0 = t[0] ?? 0
  const t1 = t[t.length - 1] ?? 1
  const dt = Math.max(1e-6, t1 - t0)
  const series = engine.scene.graphSeries
  ctx.strokeStyle = '#2c3244'
  ctx.lineWidth = 1
  for (let i = 1; i <= 4; i++) {
    const y = (h * i) / 5
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(w, y)
    ctx.stroke()
  }
  for (const s of series) {
    const arr = values[s.id]
    if (!arr) continue
    let min = Infinity
    let max = -Infinity
    for (const v of arr) {
      if (v < min) min = v
      if (v > max) max = v
    }
    if (min === max) {
      min -= 1
      max += 1
    }
    ctx.beginPath()
    ctx.strokeStyle = s.color
    ctx.lineWidth = 1.6
    for (let i = 0; i < t.length; i++) {
      const x = ((t[i]! - t0) / dt) * w
      const y = h - ((arr[i]! - min) / (max - min)) * (h - 8) - 4
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

function EquationPanel() {
  const t = useT()
  const locale = useUIStore((s) => s.locale)
  useSimStore((s) => s.rev)
  return (
    <div>
      <p className="panel-title">{t('panel.equations')}</p>
      {engine.scene.formulas.map((f) => (
        <div key={f.id} style={{ marginBottom: 12 }}>
          <KatexView latex={f.latex} />
          {(locale === 'bn' ? f.descriptionBn || f.description : f.description) && (
            <div style={{ color: 'var(--muted)', fontSize: 12 }}>{locale === 'bn' ? f.descriptionBn || f.description : f.description}</div>
          )}
        </div>
      ))}
    </div>
  )
}

function Inspector() {
  const t = useT()
  const selected = useUIStore((s) => s.selectedId)
  useSimStore((s) => s.rev)
  const body = engine.getBodies().find((b) => b.id === selected) ?? engine.getBodies()[0]
  if (!body) return <p className="err">{t('empty.inspector')}</p>
  const rows: [string, string][] = [
    ['id', body.id],
    ['type', body.type],
    ['mass', `${fmt(body.mass)} kg`],
    ['x', fmt(body.position[0])],
    ['y', fmt(body.position[1])],
    ['vx', fmt(body.velocity[0])],
    ['vy', fmt(body.velocity[1])],
  ]
  return (
    <div>
      <p className="panel-title">{t('panel.properties')}</p>
      {rows.map(([k, v]) => (
        <div className="prop-row" key={k}>
          <span>{k}</span>
          <b>{v}</b>
        </div>
      ))}
    </div>
  )
}
