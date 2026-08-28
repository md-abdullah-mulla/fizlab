import { KatexView } from '@/components/KatexView'
import { engine } from '@/engine/SimulationEngine'
import { SHORTCUTS } from '@/i18n'
import { useT } from '@/hooks/useT'
import { fmt } from '@/lib/format'
import { exportCsv, exportPng } from '@/lib/record'
import { useSimStore } from '@/store/simStore'
import { useUIStore } from '@/store/uiStore'
import { useMemo, useState } from 'react'

export function Modals() {
  const modal = useUIStore((s) => s.modal)
  if (!modal) return null
  return (
    <div className="modal-back" onClick={() => useUIStore.getState().setModal(null)}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {modal === 'quiz' && <QuizBody />}
        {modal === 'worksheet' && <WorksheetBody />}
        {modal === 'shortcuts' && <ShortcutBody />}
        {modal === 'about' && <AboutBody />}
        {modal === 'export' && <ExportBody />}
      </div>
    </div>
  )
}

function QuizBody() {
  const t = useT()
  const locale = useUIStore((s) => s.locale)
  useSimStore((s) => s.rev)
  const questions = useMemo(() => engine.getQuiz(), [engine.scene.meta.id, engine.params])
  const [i, setI] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [score, setScore] = useState(0)
  const q = questions[i]
  if (!q) return null
  const prompt = locale === 'bn' ? q.promptBn : q.prompt
  const options = locale === 'bn' ? q.optionsBn : q.options
  return (
    <div>
      <h2>{t('quiz.title')}</h2>
      <p>
        {t('quiz.score')}: {score}/{questions.length}
      </p>
      <p>{prompt}</p>
      {options.map((opt, idx) => (
        <button
          key={`${idx}-${opt}`}
          className="opt"
          data-sel={sel === idx}
          data-ok={checked && idx === q.answerIndex}
          data-bad={checked && sel === idx && idx !== q.answerIndex}
          onClick={() => {
            if (!checked) setSel(idx)
          }}
        >
          {opt}
        </button>
      ))}
      {checked && <p>{locale === 'bn' ? q.explanationBn : q.explanation}</p>}
      <div className="modal-actions">
        <button className="btn" onClick={() => useUIStore.getState().setModal(null)}>
          {t('quiz.close')}
        </button>
        {!checked && (
          <button
            className="btn primary"
            disabled={sel == null}
            onClick={() => {
              setChecked(true)
              if (sel === q.answerIndex) setScore((s) => s + 1)
            }}
          >
            {t('quiz.submit')}
          </button>
        )}
        {checked && i < questions.length - 1 && (
          <button
            className="btn primary"
            onClick={() => {
              setI(i + 1)
              setSel(null)
              setChecked(false)
            }}
          >
            {t('quiz.next')}
          </button>
        )}
      </div>
    </div>
  )
}

function WorksheetBody() {
  const t = useT()
  const locale = useUIStore((s) => s.locale)
  useSimStore((s) => s.rev)
  const meta = engine.scene.meta
  return (
    <div className="worksheet">
      <h2>{t('worksheet.title')}</h2>
      <h3>{locale === 'bn' ? meta.nameBn : meta.name}</h3>
      <p>{locale === 'bn' ? meta.descriptionBn : meta.description}</p>
      <p>
        {meta.curriculum} · {locale === 'bn' ? meta.topicBn : meta.topic}
      </p>
      {engine.scene.formulas.map((f) => (
        <KatexView key={f.id} latex={f.latex} />
      ))}
      <table>
        <thead>
          <tr>
            <th>{t('worksheet.param')}</th>
            <th>{t('worksheet.value')}</th>
          </tr>
        </thead>
        <tbody>
          {engine.scene.sliders.map((s) => (
            <tr key={s.var}>
              <td>{locale === 'bn' ? s.labelBn : s.label}</td>
              <td>
                {fmt(engine.params[s.var] ?? s.value)} {s.unit}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {t('worksheet.name')}: _____________ {t('worksheet.class')}: _____________ {t('worksheet.date')}: _____________
      </p>
      <ol>
        <li>{t('worksheet.q1')}</li>
        <li>{t('worksheet.q2')}</li>
        <li>{t('worksheet.q3')}</li>
      </ol>
      <div className="modal-actions">
        <button className="btn" onClick={() => useUIStore.getState().setModal(null)}>
          {t('worksheet.close')}
        </button>
        <button className="btn primary" onClick={() => window.print()}>
          {t('worksheet.print')}
        </button>
      </div>
    </div>
  )
}

function ShortcutBody() {
  const t = useT()
  const locale = useUIStore((s) => s.locale)
  return (
    <div>
      <h2>{t('shortcuts.title')}</h2>
      {SHORTCUTS.map((s) => (
        <div className="shortcut-row" key={s.keys}>
          <kbd>{s.keys}</kbd>
          <span>{locale === 'bn' ? s.actionBn : s.action}</span>
        </div>
      ))}
      <div className="modal-actions">
        <button className="btn primary" onClick={() => useUIStore.getState().setModal(null)}>
          {t('common.close')}
        </button>
      </div>
    </div>
  )
}

function AboutBody() {
  const t = useT()
  return (
    <div>
      <h2>{t('menu.about')}</h2>
      <p>{t('about.body')}</p>
      <div className="modal-actions">
        <button className="btn primary" onClick={() => useUIStore.getState().setModal(null)}>
          {t('common.close')}
        </button>
      </div>
    </div>
  )
}

function ExportBody() {
  const t = useT()
  const toast = useUIStore((s) => s.toast)
  return (
    <div>
      <h2>{t('menu.exportCsv')}</h2>
      <div className="modal-actions" style={{ justifyContent: 'flex-start' }}>
        <button
          className="btn primary"
          onClick={() => {
            exportCsv(toast)
            useUIStore.getState().setModal(null)
          }}
        >
          CSV
        </button>
        <button
          className="btn"
          onClick={() => {
            exportPng(toast)
            useUIStore.getState().setModal(null)
          }}
        >
          PNG
        </button>
        <button className="btn" onClick={() => useUIStore.getState().setModal(null)}>
          {t('common.close')}
        </button>
      </div>
    </div>
  )
}
