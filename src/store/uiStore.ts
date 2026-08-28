import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { FormulaMode, Locale, Theme, WorkspaceId } from '@/types/scene'

export type ModalId = 'quiz' | 'worksheet' | 'shortcuts' | 'about' | 'export' | null
export type LeftTab = 'scenes' | 'formula' | 'sliders'
export type RightTab = 'readout' | 'graph' | 'equations' | 'inspector'
export type MobilePanel = 'none' | 'labs' | 'params' | 'values'

export function isCompactUi() {
  return typeof window !== 'undefined' && window.matchMedia('(max-width: 980px)').matches
}

export interface Toast {
  id: number
  text: string
}

interface UIState {
  locale: Locale
  theme: Theme
  workspace: WorkspaceId
  presentation: boolean
  annotate: boolean
  laser: boolean
  vectorsOn: boolean
  graphOn: boolean
  tracesOn: boolean
  perfMode: boolean
  onboarded: boolean
  boot: number
  formulaMode: FormulaMode
  formulaDraft: string
  leftTab: LeftTab
  rightTab: RightTab
  leftWidth: number
  rightWidth: number
  selectedId: string | null
  modal: ModalId
  menu: string | null
  toasts: Toast[]
  fitNonce: number
  recording: boolean
  ghostOn: boolean
  twinOn: boolean
  exploreMode: boolean
  chapterId: string
  sceneQuery: string
  mobilePanel: MobilePanel
  setLocale: (locale: Locale) => void
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
  toggleLocale: () => void
  setWorkspace: (workspace: WorkspaceId) => void
  setPresentation: (v: boolean) => void
  togglePresentation: () => void
  setAnnotate: (v: boolean) => void
  setLaser: (v: boolean) => void
  toggleVectors: () => void
  toggleGraph: () => void
  toggleTraces: () => void
  togglePerf: () => void
  setOnboarded: (v: boolean) => void
  setBoot: (n: number) => void
  setFormulaMode: (m: FormulaMode) => void
  setFormulaDraft: (s: string) => void
  setLeftTab: (t: LeftTab) => void
  setRightTab: (t: RightTab) => void
  setLeftWidth: (n: number) => void
  setRightWidth: (n: number) => void
  setSelectedId: (id: string | null) => void
  setModal: (m: ModalId) => void
  setMenu: (m: string | null) => void
  toast: (text: string) => void
  dismissToast: (id: number) => void
  requestFit: () => void
  setRecording: (v: boolean) => void
  toggleGhost: () => void
  toggleTwin: () => void
  setExplore: (v: boolean) => void
  setChapterId: (id: string) => void
  setSceneQuery: (q: string) => void
  setMobilePanel: (p: MobilePanel) => void
}

let toastSeq = 1

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      locale: 'en',
      theme: 'dark',
      workspace: 'lecture',
      presentation: false,
      annotate: false,
      laser: true,
      vectorsOn: true,
      graphOn: true,
      tracesOn: true,
      perfMode: false,
      onboarded: false,
      boot: 0,
      formulaMode: 'text',
      formulaDraft: 'R = u^2 * sin(2*theta) / g',
      leftTab: 'scenes',
      rightTab: 'readout',
      leftWidth: 300,
      rightWidth: 340,
      selectedId: null,
      modal: null,
      menu: null,
      toasts: [],
      fitNonce: 0,
      recording: false,
      ghostOn: true,
      twinOn: false,
      exploreMode: false,
      chapterId: 'all',
      sceneQuery: '',
      mobilePanel: 'none',
      setLocale: (locale) => set({ locale }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === 'dark' ? 'light' : 'dark' }),
      toggleLocale: () => set({ locale: get().locale === 'en' ? 'bn' : 'en' }),
      setWorkspace: (workspace) => set({ workspace }),
      setPresentation: (presentation) => set({ presentation, modal: null, menu: null, mobilePanel: 'none' }),
      togglePresentation: () => set({ presentation: !get().presentation, modal: null, menu: null, mobilePanel: 'none' }),
      setAnnotate: (annotate) => set({ annotate }),
      setLaser: (laser) => set({ laser }),
      toggleVectors: () => set({ vectorsOn: !get().vectorsOn }),
      toggleGraph: () => {
        const on = !get().graphOn
        set({ graphOn: on, rightTab: on ? 'graph' : 'readout' })
      },
      toggleTraces: () => set({ tracesOn: !get().tracesOn }),
      togglePerf: () => set({ perfMode: !get().perfMode }),
      setOnboarded: (onboarded) => set({ onboarded }),
      setBoot: (boot) => set({ boot }),
      setFormulaMode: (formulaMode) => set({ formulaMode }),
      setFormulaDraft: (formulaDraft) => set({ formulaDraft }),
      setLeftTab: (leftTab) => set({ leftTab }),
      setRightTab: (rightTab) => set({ rightTab }),
      setLeftWidth: (leftWidth) => set({ leftWidth: Math.min(420, Math.max(240, leftWidth)) }),
      setRightWidth: (rightWidth) => set({ rightWidth: Math.min(460, Math.max(260, rightWidth)) }),
      setSelectedId: (selectedId) => set({ selectedId }),
      setModal: (modal) => set({ modal, menu: null }),
      setMenu: (menu) => set({ menu }),
      toast: (text) => {
        const id = toastSeq++
        set({ toasts: [...get().toasts, { id, text }] })
        window.setTimeout(() => {
          set({ toasts: get().toasts.filter((t) => t.id !== id) })
        }, 2800)
      },
      dismissToast: (id) => set({ toasts: get().toasts.filter((t) => t.id !== id) }),
      requestFit: () => set({ fitNonce: get().fitNonce + 1 }),
      setRecording: (recording) => set({ recording }),
      toggleGhost: () => set({ ghostOn: !get().ghostOn }),
      toggleTwin: () => set({ twinOn: !get().twinOn }),
      setExplore: (exploreMode) => set({ exploreMode }),
      setChapterId: (chapterId) => set({ chapterId }),
      setSceneQuery: (sceneQuery) => set({ sceneQuery }),
      setMobilePanel: (mobilePanel) => set({ mobilePanel }),
    }),
    {
      name: 'fizlab-ui',
      partialize: (s) => ({
        locale: s.locale,
        theme: s.theme,
        perfMode: s.perfMode,
        onboarded: s.onboarded,
        vectorsOn: s.vectorsOn,
        tracesOn: s.tracesOn,
        workspace: s.workspace,
      }),
    },
  ),
)
