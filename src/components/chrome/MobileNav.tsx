import { useT } from '@/hooks/useT'
import { useUIStore, type MobilePanel } from '@/store/uiStore'

export function MobileNav() {
  const t = useT()
  const panel = useUIStore((s) => s.mobilePanel)
  const presentation = useUIStore((s) => s.presentation)
  if (presentation) return null

  const go = (next: MobilePanel, extra?: () => void) => {
    extra?.()
    useUIStore.getState().setMobilePanel(panel === next ? 'none' : next)
  }

  return (
    <nav className="mobile-nav" aria-label="Mobile">
      <button type="button" data-on={panel === 'none'} onClick={() => useUIStore.getState().setMobilePanel('none')}>
        <b>3D</b>
        {t('mobile.view')}
      </button>
      <button
        type="button"
        data-on={panel === 'labs'}
        onClick={() =>
          go('labs', () => {
            useUIStore.getState().setLeftTab('scenes')
          })
        }
      >
        <b>≡</b>
        {t('mobile.labs')}
      </button>
      <button
        type="button"
        data-on={panel === 'params'}
        onClick={() =>
          go('params', () => {
            useUIStore.getState().setLeftTab('sliders')
          })
        }
      >
        <b>≈</b>
        {t('mobile.params')}
      </button>
      <button type="button" data-on={panel === 'values'} onClick={() => go('values')}>
        <b>Σ</b>
        {t('mobile.values')}
      </button>
    </nav>
  )
}
