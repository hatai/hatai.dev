import { describe, expect, it } from 'vitest'
import { getPost, getPosts, getTranslation, parsePostFile, posts } from './posts'

const FIRST_SLUG = 'why-i-built-this-site-with-tanstack-solid-start'
const SECOND_SLUG = 'dev-environment-muse-t3-mcp'
const THIRD_SLUG = 'claude-code-mod-review-requests'
const FOURTH_SLUG = 'immurok-ik-1-clamshell-fingerprint-key'

describe('blog content', () => {
  it('names the file when YAML frontmatter fails to parse', () => {
    expect(() =>
      parsePostFile(
        'bad.en.md',
        '---\ntitle: [unclosed\ndate: 2026-08-24\n---\nbody',
      ),
    ).toThrow(/invalid YAML frontmatter in bad\.en\.md/)
  })

  it('parses all shipped posts without errors', () => {
    expect(posts).toHaveLength(8)
  })
  it('exposes both posts per language, newest first', () => {
    const en = getPosts('en')
    const ja = getPosts('ja')
    expect(en).toHaveLength(4)
    expect(ja).toHaveLength(4)
    expect(en.map((p) => p.slug)).toEqual([FOURTH_SLUG, THIRD_SLUG, SECOND_SLUG, FIRST_SLUG])
    expect(ja.map((p) => p.slug)).toEqual([FOURTH_SLUG, THIRD_SLUG, SECOND_SLUG, FIRST_SLUG])
    for (const post of en) expect(post.lang).toBe('en')
    for (const post of ja) expect(post.lang).toBe('ja')
  })

  it('links each pair as translations in both directions', () => {
    for (const slug of [FIRST_SLUG, SECOND_SLUG, THIRD_SLUG, FOURTH_SLUG]) {
      const en = getPost('en', slug)!
      const ja = getPost('ja', slug)!
      expect(getTranslation(en)).toBe(ja)
      expect(getTranslation(ja)).toBe(en)
      expect(en.translationKey).toBe(ja.translationKey)
    }
  })

  it('carries the published dates', () => {
    expect(getPost('en', FIRST_SLUG)!.date).toBe('2026-08-24')
    expect(getPost('ja', FIRST_SLUG)!.date).toBe('2026-08-24')
    expect(getPost('en', SECOND_SLUG)!.date).toBe('2026-11-18')
    expect(getPost('ja', SECOND_SLUG)!.date).toBe('2026-11-18')
    expect(getPost('en', THIRD_SLUG)!.date).toBe('2026-12-15')
    expect(getPost('ja', THIRD_SLUG)!.date).toBe('2026-12-15')
  })

  it('renders footnotes in the review-requests post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, THIRD_SLUG)!.html
      expect(html).toContain('data-footnote-ref')
      expect(html).toContain('class="footnotes"')
      expect(html).toContain('id="user-content-fn-mod"')
    }
  })

  it('renders highlighted code blocks in the review-requests post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, THIRD_SLUG)!.html
      expect(html).toContain('<pre class="tm-code" data-lang="json">')
      expect(html).toContain('th-token')
    }
  })

  it('renders markdown with headings in every post', () => {
    for (const post of posts) {
      expect(post.html).toContain('<h2')
    }
  })

  it('renders footnotes in the dev-environment post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, SECOND_SLUG)!.html
      expect(html).toContain('data-footnote-ref')
      expect(html).toContain('class="footnotes"')
      expect(html).toContain('id="user-content-fn-muse"')
    }
  })

  it('renders code blocks and links in the launch post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, FIRST_SLUG)!.html
      expect(html).toContain('<code')
      expect(html).toContain('<pre class="tm-code" data-lang="ts">')
      expect(html).toContain('th-token')
      expect(html).toContain('<a href="mailto:me@hatai.dev">')
    }
  })
})
