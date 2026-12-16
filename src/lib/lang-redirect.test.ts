import { describe, expect, it } from 'vitest'
import { LANG_PREF_KEY } from './i18n'
import { LANG_REDIRECT_SCRIPT } from './lang-redirect'

// The redirect script is a dependency-free string that re-implements
// prefersJapanese() for the pre-hydration <head> context. These assertions
// pin the pieces that must stay in sync with i18n.ts.
describe('LANG_REDIRECT_SCRIPT', () => {
  it('reads the shared preference key', () => {
    expect(LANG_REDIRECT_SCRIPT).toContain(`localStorage.getItem('${LANG_PREF_KEY}')`)
  })

  it('only redirects away from English pages, via location.replace', () => {
    expect(LANG_REDIRECT_SCRIPT).toContain("indexOf('/ja/')")
    expect(LANG_REDIRECT_SCRIPT).toContain('location.replace')
  })

  it('honors a saved English choice and checks the primary browser language', () => {
    expect(LANG_REDIRECT_SCRIPT).toContain("s==='en'")
    expect(LANG_REDIRECT_SCRIPT).toContain('navigator.languages')
  })
})
