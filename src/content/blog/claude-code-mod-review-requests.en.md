---
title: "Fixing Missed Review Requests with a Claude Code Mod"
description: "Moving from Slack to Teams removed the DM that used to tell me about GitHub review requests. The options I considered, why I dropped them, and the Claude Code Mod that keeps requests inside the dev screen instead."
date: "2026-12-15"
---

> This post was drafted by AI and reviewed and edited by a human (the author).

## The problem

I develop locally with Claude Code, and at the same time I run Devin and Cursor in the cloud. That produces a lot of PRs, and reviews of those PRs taking a long time was genuinely painful.

Underneath that, the mechanism for noticing review requests was gone. Back when we used Slack, GitHub's Scheduled Reminders existed: every review request arrived as a DM from the GitHub Slack app, and that is where I noticed it. We have since moved to Teams, and there is no official equivalent.

Even posting a message with a mention in Teams often does not get noticed. It gets read once, filed under "later", and forgotten. My impression is that Teams mentions are easier to miss than Slack's were.

What was left all depended on individual awareness. Go and check GitHub yourself. Use a browser with GitHub integration. In practice, people who did not notice kept not noticing, and requests concentrated on the people who did.

I receive a lot of requests myself, and I also only send requests to the fast reviewers. I use Arc and its successor Dia, so I was on the side that notices quickly even without any new system. What bothered me was my own PRs being kept waiting.

Focus made it worse. Having to leave Claude Code just to check had been quietly bothering me too.

We did have an n8n setup that posted review requests to Teams. But everyone's requests flowed into the same place, so it was noise. It never reminded anyone, and messages scrolled away fast.

![Before the Mod, and after](/blog/claude-code-mod-review-requests/flow.en.svg)

## Options I considered

I considered combining GitHub workflows and Teams workflows to send a DM for each request, and using Claude Duet or the scheduling features to send notifications. Neither was convincing.

| Option | Why I dropped it |
| --- | --- |
| Send a DM to Teams | Needs IT's permission to add an app, and the settings cannot be managed as code |
| Have an agent poll on a schedule | The model has to go and fetch at fixed intervals, which wastes tokens. Managing the setup as code and sharing it across the whole engineering department is also hard |

Either way, the underlying structure — leaving Claude Code to go and fetch the information — stayed unsolved.

## What a Mod is

A Mod is a plugin that changes how Claude Code looks and behaves, running inside Claude Code's process as JavaScript / TypeScript event handlers[^mod].

Settings hooks, skills, and MCP servers all work from outside Claude Code. A Mod runs inside, so it can draw a panel in the interface or rewrite the status line. That was exactly what I wanted here: a display that sits in the screen I have open all day while developing, and never scrolls away.

## What I adopted

So I adopted a Claude Code Mod. Settings can be managed as code. The same setup can be rolled out to everyone easily. And all it does is run the gh command on a schedule and print the result, so no tokens are consumed and the result is always deterministic.

The plugin is called review-requests. It is distributed through an internal marketplace and enabled in the project's Claude Code settings (`.claude/settings.json`), so everyone who opens this repository gets exactly the same setup. Rolling it out took a single PR. Building it was quick too — I had Claude Code write it, and nothing in particular got in the way.

The mechanism is deliberately simple.

- Using each member's own gh credentials, it calls `gh api graphql` and fetches the review requests addressed to them and their teams. The interval is five minutes, and results are cached locally
- Requests show up in three places: the status line, a panel, and toasts. If at least one request is waiting when a session starts, the panel opens on its own. When a new personal assignment arrives mid-session, a toast appears
- It also shows how long each review has been kept waiting
- No LLM is involved

![How the review-requests plugin works](/blog/claude-code-mod-review-requests/mechanism.en.svg)

The panel can be closed with the × button. Being seen and dismissed beats never being noticed at all. The plugin itself can be improved freely through PRs, so I will tune the balance as we use it.

Because checks run every five minutes, a new request can take up to about five minutes to appear. I traded immediacy for a simple mechanism.

## The security line

Honestly, there is no special line. It is managed in an internal private repository, so I figure security only becomes an issue when something is truly bad.

The one thing I did write down as a rule for allowing plugins: whether approval is needed is judged not by whether code gets executed, but by where the data goes. Only reviewed plugins are allowed, listed by name. This plugin only talks to github.com and a holiday-data source, and the PR data it fetches never gets sent into the model's context.

## Current status

I made it usable and rolled it out today (2026-12-15) at around 20:00. How much of an effect it will have is still unknown. Whether review waits get shorter and the skew in requests evens out — I will see from here.

[^mod]: A Mod is a JavaScript / TypeScript plugin that runs inside Claude Code's own process. It can hook into events such as tool calls and interface rendering, and run commands or draw UI without using a model turn.
