import { renderHtml } from '@tanstack/markdown/html'
import { load as loadYaml } from 'js-yaml'
import { highlightMarkdownCode } from './highlight'
import type { Locale } from './i18n'
import ogEmbeds from '../content/og-embeds.json'

export interface OgEmbed {
  title: string
  description?: string
  image?: string
}

const ogCache = ogEmbeds as Record<string, OgEmbed>

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * A paragraph that is exactly one bare URL — https://example.com/page — is
 * rendered as a link card (title / description / image) when OG metadata for
 * the URL is in the cache (src/content/og-embeds.json, refreshed by
 * scripts/fetch-og.mjs at build time). Uncached URLs stay plain text.
 */
export function withLinkCards(html: string, cache: Record<string, OgEmbed>): string {
  return html.replace(/<p>(https?:\/\/[^\s<]+)<\/p>/g, (whole, url: string) => {
    const embed = cache[url]
    if (!embed) return whole
    let host = url
    try {
      host = new URL(url).hostname
    } catch {
      /* keep the raw URL as the label */
    }
    const img = embed.image
      ? `<img class="link-card-img" src="${escapeHtml(embed.image)}" alt="" loading="lazy">`
      : ''
    const desc = embed.description
      ? `<span class="link-card-desc">${escapeHtml(embed.description)}</span>`
      : ''
    return (
      `<figure class="link-card"><a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">` +
      `<span class="link-card-main"><span class="link-card-title">${escapeHtml(embed.title)}</span>${desc}` +
      `<span class="link-card-host">${escapeHtml(host)}</span></span>${img}</a></figure>`
    )
  })
}

export interface Post {
  slug: string
  lang: Locale
  translationKey: string
  title: string
  description: string
  date: string
  /** Site-relative path of the social-share (OG) image; always resolved. */
  image: string
  html: string
}

export const DEFAULT_OG_IMAGE = '/og-default.png'

const RASTER_IMAGE_RE = /\.(?:png|jpe?g|webp)(?:[?#].*)?$/i

/** First raster image in the rendered body (SVG diagrams are skipped: most
 * share targets do not render SVG og:images). */
function firstRasterImage(html: string): string | undefined {
  for (const match of html.matchAll(/<img[^>]*\ssrc="([^"]+)"/g)) {
    if (RASTER_IMAGE_RE.test(match[1])) return match[1]
  }
  return undefined
}

const FILE_NAME_RE = /^(.+)\.(en|ja)\.md$/
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

interface Frontmatter {
  title?: unknown
  description?: unknown
  date?: unknown
  translationKey?: unknown
  image?: unknown
}

export function parsePostFile(name: string, source: string): Post {
  const fileNameMatch = FILE_NAME_RE.exec(name)
  if (!fileNameMatch) {
    throw new Error(`bad blog filename: ${name} (expected <slug>.<en|ja>.md)`)
  }

  const sourceMatch = FRONTMATTER_RE.exec(source)
  if (!sourceMatch) {
    throw new Error(`missing frontmatter: ${name}`)
  }

  let data: Frontmatter
  try {
    data = (loadYaml(sourceMatch[1].trim() || '{}') ?? {}) as Frontmatter
  } catch (err) {
    throw new Error(
      `invalid YAML frontmatter in ${name}: ${err instanceof Error ? err.message : String(err)}`,
    )
  }
  if (typeof data.title !== 'string' || data.title.length === 0) {
    throw new Error(`missing required frontmatter field "title": ${name}`)
  }
  if (typeof data.date !== 'string' || !DATE_RE.test(data.date)) {
    throw new Error(`frontmatter "date" must be YYYY-MM-DD: ${name}`)
  }

  const html = withLinkCards(
    withImageCaptions(renderHtml(sourceMatch[2], { highlighter: highlightMarkdownCode })),
    ogCache,
  )
  return {
    slug: fileNameMatch[1],
    lang: fileNameMatch[2] as Locale,
    translationKey:
      typeof data.translationKey === 'string' && data.translationKey.length > 0
        ? data.translationKey
        : fileNameMatch[1],
    title: data.title,
    description: typeof data.description === 'string' ? data.description : '',
    date: data.date,
    image:
      typeof data.image === 'string' && data.image.startsWith('/')
        ? data.image
        : (firstRasterImage(html) ?? DEFAULT_OG_IMAGE),
    html,
  }
}

/**
 * Images written with a Markdown title — ![alt](src "caption") — are rendered
 * as a <figure> with a visible <figcaption> instead of a plain <p><img>.
 * Images without a title are left untouched.
 */
export function withImageCaptions(html: string): string {
  return html.replace(/<p><img([^>]*)><\/p>/g, (whole, attrs: string) => {
    const titleMatch = /\s+title="([^"]*)"/.exec(attrs)
    if (!titleMatch) return whole
    const imgAttrs = attrs.replace(/\s+title="[^"]*"/, '')
    return `<figure><img${imgAttrs}><figcaption>${titleMatch[1]}</figcaption></figure>`
  })
}

const rawModules = import.meta.glob('../content/blog/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export const posts: Post[] = Object.entries(rawModules).map(([file, source]) =>
  parsePostFile(file.split('/').pop()!, source),
)

export function getPosts(lang: Locale): Post[] {
  return posts
    .filter((post) => post.lang === lang)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export function getPost(lang: Locale, slug: string): Post | undefined {
  return posts.find((post) => post.lang === lang && post.slug === slug)
}

export function getTranslation(post: Post): Post | undefined {
  return posts.find(
    (candidate) =>
      candidate !== post &&
      candidate.lang !== post.lang &&
      candidate.translationKey === post.translationKey,
  )
}
