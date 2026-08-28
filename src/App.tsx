import { BootScreen } from '@/components/chrome/BootScreen'
import { Onboarding } from '@/components/chrome/Onboarding'
import { MobileNav } from '@/components/chrome/MobileNav'
import { StatusBar } from '@/components/chrome/StatusBar'
import { TitleBar } from '@/components/chrome/TitleBar'
import { Toolbar } from '@/components/chrome/Toolbar'
import { Toasts } from '@/components/chrome/Toasts'
import { LeftDock } from '@/components/docks/LeftDock'
import { RightDock } from '@/components/docks/RightDock'
import { Modals } from '@/components/modals/Modals'
import { Timeline } from '@/components/timeline/Timeline'
import { Viewport } from '@/components/viewport/Viewport'
import { engine } from '@/engine/SimulationEngine'
import { isSceneKind, loadLast, persistLast } from '@/engine/serialize'
import { readShareFromLocation } from '@/engine/share'
import { useHotkeys } from '@/hooks/useHotkeys'
import { useUIStore } from '@/store/uiStore'
import { useEffect, useLayoutEffect } from 'react'

export default function App() {
  const boot = useUIStore((s) => s.boot)
  const theme = useUIStore((s) => s.theme)
  const locale = useUIStore((s) => s.locale)
  const presentation = useUIStore((s) => s.presentation)
  const exploreMode = useUIStore((s) => s.exploreMode)
  const workspace = useUIStore((s) => s.workspace)
  const setMenu = useUIStore((s) => s.setMenu)
  const left = useUIStore((s) => s.leftWidth)
  const right = useUIStore((s) => s.rightWidth)
  const mobilePanel = useUIStore((s) => s.mobilePanel)

  useHotkeys()

  useEffect(() => {
    let lastId = engine.scene.meta.id
    const unsub = engine.onChange(() => {
      if (engine.scene.meta.id !== lastId) {
        lastId = engine.scene.meta.id
        const raw = engine.formula?.raw
        if (raw) useUIStore.getState().setFormulaDraft(raw)
      }
    })
    return () => {
      unsub()
    }
  }, [])

  useLayoutEffect(() => {
    const share = readShareFromLocation()
    if (share && isSceneKind(share.id)) {
      engine.loadKind(share.id, false)
      for (const [k, v] of Object.entries(share.params)) engine.setParam(k, v, false)
      if (share.explore) useUIStore.getState().setExplore(true)
    } else {
    const last = loadLast()
    if (last) {
      try {
        engine.loadDocument(last.doc, false)
        for (const [k, v] of Object.entries(last.params)) engine.setParam(k, v, false)
      } catch {
        /* ignore corrupt */
      }
    }
    }
    const id = window.setInterval(() => persistLast(engine.toJSON(), engine.params), 8000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale === 'bn' ? 'bn' : 'en'
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [locale, theme])

  if (boot < 4) return <BootScreen />

  return (
    <div
      className="app"
      data-theme={theme}
      data-locale={locale}
      data-present={presentation || undefined}
      data-explore={exploreMode || undefined}
      data-workspace={workspace}
      data-sheet={mobilePanel}
      style={{ ['--left' as string]: presentation ? '0px' : `${left}px`, ['--right' as string]: presentation ? '0px' : `${right}px` }}
      onMouseDown={(e) => {
        if (!(e.target as HTMLElement).closest('.menubar, .mobile-menu-btn')) setMenu(null)
      }}
    >
      <TitleBar />
      <Toolbar />
      <div className="workspace">
        {!presentation && <LeftDock />}
        <Viewport />
        {!presentation && <RightDock />}
      </div>
      {!presentation && <Timeline />}
      <StatusBar />
      <MobileNav />
      {mobilePanel !== 'none' && !presentation && (
        <button
          className="sheet-backdrop"
          aria-label="Close panel"
          onClick={() => useUIStore.getState().setMobilePanel('none')}
        />
      )}
      <Onboarding />
      <Modals />
      <Toasts />
    </div>
  )
}
