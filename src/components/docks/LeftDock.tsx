import { KatexView } from '@/components/KatexView'
import { engine } from '@/engine/SimulationEngine'
import { FORMULA_LIBRARY, PRESET_SCENES, SCENE_ORDER } from '@/engine/scenes/catalog'
import { CHAPTERS, HINTS } from '@/engine/curriculum'
import { useT } from '@/hooks/useT'
import { fmt, sliderDigits } from '@/lib/format'
import { useSimStore } from '@/store/simStore'
import { isCompactUi, useUIStore } from '@/store/uiStore'
import { useState, type ReactNode } from 'react'

export function LeftDock() {
  const t = useT()
  const tab = useUIStore((s) => s.leftTab)
  const setTab = useUIStore((s) => s.setLeftTab)
  const locale = useUIStore((s) => s.locale)
  const width = useUIStore((s) => s.leftWidth)
  const explore = useUIStore((s) => s.exploreMode)
  useSimStore((s) => s.rev)

  return (
    <aside className="dock" style={{ width }} aria-label="Left dock">
      <div className="dock-tabs">
        {(explore ? (['scenes', 'sliders'] as const) : (['scenes', 'formula', 'sliders'] as const)).map((id) => (
          <button key={id} data-on={tab === id} onClick={() => setTab(id)}>
            {id === 'scenes' ? t('panel.scenes') : id === 'formula' ? t('panel.formula') : t('panel.sliders')}
          </button>
        ))}
      </div>
      <div className="dock-body">
        {tab === 'scenes' && <SceneLibrary locale={locale} />}
        {tab === 'formula' && <FormulaEditor />}
        {tab === 'sliders' && <SliderPanel locale={locale} />}
      </div>
    </aside>
  )
}

function SceneLibrary({ locale }: { locale: 'en' | 'bn' }) {
  const t = useT()
  const current = engine.scene.meta.id
  const chapterId = useUIStore((s) => s.chapterId)
  const setChapterId = useUIStore((s) => s.setChapterId)
  const q = useUIStore((s) => s.sceneQuery)
  const setQ = useUIStore((s) => s.setSceneQuery)
  const hint = HINTS[current]
  const ids = SCENE_ORDER.filter((id) => {
    const doc = PRESET_SCENES[id]
    if (chapterId !== 'all') {
      const ch = CHAPTERS.find((c) => c.id === chapterId)
      if (ch && !ch.scenes.includes(id)) return false
    }
    if (!q.trim()) return true
    const hay = `${doc.meta.name} ${doc.meta.nameBn} ${doc.meta.topic} ${doc.meta.curriculum}`.toLowerCase()
    return hay.includes(q.toLowerCase())
  })
  return (
    <div>
      <p className="panel-title">{t('panel.scenes')}</p>
      <input className="text-input" style={{ minHeight: 34, marginBottom: 8 }} placeholder={t('formula.search')} value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chip-row">
        <button className="chip" data-on={chapterId === 'all'} onClick={() => setChapterId('all')}>
          {locale === 'bn' ? 'সব' : 'All'}
        </button>
        {CHAPTERS.map((c) => (
          <button key={c.id} className="chip" data-on={chapterId === c.id} onClick={() => setChapterId(c.id)}>
            {locale === 'bn' ? c.titleBn : c.title}
          </button>
        ))}
      </div>
      {hint && <div className="hint-card">{locale === 'bn' ? hint.bn : hint.en}</div>}
      {ids.map((id) => (
        <SceneCard key={id} id={id} active={current === id} locale={locale} />
      ))}
      {ids.length === 0 && <p className="err">{locale === 'bn' ? 'কোনো সিন মেলেনি' : 'No scenes match'}</p>}
    </div>
  )
}

function SceneCard({
  id,
  active,
  locale,
}: {
  id: (typeof SCENE_ORDER)[number]
  active: boolean
  locale: 'en' | 'bn'
}) {
  const doc = PRESET_SCENES[id]
  return (
    <button
      className="scene-card"
      data-on={active}
      onClick={() => {
        engine.loadKind(id)
        if (isCompactUi()) useUIStore.getState().setMobilePanel('none')
      }}
    >
      <div className="scene-thumb">
        <Thumb kind={id} />
      </div>
      <div>
        <h3>{locale === 'bn' ? doc.meta.nameBn : doc.meta.name}</h3>
        <p>{locale === 'bn' ? doc.meta.descriptionBn : doc.meta.description}</p>
        <span className="tag">{doc.meta.curriculum}</span>
      </div>
    </button>
  )
}

