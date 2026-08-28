import type { Locale } from '@/types/scene'
import { dictionaries } from './dictionaries'

export function translate(locale: Locale, key: string, vars?: Record<string, string | number>): string {
  const table = dictionaries[locale]
  const fallback = dictionaries.en
  let s = table[key] ?? fallback[key] ?? key
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, String(v))
    }
  }
  return s
}

export function missingKeys(locale: Locale): string[] {
  const keys = Object.keys(dictionaries.en)
  return keys.filter((k) => !dictionaries[locale][k])
}

export { dictionaries, SHORTCUTS } from './dictionaries'
