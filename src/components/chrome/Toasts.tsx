import { useUIStore } from '@/store/uiStore'

export function Toasts() {
  const toasts = useUIStore((s) => s.toasts)
  return (
    <div className="toasts">
      {toasts.map((t) => (
        <div className="toast" key={t.id}>
          {t.text}
        </div>
      ))}
    </div>
  )
}
