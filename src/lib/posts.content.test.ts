import { describe, expect, it } from 'vitest'
import { getPost, getPosts, getTranslation, parsePostFile, posts } from './posts'

const LAUNCH_SLUG = 'why-i-built-this-site-with-tanstack-solid-start'
const DEV_ENV_SLUG = 'dev-environment-muse-t3-mcp'
const AGENT_FLOW_SLUG = 'building-an-agent-team-development-flow'

const SLUGS = [LAUNCH_SLUG, DEV_ENV_SLUG, AGENT_FLOW_SLUG] as const

const DATES: Record<(typeof SLUGS)[number], string> = {
  'why-i-built-this-site-with-tanstack-solid-start': '2026-08-24',
  'dev-environment-muse-t3-mcp': '2026-11-18',
  'building-an-agent-team-development-flow': '2026-11-18',
}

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
    expect(posts).toHaveLength(6)
  })

  it('exposes the expected slugs per language, oldest last', () => {
    for (const lang of ['en', 'ja'] as const) {
      const langPosts = getPosts(lang)
      expect(langPosts).toHaveLength(3)
      expect(langPosts.map((post) => post.slug).sort()).toEqual(
        [...SLUGS].sort(),
      )
      // The two 2026-11-18 posts tie on date; only the oldest is pinned.
      expect(langPosts.at(-1)!.slug).toBe(LAUNCH_SLUG)
      for (const post of langPosts) {
        expect(post.lang).toBe(lang)
      }
    }
  })

  it('links each pair as translations in both directions', () => {
    for (const slug of SLUGS) {
      const en = getPost('en', slug)!
      const ja = getPost('ja', slug)!
      expect(getTranslation(en)).toBe(ja)
      expect(getTranslation(ja)).toBe(en)
      expect(en.translationKey).toBe(ja.translationKey)
    }
  })

  it('carries the published dates', () => {
    for (const slug of SLUGS) {
      expect(getPost('en', slug)!.date).toBe(DATES[slug])
      expect(getPost('ja', slug)!.date).toBe(DATES[slug])
    }
  })

  it('renders markdown with headings in every post', () => {
    for (const post of posts) {
      expect(post.html).toContain('<h2')
    }
  })

  it('renders footnotes in the dev-environment post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, DEV_ENV_SLUG)!.html
      expect(html).toContain('data-footnote-ref')
      expect(html).toContain('class="footnotes"')
      expect(html).toContain('id="footnote-muse"')
    }
  })

  it('renders code blocks and links in the launch post', () => {
    for (const lang of ['en', 'ja'] as const) {
      const html = getPost(lang, LAUNCH_SLUG)!.html
      expect(html).toContain('<code')
      expect(html).toContain('<pre>')
      expect(html).toContain('<a href="mailto:me@hatai.dev">')
    }
  })
})