function Thumb({ kind }: { kind: string }) {
  const icons: Record<string, ReactNode> = {
    pendulum: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <line x1="20" y1="6" x2="12" y2="30" stroke="#8b95a8" />
        <circle cx="12" cy="30" r="5" fill="#ff6d3d" />
      </svg>
    ),
    springMass: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M4 20 h6 l2-6 4 12 4-12 4 12 2-6 h6" stroke="#3ee0c5" fill="none" />
        <rect x="28" y="14" width="8" height="12" fill="#3ee0c5" />
      </svg>
    ),
    inclinedPlane: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M6 32 L34 32 L34 10 Z" fill="#2a3348" stroke="#6aa8ff" />
        <rect x="18" y="16" width="8" height="6" fill="#6aa8ff" transform="rotate(-32 22 19)" />
      </svg>
    ),
    collision: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="13" cy="22" r="7" fill="#ffb020" />
        <circle cx="28" cy="22" r="6" fill="#3ee0c5" />
      </svg>
    ),
    freeFall: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="10" r="5" fill="#ffb020" />
        <path d="M20 16 v14" stroke="#ffb020" strokeDasharray="2 2" />
        <path d="M16 28 l4 6 4-6" fill="#ffb020" />
      </svg>
    ),
    atwood: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="10" r="6" fill="none" stroke="#8b95a8" />
        <path d="M14 10 v18 M26 10 v12" stroke="#c5ccd8" />
        <rect x="10" y="28" width="8" height="8" fill="#ffb020" />
        <rect x="22" y="22" width="8" height="8" fill="#3ee0c5" />
      </svg>
    ),
    vectorAdd: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M6 32 h22" stroke="#5cff8d" markerEnd="url(#a)" />
        <path d="M6 32 l12-18" stroke="#6aa8ff" />
        <path d="M6 32 l22-10" stroke="#ffb020" />
      </svg>
    ),
    circular: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="12" fill="none" stroke="#2a4a44" />
        <circle cx="32" cy="20" r="4" fill="#ff6d3d" />
      </svg>
    ),
    orbit: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="7" fill="#ffb020" />
        <circle cx="20" cy="20" r="14" fill="none" stroke="#6aa8ff" strokeDasharray="3 2" />
        <circle cx="34" cy="20" r="3" fill="#6aa8ff" />
      </svg>
    ),
    wave: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M4 20 C10 8 14 32 20 20 S30 8 36 20" stroke="#3ee0c5" fill="none" />
      </svg>
    ),
    coulomb: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="12" cy="20" r="7" fill="#ff4d6d" />
        <circle cx="28" cy="20" r="7" fill="#6aa8ff" />
        <text x="9" y="24" fontSize="10" fill="#fff">
          +
        </text>
        <text x="25" y="24" fontSize="10" fill="#fff">
          −
        </text>
      </svg>
    ),
    circuit: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="6" y="16" width="10" height="8" fill="#3ee0c5" />
        <circle cx="30" cy="20" r="6" fill="#ffb020" />
        <path d="M16 20 h8" stroke="#c5ccd8" />
      </svg>
    ),
    refraction: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="4" y="20" width="32" height="16" fill="#16324f" />
        <path d="M10 6 L20 20 L28 34" stroke="#ffb020" fill="none" />
      </svg>
    ),
    photoelectric: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="8" y="26" width="24" height="6" fill="#3ee0c5" />
        <path d="M8 8 L20 26" stroke="#ffb020" />
        <circle cx="24" cy="16" r="3" fill="#6aa8ff" />
      </svg>
    ),
    bohr: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="4" fill="#ff4d6d" />
        <circle cx="20" cy="20" r="10" fill="none" stroke="#6aa8ff" />
        <circle cx="30" cy="20" r="2.5" fill="#6aa8ff" />
      </svg>
    ),
    buoyancy: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <rect x="4" y="18" width="32" height="16" fill="#1d4e89" opacity="0.7" />
        <rect x="14" y="12" width="12" height="10" fill="#ffb020" />
      </svg>
    ),
    projectile: (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <path d="M6 30 C14 30 16 10 28 12" stroke="#3ee0c5" fill="none" />
        <circle cx="8" cy="30" r="4" fill="#ffb020" />
      </svg>
    ),
  }
  return (
    icons[kind] ?? (
      <svg width="40" height="40" viewBox="0 0 40 40">
        <circle cx="20" cy="20" r="8" fill="#ffb020" />
      </svg>
    )
  )
}

