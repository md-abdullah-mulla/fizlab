import { engine } from '@/engine/SimulationEngine'
import { useT } from '@/hooks/useT'
import { fmt } from '@/lib/format'
import { useSimStore } from '@/store/simStore'
import { useEffect, useState } from 'react'

export function StatusBar() {
  const t = useT()
  const fps = useSimStore((s) => s.fps)
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return (
    <footer className="statusbar">
      <span>
        <i className={`dot${online ? '' : ' off'}`} />
        {online ? t('status.online') : t('status.offline')}
      </span>
      <span>
        {t('status.fps')} {fmt(fps, 0)}
      </span>
      <span>
        {t('status.bodies')} {engine.getBodies().length}
      </span>
      <span>{t('status.fixedDt')}</span>
      <span style={{ marginLeft: 'auto' }}>{engine.scene.meta.curriculum}</span>
    </footer>
  )
}
