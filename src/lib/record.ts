import { downloadDataUrl, downloadText } from '@/engine/serialize'
import { engine } from '@/engine/SimulationEngine'
import { useUIStore } from '@/store/uiStore'

let recorder: MediaRecorder | null = null
let chunks: Blob[] = []

export async function startRecording(toast: (s: string) => void) {
  const ui = useUIStore.getState()
  if (ui.recording && recorder) {
    recorder.stop()
    return
  }
  const canvas = document.querySelector('.viewport canvas') as HTMLCanvasElement | null
  if (!canvas || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    toast(ui.locale === 'bn' ? 'এই ব্রাউজারে রেকর্ডিং চলে না' : 'Recording is not supported in this browser')
    return
  }
  const stream = canvas.captureStream(30)
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm')
      ? 'video/webm'
      : ''
  try {
    recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream)
  } catch {
    toast(ui.locale === 'bn' ? 'এই ব্রাউজারে রেকর্ডিং চলে না' : 'Recording is not supported in this browser')
    return
  }
  chunks = []
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }
  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: recorder?.mimeType || 'video/webm' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fizlab-${engine.scene.meta.id}.webm`
    a.click()
    URL.revokeObjectURL(url)
    useUIStore.getState().setRecording(false)
    toast(ui.locale === 'bn' ? 'রেকর্ডিং সেভ হয়েছে' : 'Recording saved')
    recorder = null
  }
  recorder.start()
  ui.setRecording(true)
  toast(ui.locale === 'bn' ? 'রেকর্ডিং চলছে…' : 'Recording…')
}

export function exportCsv(toast: (s: string) => void) {
  downloadText(`fizlab-${engine.scene.meta.id}.csv`, engine.exportCsv(), 'text/csv')
  toast(useUIStore.getState().locale === 'bn' ? 'CSV ডাউনলোড হয়েছে' : 'CSV downloaded')
}

export function exportPng(toast: (s: string) => void) {
  const canvas = document.querySelector('.viewport canvas') as HTMLCanvasElement | null
  if (!canvas) return
  downloadDataUrl(`fizlab-${engine.scene.meta.id}.png`, canvas.toDataURL('image/png'))
  toast(useUIStore.getState().locale === 'bn' ? 'স্ক্রিনশট সেভ হয়েছে' : 'Screenshot saved')
}
