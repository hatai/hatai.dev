import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const root = resolve(process.argv[2] ?? 'dist/client')
let failed = 0

const pages = [
  ['index.html', 'HAMADA Taigen'],
  ['index.html', 'hreflang="ja"'],
  // set-html-lang appends lang as the final <html> attribute (after data-hk),
  // so ' lang="..">' anchors on the html tag and cannot match hreflang links.
  ['index.html', ' lang="en">'],
  ['ja/index.html', ' lang="ja">'],
  ['ja/index.html', '濱田 泰源'],
  ['blog/index.html', 'Why I Built This Site with TanStack Solid Start'],
  ['ja/blog/index.html', 'このサイトを TanStack Solid Start で作った理由'],
  [
    'blog/why-i-built-this-site-with-tanstack-solid-start/index.html',
    'Why I Built This Site with TanStack Solid Start',
  ],
  [
    'ja/blog/why-i-built-this-site-with-tanstack-solid-start/index.html',
    'このサイトを TanStack Solid Start で作った理由',
  ],
  [
    'blog/index.html',
    'Connecting a Personal AI Agent to My Home Dev Machine over MCP',
  ],
  [
    'ja/blog/index.html',
    '個人AIエージェントと自宅の開発マシンを MCP でつないだ話',
  ],
  [
    'blog/dev-environment-muse-t3-mcp/index.html',
    'Connecting a Personal AI Agent to My Home Dev Machine over MCP',
  ],
  [
    'ja/blog/dev-environment-muse-t3-mcp/index.html',
    '個人AIエージェントと自宅の開発マシンを MCP でつないだ話',
  ],
  [
    'blog/dev-environment-muse-t3-mcp/index.html',
    'class="footnotes"',
  ],
  [
    'ja/blog/dev-environment-muse-t3-mcp/index.html',
    'class="footnotes"',
  ],
  [
    'blog/dev-environment-muse-t3-mcp/architecture.svg',
    '<svg',
  ],
  [
    'blog/index.html',
    'Fixing the Clamshell Touch ID Problem with the immurok IK-1 Wireless Fingerprint Key',
  ],
  [
    'ja/blog/index.html',
    'クラムシェルで指紋認証が使えない問題を、ワイヤレス指紋キー immurok IK-1 で解いた話',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'Fixing the Clamshell Touch ID Problem with the immurok IK-1 Wireless Fingerprint Key',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'クラムシェルで指紋認証が使えない問題を、ワイヤレス指紋キー immurok IK-1 で解いた話',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'immurok-ik-1-clamshell-fingerprint-key/desk.jpg',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'immurok-ik-1-clamshell-fingerprint-key/official-in-hand.webp',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'immurok-ik-1-clamshell-fingerprint-key/official-agent-flow.webp',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    '<figcaption>筆者のデスク上の IK-1（キーボードとトラックボールの間）</figcaption>',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    '<figcaption>The IK-1 on my desk, between the keyboard and the trackball</figcaption>',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    '— 出典：immurok 公式サイト FAQ',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'install --cask immurok/tap/immurok',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'class="link-card"',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'immurok IK-1: Wireless Fingerprint Key for Mac, Windows &amp; Linux | US$69',
  ],
  [
    'ja/blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'og:image" content="https://hatai.dev/blog/immurok-ik-1-clamshell-fingerprint-key/desk.jpg',
  ],
  [
    'ja/blog/claude-code-mod-review-requests/index.html',
    'og:image" content="https://hatai.dev/blog/claude-code-mod-review-requests/og.png',
  ],
  [
    'index.html',
    'og:image" content="https://hatai.dev/og-default.png',
  ],
  [
    'index.html',
    'twitter:card" content="summary_large_image',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'class="footnotes"',
  ],
  [
    'blog/immurok-ik-1-clamshell-fingerprint-key/index.html',
    'class="tm-code"',
  ],
  [
    'blog/index.html',
    'Fixing Missed Review Requests with a Claude Code Mod',
  ],
  [
    'ja/blog/index.html',
    'レビュー依頼に気づけない問題を Claude Code の Mod で解いた話',
  ],
  [
    'blog/claude-code-mod-review-requests/index.html',
    'Fixing Missed Review Requests with a Claude Code Mod',
  ],
  [
    'ja/blog/claude-code-mod-review-requests/index.html',
    'レビュー依頼に気づけない問題を Claude Code の Mod で解いた話',
  ],
  [
    'blog/claude-code-mod-review-requests/index.html',
    'class="footnotes"',
  ],
  [
    'ja/blog/claude-code-mod-review-requests/index.html',
    'class="footnotes"',
  ],
  [
    'blog/claude-code-mod-review-requests/index.html',
    'class="tm-code"',
  ],
  [
    'ja/blog/claude-code-mod-review-requests/index.html',
    'class="tm-code"',
  ],
  ['index.html', 'Pelway'],
  ['ja/index.html', 'Pelway'],
  ['index.html', 'hatai-lang'],
  ['ja/index.html', 'hatai-lang'],
  ['index.html', 'Fixing Missed Review Requests with a Claude Code Mod'],
  ['ja/index.html', 'レビュー依頼に気づけない問題を Claude Code の Mod で解いた話'],
  ['index.html', 'Fixing the Clamshell Touch ID Problem with the immurok IK-1 Wireless Fingerprint Key'],
  ['ja/index.html', 'クラムシェルで指紋認証が使えない問題を、ワイヤレス指紋キー immurok IK-1 で解いた話'],
  ['index.html', 'gitz'],
  ['ja/index.html', 'gitz'],
  ['404.html', 'Page not found'],
]

for (const [file, needle] of pages) {
  const path = resolve(root, file)
  if (!existsSync(path)) {
    console.error(`MISSING ${path}`)
    failed += 1
    continue
  }
  const html = readFileSync(path, 'utf8')
  if (!html.includes(needle)) {
    console.error(`CONTENT MISS ${path}: expected "${needle}"`)
    failed += 1
  } else {
    console.log(`OK ${path}`)
  }
}

if (existsSync(resolve(root, '404.html'))) {
  console.log(`OK ${resolve(root, '404.html')}`)
} else {
  console.warn('WARN 404.html not present (acceptable fallback)')
}

process.exit(failed ? 1 : 0)