function FormulaEditor() {
  const t = useT()
  const mode = useUIStore((s) => s.formulaMode)
  const setMode = useUIStore((s) => s.setFormulaMode)
  const draft = useUIStore((s) => s.formulaDraft)
  const setDraft = useUIStore((s) => s.setFormulaDraft)
  const [q, setQ] = useState('')
  useSimStore((s) => s.rev)
  const parsed = engine.formula
  const locale = useUIStore((s) => s.locale)

  const apply = () => {
    const res = engine.setFormula(draft)
    if (res.ok) useUIStore.getState().toast(t('formula.ok'))
  }

  const filtered = FORMULA_LIBRARY.filter((f) => {
    const hay = `${f.raw} ${f.topic} ${f.topicBn}`.toLowerCase()
    return hay.includes(q.toLowerCase())
  })

  return (
    <div>
      <p className="panel-title">{t('panel.formula')}</p>
      <div className="formula-modes">
        {(['text', 'latex', 'preset'] as const).map((m) => (
          <button key={m} data-on={mode === m} onClick={() => setMode(m)}>
            {t(`formula.mode.${m}`)}
          </button>
        ))}
      </div>
      {mode !== 'preset' && (
        <>
          <textarea
            className="formula-input"
            value={draft}
            placeholder={mode === 'latex' ? t('formula.placeholderLatex') : t('formula.placeholder')}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                apply()
              }
            }}
          />
          <KatexView latex={parsed?.latex || draft} />
          <button className="btn primary" onClick={apply}>
            {t('formula.apply')}
          </button>
          {parsed && !parsed.ok && <div className="err">{parsed.error}</div>}
          {parsed?.ok && parsed.suggestedScene && parsed.suggestedScene !== engine.scene.meta.id && (
            <div className="banner">
              {t('formula.suggest')}: {t(`scene.${parsed.suggestedScene}`)}
              <div>
                <button className="btn" onClick={() => engine.loadKind(parsed.suggestedScene!)}>
                  {t('formula.loadSuggest')}
                </button>
              </div>
            </div>
          )}
          {parsed?.ok && parsed.unknown.length > 0 && (
            <div className="banner">{t('formula.unknown')}: {parsed.unknown.join(', ')}</div>
          )}
          {parsed?.ok && engine.formulaValue != null && (
            <div className="readout-cell" style={{ marginTop: 8 }}>
              <div className="k">{parsed.lhs ?? 'value'}</div>
              <div className="v">{fmt(engine.formulaValue)}</div>
            </div>
          )}
        </>
      )}
      {mode === 'preset' && (
        <>
          <input className="text-input" style={{ minHeight: 36, marginBottom: 8 }} placeholder={t('formula.search')} value={q} onChange={(e) => setQ(e.target.value)} />
          {filtered.map((f) => (
            <button
              key={f.id}
              className="preset-item"
              onClick={() => {
                setDraft(f.raw)
                setMode('text')
                if (f.scene !== engine.scene.meta.id) engine.loadKind(f.scene)
                engine.setFormula(f.raw)
              }}
            >
              {f.raw}
              <small>{locale === 'bn' ? f.topicBn : f.topic}</small>
            </button>
          ))}
        </>
      )}
    </div>
  )
}

function SliderPanel({ locale }: { locale: 'en' | 'bn' }) {
  const t = useT()
  useSimStore((s) => s.rev)
  return (
    <div>
      <p className="panel-title">{t('panel.sliders')}</p>
      {engine.scene.sliders.map((s) => {
        const value = engine.params[s.var] ?? s.value
        const digits = sliderDigits(s.step)
        return (
          <div className="slider-row" key={s.var}>
            <div className="slider-head">
              <span>{locale === 'bn' ? s.labelBn : s.label}</span>
              <span className="val">
                {value.toFixed(digits)} {s.unit}
              </span>
            </div>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={s.step}
              value={value}
              aria-label={locale === 'bn' ? s.labelBn : s.label}
              onChange={(e) => engine.setParam(s.var, Number(e.target.value), false)}
              onPointerUp={() => engine.setParam(s.var, engine.params[s.var] ?? s.value, true)}
            />
          </div>
        )
      })}
    </div>
  )
}
