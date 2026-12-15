---
title: "Fixing Missed Review Requests with a Claude Code Mod"
description: "Moving from Slack to Teams removed the DM that used to tell me about GitHub review requests. The options I considered, why I dropped them, and the Claude Code Mod that keeps requests inside the dev screen instead."
date: "2026-12-15"
---

> This post was drafted by AI and reviewed and edited by a human (the author).

## The problem

I kept missing it when someone assigned me as a reviewer on GitHub.

Back when we used Slack, GitHub's Scheduled Reminders covered this. Every review request arrived as a DM from the GitHub Slack app, and that is where I noticed it. We have since moved to Teams, and there is no official equivalent.

What was left all depended on individual awareness. Go and check GitHub yourself. Use a browser with GitHub integration. In practice, people who did not notice kept not noticing, and requests piled up on the people who did.

Focus made it worse. Checking meant leaving Claude Code for a moment, which had been quietly bothering me too.

We did have an n8n setup that posted review requests to Teams. But everyone's requests flowed into the same place, so it was noise. It never reminded anyone, and messages scrolled away fast.

## Options I considered and dropped

Combine GitHub Actions with Teams workflows and send a DM for each request. That needs IT's permission to add an app, and the settings cannot be managed as code.

Have an agent poll on a schedule. That runs the model at fixed intervals, which wastes tokens. Managing the setup as code and sharing it across the whole engineering department is also hard.

Either way, the underlying structure — leaving Claude Code to go and fetch the information — stayed unsolved.

## What I adopted

I built a plugin with a Claude Code [Mod](https://code.claude.com/docs/en/plugins/mods/overview)[^mod] that surfaces review requests. It is distributed through an internal marketplace and enabled in the project settings, so everyone who opens this repository gets the same setup. Rolling it out took a single PR.

The mechanism is deliberately simple.

- Using each member's own gh credentials, it calls `gh api graphql` and fetches the review requests addressed to them and their teams. The interval is five minutes, and results are cached locally
- Requests show up in the status line, a panel, and toasts. If at least one request is waiting when a session starts, the panel opens on its own. When a new personal assignment arrives mid-session, a toast appears
- No LLM is involved. It only displays gh output, so results are deterministic and no tokens are consumed

Because checks run every five minutes, a new request can take up to five minutes to appear. I traded immediacy for a simple mechanism.

## Where I drew the security line

Allowing plugins from an internal marketplace needed one rule.

Whether approval is required is decided not by whether code gets executed, but by where the data goes. On top of that, only reviewed plugins are allowed, listed by name. This plugin only talks to github.com and a holiday-data source, and the PR data it fetches is never sent into the model's context.

## Current status

I made it usable and rolled it out today (2026-12-15) at around 20:00. How much it helps is still unknown. I will watch for a while and see whether the skew in review requests evens out.

[^mod]: A Mod is a JavaScript / TypeScript plugin that runs inside Claude Code's own process. It can hook into events such as tool calls and interface rendering, and run commands or draw UI without using a model turn.
