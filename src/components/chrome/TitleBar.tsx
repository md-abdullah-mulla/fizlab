import { useRef } from 'react'
import { IconLogo } from '@/components/icons'
import { engine } from '@/engine/SimulationEngine'
import { downloadText, parseSceneJson, persistLast } from '@/engine/serialize'
import { useT } from '@/hooks/useT'
import { useUIStore } from '@/store/uiStore'
import { useSimStore } from '@/store/simStore'

export function TitleBar() {
  const t = useT()
  const menu = useUIStore((s) => s.menu)
  const setMenu = useUIStore((s) => s.setMenu)
  const locale = useUIStore((s) => s.locale)
  const toggleLocale = useUIStore((s) => s.toggleLocale)
  const toggleTheme = useUIStore((s) => s.toggleTheme)
  const theme = useUIStore((s) => s.theme)
  const workspace = useUIStore((s) => s.workspace)
  const setWorkspace = useUIStore((s) => s.setWorkspace)
  const setModal = useUIStore((s) => s.setModal)
  const toast = useUIStore((s) => s.toast)
  const fileRef = useRef<HTMLInputElement>(null)
  useSimStore((s) => s.rev)

  const save = () => {
    persistLast(engine.toJSON(), engine.params)
    downloadText(`fizlab-${engine.scene.meta.id}.json`, JSON.stringify(engine.toJSON(), null, 2))
    toast(t('save.done'))
  }

  const loadFile = async (file: File) => {
    try {
      const text = await file.text()
      engine.loadDocument(parseSceneJson(text))
      toast(t('load.done'))
    } catch (err) {
      toast(err instanceof Error ? err.message : t('formula.err'))
    }
  }

  return (
    <header className="titlebar">
      <div className="brand">
        <IconLogo />
        <div>
          <div className="brand-name">{t('app.name')}</div>
          <div className="brand-sub">{t('app.tagline')}</div>
        </div>
      </div>
      <button
        className="chip mobile-menu-btn"
        onClick={() => setMenu(menu ? null : 'file')}
        title={t('mobile.menu')}
      >
        {t('mobile.menu')}
      </button>
      <nav className="menubar">
        {(['file', 'edit', 'view', 'sim', 'help'] as const).map((id) => (
          <div key={id} style={{ position: 'relative' }}>
            <button
              className="menu-btn"
              data-on={menu === id}
              data-open={menu === id}
              onClick={() => setMenu(menu === id ? null : id)}
            >
              {t(`menu.${id}`)}
            </button>
            {menu === id && (
              <div className="menu-fly" role="menu">
                {id === 'file' && (
                  <>
                    <button className="menu-item" onClick={() => { engine.loadKind('projectile'); setMenu(null) }}>
                      {t('menu.new')}
                    </button>
                    <button className="menu-item" onClick={() => { save(); setMenu(null) }}>
                      {t('menu.save')} <kbd>Ctrl+S</kbd>
                    </button>
                    <button className="menu-item" onClick={() => { fileRef.current?.click(); setMenu(null) }}>
                      {t('menu.load')}
                    </button>
                    <button className="menu-item" onClick={() => { setModal('export'); setMenu(null) }}>
                      {t('menu.exportCsv')}
                    </button>
                    <button className="menu-item" onClick={() => { setModal('worksheet'); setMenu(null) }}>
                      {t('menu.worksheet')}
                    </button>
                  </>
                )}
                {id === 'edit' && (
                  <>
                    <button className="menu-item" onClick={() => { engine.doUndo(); setMenu(null) }}>
                      {t('menu.undo')} <kbd>Ctrl+Z</kbd>
                    </button>
                    <button className="menu-item" onClick={() => { engine.doRedo(); setMenu(null) }}>
                      {t('menu.redo')} <kbd>Ctrl+Shift+Z</kbd>
                    </button>
                  </>
                )}
                {id === 'view' && (
                  <>
                    {(['lecture', 'editing', 'analysis'] as const).map((w) => (
                      <button key={w} className="menu-item" onClick={() => { setWorkspace(w); setMenu(null) }}>
                        {t(`workspace.${w}`)} {workspace === w ? '✓' : ''}
                      </button>
                    ))}
                  </>
                )}
                {id === 'sim' && (
                  <>
                    <button className="menu-item" onClick={() => { engine.toggle(); setMenu(null) }}>{t('toolbar.play')}</button>
                    <button className="menu-item" onClick={() => { engine.reset(); setMenu(null) }}>{t('toolbar.reset')}</button>
                  </>
                )}
                {id === 'help' && (
                  <>
                    <button className="menu-item" onClick={() => { setModal('shortcuts'); setMenu(null) }}>
                      {t('menu.shortcuts')} <kbd>?</kbd>
                    </button>
                    <button className="menu-item" onClick={() => { setModal('about'); setMenu(null) }}>
                      {t('menu.about')}
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        ))}
      </nav>
      <div className="title-right">
        <button className="chip" onClick={() => setWorkspace(workspace === 'lecture' ? 'analysis' : workspace === 'analysis' ? 'editing' : 'lecture')}>
          {t(`workspace.${workspace}`)}
        </button>
        <button className="chip" data-on="true" onClick={toggleTheme} title={t('toolbar.theme')}>
          {theme === 'dark' ? t('theme.dark') : t('theme.light')}
        </button>
        <button className="chip" data-on="true" onClick={toggleLocale} title={t('toolbar.lang')}>
          {locale === 'bn' ? 'বাং' : 'EN'}
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) void loadFile(f)
          e.target.value = ''
        }}
      />
    </header>
  )
}
