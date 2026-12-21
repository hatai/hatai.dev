---
title: "Fixing Missed Review Requests with a Claude Code Mod"
description: "I rebuilt the review-request notifications we lost in the Slack-to-Teams migration as a Claude Code Mod. This post covers the implementation in detail: a single GraphQL search, a shared cache, and waiting times measured in business days."
image: /blog/claude-code-mod-review-requests/og.en.png
date: "2026-12-15"
---

> This post was drafted by AI and reviewed and edited by a human (the author).

I built a plugin with a Claude Code Mod that surfaces GitHub review requests. Requests appear in the status line, a panel, and toasts, and the waiting time for each request is shown in business days. This post covers the problem behind it, the alternatives I considered, and the implementation.

## Background

I develop locally with Claude Code, and at the same time I run Devin and Cursor in the cloud. That produces a lot of PRs, and reviews of those PRs taking a long time had been a persistent problem.

It was not only that requesters could not get noticed — reviewers could not notice either. Back when we used Slack, GitHub's Scheduled Reminders existed: every review request arrived as a DM from the GitHub Slack app. We have since moved to Teams, and there is no official equivalent.

Posting a message with a mention in Teams often does not get noticed. It gets read once, filed under "later", and forgotten. My impression is that Teams mentions are easier to miss than Slack's were.

What was left all depended on individual awareness: checking GitHub yourself, or using a browser with GitHub integration. In practice, people who did not notice kept not noticing, and requests concentrated on the people who did. I receive a lot of requests myself, and I also only send requests to the fast reviewers. I use Arc and its successor Dia, so I was on the side that notices quickly even without any new system — but my own PRs sitting in review queues was not something I could fix from my side.

We did have an n8n setup that posted review requests to Teams. But everyone's requests flowed into the same place, so it was noise. It never reminded anyone, and messages scrolled away fast.

![Before the Mod, and after](/blog/claude-code-mod-review-requests/flow.en.svg)

## Alternatives I considered

| Option | Why I dropped it |
| --- | --- |
| Send a DM via GitHub / Teams workflows for each request | Needs IT's permission to add an app. The settings cannot be managed as code |
| Notify via Claude Duet or scheduling features | The model has to go and fetch at fixed intervals, which wastes tokens. Managing the setup as code and sharing it across the whole engineering department is also hard |

Either way, checking still meant leaving Claude Code to go and fetch the information. What I wanted was a display that lives inside the screen I have open all day while developing, and never scrolls away.

## Why a Mod

A Mod is a plugin that changes how Claude Code looks and behaves, running inside Claude Code's process as JavaScript / TypeScript event handlers[^mod]. Settings hooks, skills, and MCP servers all work from outside Claude Code; a Mod runs inside, so it can draw a panel in the interface and hook into rendering.

Against the requirements here, a Mod had three advantages:

- The display lives inside the Claude Code screen and never scrolls away
- Settings can be managed as code and rolled out to everyone identically
- It runs deterministically without a model, so no tokens are consumed

## Implementation

The plugin is called review-requests. It has two layers: a fetch script (bash) that talks to the GitHub API, and the Mod itself (TypeScript) that renders the UI. The fetch script writes results to a JSON cache file, and both the Mod and the status line script read the same cache.

![How the review-requests plugin works](/blog/claude-code-mod-review-requests/mechanism.en.svg)

### Fetching: one GraphQL search

The fetch script combines GitHub search into a single GraphQL call. The base conditions are `is:pr is:open draft:false` plus the organization filter. Personal assignments use `user-review-requested:@me`; team assignments are `review-requested:@me` minus the personal ones.

The same response also carries what the display needs for each PR: the time and requester of the latest review request, the time the PR became Ready for review if it was requested while still a Draft, and — for the filtering described below — the result of an internal CI check on the head commit. Results are shaped with jq and saved to the cache.

### Cache and polling

The cache lives at `~/.cache/review-requests.json` and is shared by multiple Mod sessions and the status line.

The Mod starts polling when a session starts and runs the fetch script every 300 seconds by default. The script has its own TTL (300 seconds by default): within the TTL it returns the cache without querying GitHub. A lock prevents overlapping fetches.

