import { describe, expect, it } from 'vitest'
import { missingKeys, translate } from './index'
import { SHORTCUTS, dictionaries } from './dictionaries'

describe('i18n', () => {
  it('Bangla dictionary has every English key', () => {
    expect(missingKeys('bn')).toEqual([])
  })

  it('falls back to the key when missing', () => {
    expect(translate('en', 'not.a.real.key')).toBe('not.a.real.key')
  })

  it('interpolates vars', () => {
    dictionaries.en['tmp.test'] = 'Hello {name}'
    expect(translate('en', 'tmp.test', { name: 'FizLab' })).toBe('Hello FizLab')
    delete dictionaries.en['tmp.test']
  })

  it('shortcut table covers spec keys', () => {
    const blob = SHORTCUTS.map((s) => s.keys).join(' ')
    for (const k of ['Space', 'S', 'R', 'V', 'G', 'F', 'P', 'Ctrl+Z', 'Ctrl+S']) {
      expect(blob).toContain(k)
    }
  })
})
