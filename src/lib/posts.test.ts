import { describe, expect, it } from 'vitest'
import { parsePostFile, withLinkCards } from './posts'

const EN_POST = `---
title: Hello World
description: First post
date: 2026-01-15
---

# Heading

Body text with **bold**.
`

const JA_POST = `---
title: こんにちは
description: 最初の投稿
date: 2026-02-01
translationKey: hello-world
---

本文。
`

describe('parsePostFile', () => {
  it('parses frontmatter, derives slug and lang from the filename', () => {
    const post = parsePostFile('hello-world.en.md', EN_POST)
    expect(post.slug).toBe('hello-world')
    expect(post.lang).toBe('en')
    expect(post.translationKey).toBe('hello-world')
    expect(post.title).toBe('Hello World')
    expect(post.description).toBe('First post')
    expect(post.date).toBe('2026-01-15')
  })

  it('renders markdown body to HTML', () => {
    const post = parsePostFile('hello-world.en.md', EN_POST)
    expect(post.html).toContain('<h1 id="heading">Heading</h1>')
    expect(post.html).toContain('<strong>bold</strong>')
  })

  it('renders an image with a title as a figure with a visible caption', () => {
    const post = parsePostFile(
      'pic.en.md',
      `---\ntitle: t\ndate: 2026-01-01\n---\n\n![alt text](/img.jpg "My Caption")\n`,
    )
    expect(post.html).toContain('<figure><img src="/img.jpg" alt="alt text">')
    expect(post.html).toContain('<figcaption>My Caption</figcaption></figure>')
    expect(post.html).not.toContain('title="My Caption"')
  })

  it('leaves an image without a title as a plain paragraph image', () => {
    const post = parsePostFile(
      'pic.en.md',
      `---\ntitle: t\ndate: 2026-01-01\n---\n\n![alt text](/img.jpg)\n`,
    )
    expect(post.html).toContain('<p><img src="/img.jpg" alt="alt text"></p>')
    expect(post.html).not.toContain('<figure>')
  })

  it('resolves the OG image: frontmatter wins, then first raster image, then the default', () => {
    const withFrontmatter = parsePostFile(
      'a.en.md',
      `---\ntitle: t\ndate: 2026-01-01\nimage: /custom/og.png\n---\n\n![x](/body.jpg)\n`,
    )
    expect(withFrontmatter.image).toBe('/custom/og.png')

    const withRaster = parsePostFile(
      'b.en.md',
      `---\ntitle: t\ndate: 2026-01-01\n---\n\n![diagram](/d.svg)\n\n![photo](/p.webp)\n`,
    )
    expect(withRaster.image).toBe('/p.webp')

    const svgOnly = parsePostFile(
      'c.en.md',
      `---\ntitle: t\ndate: 2026-01-01\n---\n\n![diagram](/d.svg)\n`,
    )
    expect(svgOnly.image).toBe('/og-default.png')
  })

  it('renders a bare-URL paragraph as a link card when OG metadata is cached', () => {
    const html = withLinkCards('<p>https://example.com/page</p>', {
      'https://example.com/page': {
        title: 'Example <Title>',
        description: 'A description',
        image: 'https://example.com/og.png',
      },
    })
    expect(html).toContain('<figure class="link-card">')
    expect(html).toContain('Example &lt;Title&gt;')
    expect(html).toContain('A description')
    expect(html).toContain('src="https://example.com/og.png"')
    expect(html).toContain('>example.com</span>')
  })

  it('leaves bare-URL paragraphs without cached metadata untouched', () => {
    const html = '<p>https://unknown.example.com/page</p>'
    expect(withLinkCards(html, {})).toBe(html)
  })

  it('honors an explicit translationKey', () => {
    const post = parsePostFile('konnichiwa.ja.md', JA_POST)
    expect(post.translationKey).toBe('hello-world')
    expect(post.title).toBe('こんにちは')
  })

  it('rejects malformed filenames', () => {
    expect(() => parsePostFile('no-lang-suffix.md', EN_POST)).toThrow(/filename/)
    expect(() => parsePostFile('bad.xx.md', EN_POST)).toThrow(/filename/)
  })

  it('rejects missing frontmatter or required fields', () => {
    expect(() => parsePostFile('x.en.md', 'no frontmatter here')).toThrow(/frontmatter/)
    expect(() =>
      parsePostFile('x.en.md', '---\ndescription: d\ndate: 2026-01-01\n---\nbody'),
    ).toThrow(/title/)
    expect(() =>
      parsePostFile('x.en.md', '---\ntitle: t\n date: 2026-01-01\n---\nbody'),
    ).toThrow(/date/)
  })
})
