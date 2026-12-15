import { createHighlighter } from '@tanstack/highlight/core'
import { createTanStackMarkdownHighlighter } from '@tanstack/highlight/markdown'
import { css } from '@tanstack/highlight/languages/css'
import { html } from '@tanstack/highlight/languages/html'
import { js } from '@tanstack/highlight/languages/js'
import { json } from '@tanstack/highlight/languages/json'
import { jsx } from '@tanstack/highlight/languages/jsx'
import { markdown } from '@tanstack/highlight/languages/markdown'
import { plaintext } from '@tanstack/highlight/languages/plaintext'
import { shell } from '@tanstack/highlight/languages/shell'
import { toml } from '@tanstack/highlight/languages/toml'
import { ts } from '@tanstack/highlight/languages/ts'
import { tsx } from '@tanstack/highlight/languages/tsx'
import { yaml } from '@tanstack/highlight/languages/yaml'

// One shared highlighter for all posts. Only the languages the blog uses are
// registered; unknown fence languages degrade to escaped plain text.
// `shell` also covers the bash / sh / zsh fence names.
const highlighter = createHighlighter({
  languages: [plaintext, css, html, js, jsx, ts, tsx, json, yaml, toml, shell, markdown],
})

// TanStack Markdown owns the <pre><code> wrapper; this adapter returns the
// highlighted inner markup for it.
export const highlightMarkdownCode = createTanStackMarkdownHighlighter(highlighter)
