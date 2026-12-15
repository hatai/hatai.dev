import { describe, expect, it } from 'vitest'
import {
  alternateLocalePath,
  localeFromPath,
  localePath,
  prefersJapanese,
  ui,
  type Locale,
} from './i18n'

describe('localePath', () => {
  it('keeps English paths unprefixed', () => {
    expect(localePath('en', '/')).toBe('/')
    expect(localePath('en', '/blog')).toBe('/blog')
  })
  it('prefixes Japanese paths with /ja', () => {
    expect(localePath('ja', '/')).toBe('/ja')
    expect(localePath('ja', '/blog/my-post')).toBe('/ja/blog/my-post')
  })
})

describe('alternateLocalePath', () => {
  it('adds /ja to an English path', () => {
    expect(alternateLocalePath('en', '/')).toBe('/ja')
    expect(alternateLocalePath('en', '/blog/x')).toBe('/ja/blog/x')
  })
  it('strips /ja from a Japanese path', () => {
    expect(alternateLocalePath('ja', '/ja')).toBe('/')
    expect(alternateLocalePath('ja', '/ja/blog/x')).toBe('/blog/x')
  })
  it('does not treat /ja-prefixed other segments as the locale prefix', () => {
    expect(alternateLocalePath('ja', '/jack')).toBe('/jack')
  })
})

describe('localeFromPath', () => {
  it('detects the locale from a pathname', () => {
    expect(localeFromPath('/')).toBe<Locale>('en')
    expect(localeFromPath('/blog/x')).toBe<Locale>('en')
    expect(localeFromPath('/jack')).toBe<Locale>('en')
    expect(localeFromPath('/ja')).toBe<Locale>('ja')
    expect(localeFromPath('/ja/blog/x')).toBe<Locale>('ja')
  })
})

describe('prefersJapanese', () => {
  it('lets an explicit saved choice win over the browser language', () => {
    expect(prefersJapanese('en', ['ja-JP'])).toBe(false)
    expect(prefersJapanese('ja', ['en-US'])).toBe(true)
  })

  it('follows the browser primary language when nothing is saved', () => {
    expect(prefersJapanese(null, ['ja-JP', 'en'])).toBe(true)
    expect(prefersJapanese(null, ['ja'])).toBe(true)
    expect(prefersJapanese(null, ['en-US', 'ja'])).toBe(false)
    expect(prefersJapanese(null, ['en'])).toBe(false)
    expect(prefersJapanese(null, [])).toBe(false)
  })

  it('ignores unknown saved values', () => {
    expect(prefersJapanese('fr', ['ja-JP'])).toBe(true)
    expect(prefersJapanese('fr', ['en-US'])).toBe(false)
  })
})

describe('ui dictionary', () => {
  it('has matching key structure in both locales', () => {
    const shape = (value: unknown): string[] => {
      if (Array.isArray(value)) return ['[]']
      if (typeof value === 'object' && value !== null) {
        return Object.entries(value).flatMap(([key, nested]) =>
          shape(nested).map((suffix) => (suffix === '[]' ? `${key}[]` : `${key}.${suffix}`)),
        )
      }
      return ['']
    }
    expect(shape(ui.ja)).toEqual(shape(ui.en))
  })
})
