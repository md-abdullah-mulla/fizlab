import { IconLogo } from '@/components/icons'
import { useT } from '@/hooks/useT'
import { useUIStore } from '@/store/uiStore'
import { useEffect } from 'react'

const STAGES = ['app.boot.shell', 'app.boot.engine', 'app.boot.webgl', 'app.boot.scene'] as const

export function BootScreen() {
  const t = useT()
  const boot = useUIStore((s) => s.boot)
  const setBoot = useUIStore((s) => s.setBoot)

  useEffect(() => {
    const delays = [280, 420, 520, 380]
    let acc = 0
    const timers: number[] = []
    delays.forEach((d, i) => {
      acc += d
      timers.push(window.setTimeout(() => setBoot(i + 1), acc))
    })
    return () => timers.forEach((id) => window.clearTimeout(id))
  }, [setBoot])

  return (
    <div className="boot">
      <div>
        <IconLogo />
        <h1>FizLab</h1>
        <p>{t('app.tagline')}</p>
        <div className="boot-steps">
          {STAGES.map((key, i) => (
            <div key={key} className={`boot-step${boot > i ? ' done' : boot === i ? ' on' : ''}`}>
              {boot > i ? '✓' : boot === i ? '●' : '○'} {t(key)}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