The status line only reads the cache, so rendering never blocks. If the cache is stale, a refetch runs in the background and the new count appears from the next render.

### Waiting time, in business days

Waiting time is counted from the latest review request addressed to you (or, for team assignments, to your team). If a PR was requested while it was a Draft, the count restarts from when it became Ready for review. A re-request resets the starting point to the latest request.

Elapsed time is evaluated in JST business days, excluding weekends and Japanese public holidays. Within one business day is green, over one is yellow, over two is red. Holiday data is fetched once a day from [holidays-jp](https://holidays-jp.github.io/) and cached; if it cannot be fetched, the judgement falls back to weekends only.

### Three display surfaces

- **Status line**: a Mod cannot rewrite the status line directly, so a dedicated script is configured separately. It shows a count like `👀 N review requests waiting ↗`, and the whole segment is a link that opens the matching list of PRs on GitHub. If you already have a status line, the segment is appended to its output; the original settings are backed up and the original script itself is not modified
- **Panel**: requests are split into personal and team assignments, sorted by waiting time. Each row shows the PR number, title, requester, and waiting time — plus the team name for team assignments. A re-request after you have already reviewed is marked as such. The panel opens automatically at session start if at least one request is waiting (when the terminal is wide enough), and `/reviews` toggles it
- **Toasts**: the personal assignments present at session start form the baseline; only personal assignments added after that are announced. Team assignments never toast. When a conversation is switched with `/clear` or `/resume`, the baseline is rebuilt, so nothing is announced twice

### Cutting the noise

If an internal CI check has determined that a PR already has the required number of human approvals, the PR is treated as not waiting for you. It is excluded from the counts and grouped into a collapsed section at the bottom of the panel. If the determination is withdrawn, the PR returns to waiting — but no toast is sent for that, because right after a push the check temporarily disappears until the new head is evaluated, and announcing every return would be noise.

The config file can also exclude specific authors (such as Dependabot) or teams from the counts.

When a fetch fails, the previous results keep being displayed, together with a warning and the time those results are from. Even when the count is zero, a failure still shows the warning, so an expired gh login never fails silently.

### Configuration

Settings live in `~/.config/review-requests/config.json` and can be overridden with environment variables.

```json
{
  "org": "<target GitHub organization>",
  "cache_ttl_sec": 300,
  "poll_interval_sec": 300,
  "exclude_authors": ["dependabot"],
  "exclude_teams": []
}
```

Prerequisites are `gh` (with the `repo` and `read:org` scopes), `jq`, `curl`, and `bash`.

## Rollout

The plugin is distributed through an internal marketplace and enabled in the project's `.claude/settings.json`.

```json
{
  "extraKnownMarketplaces": {
    "<internal marketplace>": {
      "source": { "source": "github", "repo": "<org>/<marketplace-repo>" },
      "autoUpdate": true
    }
  },
  "enabledPlugins": {
    "review-requests@<internal marketplace>": true
  }
}
```

A single PR with this settings change rolled it out to everyone who opens the repository. Building the plugin itself was quick — I had Claude Code write it, and nothing in particular got in the way.

## The security line

Allowing plugins from an internal marketplace needed a written rule for what is permitted.

Whether approval is required is judged not by whether code gets executed, but by where the data goes. A Mod runs inside Claude Code's process, so in principle it can reach local files and environment variables. That is exactly why the line is drawn at where information gets sent, rather than at the fact that code runs.

Only reviewed plugins are allowed, listed by name. This plugin only talks to github.com and a holiday-data source, and the PR data it fetches never gets sent into the model's context. Distribution is also limited to an internal private repository.

## Current status

I made it usable and rolled it out on 2026-12-15 at around 20:00, so the effect is still unknown. I will watch whether review waiting times get shorter and the skew in requests evens out. The plugin itself can be improved through PRs, so I will keep tuning it as we use it.

[^mod]: A Mod is a JavaScript / TypeScript plugin that runs inside Claude Code's own process. It can hook into events such as tool calls and interface rendering, and run commands or draw UI without using a model turn.
