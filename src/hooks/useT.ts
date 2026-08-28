import { translate } from '@/i18n'
import { useUIStore } from '@/store/uiStore'

export function useT() {
  const locale = useUIStore((s) => s.locale)
  return (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars)
}
