// Fetch Open Graph metadata for bare-URL embed lines in blog posts and cache
// it in src/content/og-embeds.json (committed, so builds stay reproducible).
// Fail-soft by design: a failed fetch keeps the previous cache entry (or
// skips the URL) and never fails the build.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const contentDir = join(root, 'src/content/blog')
const cachePath = join(root, 'src/content/og-embeds.json')

let cache = {}
try {
  cache = JSON.parse(readFileSync(cachePath, 'utf8'))
} catch {
  cache = {}
}

const urls = new Set()
for (const file of readdirSync(contentDir)) {
  if (!file.endsWith('.md')) continue
  for (const line of readFileSync(join(contentDir, file), 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (/^https?:\/\/\S+$/.test(trimmed)) urls.add(trimmed)
  }
}

function meta(html, ...keys) {
  for (const key of keys) {
    const re = new RegExp(
      `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']|<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`,
      'i',
    )
    const m = re.exec(html)
    if (m) return (m[1] ?? m[2] ?? '').trim()
  }
  return ''
}

function decode(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
}

for (const url of urls) {
  try {
    const res = await fetch(url, {
      headers: { 'user-agent': 'hatai.dev OG fetcher (+https://hatai.dev)' },
      signal: AbortSignal.timeout(10000),
      redirect: 'follow',
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const html = await res.text()
    const title =
      decode(meta(html, 'og:title', 'twitter:title')) ||
      decode((/<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1] ?? '').trim())
    if (!title) throw new Error('no title found')
    const description = decode(
      meta(html, 'og:description', 'twitter:description', 'description'),
    )
    let image = meta(html, 'og:image', 'twitter:image')
    if (image) image = new URL(decode(image), res.url).href
    cache[url] = { title, ...(description ? { description } : {}), ...(image ? { image } : {}) }
    console.log(`og: ${url} -> ${title}`)
  } catch (err) {
    console.warn(`og: SKIP ${url} (${err.message})${cache[url] ? ' — kept cached entry' : ''}`)
  }
}

writeFileSync(cachePath, JSON.stringify(cache, null, 2) + '\n')
console.log(`og: cache now holds ${Object.keys(cache).length} entr${Object.keys(cache).length === 1 ? 'y' : 'ies'}`)
