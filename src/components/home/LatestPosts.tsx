import { Link } from '@tanstack/solid-router'
import { getPosts } from '../../lib/posts'
import { localePath, ui, type Locale } from '../../lib/i18n'
import { Section } from './Section'

const MAX_POSTS = 3

export function LatestPosts(props: { locale: Locale }) {
  const t = ui[props.locale]
  const posts = getPosts(props.locale).slice(0, MAX_POSTS)

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(props.locale === 'ja' ? 'ja-JP' : 'en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(`${date}T00:00:00Z`))

  if (posts.length === 0) return null

  return (
    <Section id="latest-posts" title={t.home.latestPostsTitle}>
      <ul class="space-y-8">
        {posts.map((post) => (
          <li>
            <Link
              to={localePath(props.locale, `/blog/${post.slug}`)}
              class="text-lg font-semibold tracking-tight text-fg transition-colors hover:text-accent"
            >
              {post.title}
            </Link>
            <p class="mt-1 text-sm text-muted">
              <time datetime={post.date}>{formatDate(post.date)}</time>
            </p>
            {post.description && (
              <p class="mt-2 text-sm leading-relaxed text-muted">{post.description}</p>
            )}
          </li>
        ))}
      </ul>
      <p class="mt-8">
        <Link
          to={localePath(props.locale, '/blog')}
          class="text-sm font-medium text-accent transition-opacity hover:opacity-80"
        >
          {t.home.viewBlog} →
        </Link>
      </p>
    </Section>
  )
}
