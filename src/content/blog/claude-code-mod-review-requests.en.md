---
title: "Fixing Missed Review Requests with a Claude Code Mod"
description: "Moving from Slack to Teams removed the DM that used to tell me about GitHub review requests. The options I considered, why I dropped them, and the Claude Code Mod that keeps requests inside the dev screen instead."
date: "2026-12-15"
---

> This post was drafted by AI and reviewed and edited by a human (the author).

## The problem

I do my main development locally with Claude Code, and I also develop in the cloud at the same time with Devin and Cursor, so a lot of PRs get created. Reviews of those PRs taking forever was what hurt.

Underneath that, the mechanism for noticing review requests was gone. When we were using Slack, GitHub's Scheduled Reminders were there: every review request came in as a DM from the GitHub Slack app, so I noticed. Now we've moved to Teams, and there is no official feature for that.

Even when I posted a message with a mention in Teams, people wouldn't notice (maybe they did notice, but they'd read it once, think "later", and then forget it. And honestly, Teams mentions feel easier to miss than Slack's did, even when they do arrive).

What was left all depended on individual awareness: going to GitHub to check whether any PRs had you assigned as a reviewer, using a browser with GitHub integration like Arc. So people who didn't notice kept not noticing, and requests concentrated on the people who did.

I get a lot of requests, and I'm also on the side that only sends requests to the fast reviewers. I use the Arc / Dia browser myself, so I'd gotten to where I notice requests right away even without any of this. What I couldn't do anything about was my own PRs being kept waiting.

And when you're focused on developing, you just don't notice in the first place. Having to leave Claude Code just to check was a hassle too.

There was an n8n setup that posted a message to Teams whenever a review request came in, but everyone's requests flowed into it, so it was noise, it never reminded anyone, and it scrolled away right away.

![Before the Mod, and after](/blog/claude-code-mod-review-requests/flow.en.svg)

## Options I considered

I also considered combining GitHub workflows and Teams workflows to send a DM to Teams for every review request, and using Claude Duet or the scheduling features to notify me. Neither was great.

| Option | Why I dropped it |
| --- | --- |
| Send a DM to Teams | Needs IT's permission to add an app, and the settings can't be managed as code |
| Have an agent poll on a schedule | The model has to go and fetch at fixed intervals, which wastes tokens, and managing the setup as code and sharing it across the whole engineering department is hard |

And underneath both, the basic problem stayed: you still had to leave Claude Code to go and get the information.

## What a Mod is

A Mod is a plugin that changes how Claude Code looks and behaves, running inside Claude Code's process as JavaScript / TypeScript event handlers[^mod].

Settings hooks, skills, and MCP servers all work from outside Claude Code. A Mod runs inside, so it can draw a panel in the interface or rewrite the status line. That was exactly what I wanted here: a display that sits in the screen I have open all day while developing, and never scrolls away.

## What I went with

So, a Claude Code Mod. Settings can be managed as code, the same content can be rolled out to everyone easily, and all it does is run the gh command on a schedule and print the result — no wasted tokens, and the result is always deterministic.

The plugin is called review-requests. It's distributed through an internal marketplace and enabled in the project's Claude Code settings (`.claude/settings.json`), so everyone who opens this repository gets exactly the same thing. Rollout took a single PR.

Nothing about making or rolling out the Mod was a struggle, really. You just update the project's Claude Code settings, and the Mod itself — I asked Claude Code to write it and it was done quickly.

How it works:

- With each member's own gh credentials, it calls `gh api graphql` and fetches the review requests addressed to them and their teams. The interval is five minutes, and results are cached locally
- Requests show up in three places: the status line, a panel, and toasts. If at least one request is waiting when a session starts, the panel opens on its own. When a new personal assignment arrives mid-session, a toast appears
- It can also show how long a review has been kept waiting
- No LLM is involved

![How the review-requests plugin works](/blog/claude-code-mod-review-requests/mechanism.en.svg)

The panel can be closed with the × button, and I'd rather people notice and dismiss it than never notice at all. The plugin itself can be improved freely through PRs, so I'll keep improving it as we use it.

Checks run every five minutes, so a new request can take up to about five minutes to appear. I gave up immediacy and took a simple mechanism instead.

## The security line

There isn't one, really. It's managed in an internal private repository, so I figure security only becomes an issue when something is truly bad.

The one thing I did write down as a rule of thumb for allowing plugins: whether approval is needed is judged not by whether code gets executed, but by where the data goes. Only reviewed plugins are allowed, listed by name. This plugin only talks to github.com and a holiday-data source, and the PR data it fetches never gets sent into the model's context.

## Current status

I only got this working and rolled it out today at around 20:00, so I don't know yet how much of an effect it will have. Whether review waits get shorter and the skew in requests evens out — I'll see from here.

[^mod]: A Mod is a JavaScript / TypeScript plugin that runs inside Claude Code's own process. It can hook into events such as tool calls and interface rendering, and run commands or draw UI without using a model turn.
