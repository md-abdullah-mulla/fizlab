import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { useUIStore } from '@/store/uiStore'

export function Onboarding() {
  const t = useT()
  const onboarded = useUIStore((s) => s.onboarded)
  const boot = useUIStore((s) => s.boot)
  if (onboarded || boot < 4) return null
  return (
    <div className="onboard">
      <div className="onboard-card">
        <h2>{t('onboarding.title')}</h2>
        <ol>
          <li>{t('onboarding.s1')}</li>
          <li>{t('onboarding.s2')}</li>
          <li>{t('onboarding.s3')}</li>
        </ol>
        <div className="modal-actions">
          <button className="btn" onClick={() => useUIStore.getState().setOnboarded(true)}>
            {t('onboarding.skip')}
          </button>
          <button
            className="btn primary"
            onClick={() => {
              engine.loadKind('projectile')
              useUIStore.getState().setOnboarded(true)
              useUIStore.getState().setLeftTab('sliders')
            }}
          >
            {t('onboarding.cta')}
          </button>
        </div>
      </div>
    </div>
  )
}
