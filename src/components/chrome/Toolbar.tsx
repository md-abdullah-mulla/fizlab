import {
  IconFit,
  IconGraph,
  IconPause,
  IconPencil,
  IconPlay,
  IconPresent,
  IconQuiz,
  IconRecord,
  IconReset,
  IconStep,
  IconVectors,
} from '@/components/icons'
import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { useSimStore } from '@/store/simStore'
import { useUIStore } from '@/store/uiStore'
import { startRecording } from '@/lib/record'
import { shareUrl } from '@/engine/share'
import { syncTwin } from '@/engine/twin'

export function Toolbar() {
  const t = useT()
  const playing = useSimStore((s) => s.playing)
  const speed = useSimStore((s) => s.speed)
  useSimStore((s) => s.rev)
  const vectorsOn = useUIStore((s) => s.vectorsOn)
  const graphOn = useUIStore((s) => s.graphOn)
  const annotate = useUIStore((s) => s.annotate)
  const recording = useUIStore((s) => s.recording)
  const perfMode = useUIStore((s) => s.perfMode)
  const ghostOn = useUIStore((s) => s.ghostOn)
  const twinOn = useUIStore((s) => s.twinOn)
  const exploreMode = useUIStore((s) => s.exploreMode)
  const toast = useUIStore((s) => s.toast)

  return (
    <div className="toolbar" role="toolbar" aria-label="Simulation">
      <div className="tool-group">
        <button
          className="icon-btn play"
          data-on={playing}
          onClick={() => engine.toggle()}
          title={playing ? t('toolbar.pause') : t('toolbar.play')}
          aria-label={playing ? t('toolbar.pause') : t('toolbar.play')}
        >
          {playing ? <IconPause /> : <IconPlay />}
          {playing ? t('toolbar.pause') : t('toolbar.play')}
        </button>
        <button className="icon-btn" onClick={() => engine.stepOnce()} title={t('toolbar.step')} aria-label={t('toolbar.step')}>
          <IconStep />
        </button>
        <button className="icon-btn" onClick={() => engine.reset()} title={t('toolbar.reset')} aria-label={t('toolbar.reset')}>
          <IconReset />
        </button>
      </div>
      <div className="tool-group">
        <label className="speed-wrap">
          {t('toolbar.speed')}
          <input
            type="range"
            min={0.1}
            max={4}
            step={0.1}
            value={speed}
            onChange={(e) => engine.setSpeed(Number(e.target.value))}
            aria-label={t('toolbar.speed')}
          />
          <span className="mono">{speed.toFixed(1)}×</span>
        </label>
      </div>
      <div className="tool-group">
        <button
          className="icon-btn"
          data-on={recording}
          title={t('toolbar.record')}
          aria-label={t('toolbar.record')}
          onClick={() => void startRecording(toast)}
        >
          <IconRecord />
        </button>
        <button
          className="icon-btn"
          data-on={annotate}
          title={t('toolbar.annotate')}
          onClick={() => useUIStore.getState().setAnnotate(!annotate)}
        >
          <IconPencil />
        </button>
        <button className="icon-btn" title={t('toolbar.quiz')} onClick={() => useUIStore.getState().setModal('quiz')}>
          <IconQuiz />
        </button>
        <button className="icon-btn" title={t('toolbar.present')} onClick={() => useUIStore.getState().togglePresentation()}>
          <IconPresent />
        </button>
      </div>
      <div className="tool-group">
        <button className="icon-btn" data-on={vectorsOn} title={t('toolbar.vectors')} onClick={() => useUIStore.getState().toggleVectors()}>
          <IconVectors />
        </button>
        <button className="icon-btn" data-on={graphOn} title={t('toolbar.graph')} onClick={() => useUIStore.getState().toggleGraph()}>
          <IconGraph />
        </button>
        <button className="icon-btn" title="Fit" onClick={() => useUIStore.getState().requestFit()}>
          <IconFit />
        </button>
        <button className="icon-btn" data-on={perfMode} title={t('toolbar.perf')} onClick={() => useUIStore.getState().togglePerf()}>
          {t('toolbar.perfShort')}
        </button>
        <button
          className="icon-btn"
          data-on={ghostOn}
          title={t('toolbar.ghost')}
          onClick={() => useUIStore.getState().toggleGhost()}
        >
          {t('toolbar.ghostShort')}
        </button>
        <button
          className="icon-btn"
          data-on={twinOn}
          title={t('toolbar.twin')}
          onClick={() => {
            const on = !useUIStore.getState().twinOn
            useUIStore.getState().toggleTwin()
            if (on) syncTwin(engine.scene.meta.id, engine.params)
          }}
        >
          {t('toolbar.twinShort')}
        </button>
        <button
          className="icon-btn"
          title={t('toolbar.share')}
          onClick={async () => {
            const url = shareUrl(exploreMode)
            try {
              await navigator.clipboard.writeText(url)
              toast(t('copy.share'))
            } catch {
              toast(url)
            }
          }}
        >
          {t('toolbar.shareShort')}
        </button>
        <button
          className="icon-btn"
          data-on={exploreMode}
          title={t('toolbar.explore')}
          onClick={() => useUIStore.getState().setExplore(!exploreMode)}
        >
          {t('toolbar.exploreShort')}
        </button>
      </div>
    </div>
  )
}
