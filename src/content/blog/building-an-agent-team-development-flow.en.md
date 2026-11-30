---
title: Building a Development Flow Run by an AI Agent Team
description: How I run development of my personal project Pelway with a team of AI agents — the role split, canonical docs, merge queue, and the benefits and friction I have actually observed.
date: 2026-11-18
---

> This article was drafted by AI using the agent-team development flow described below, and reviewed and edited by the author.

I am developing Pelway, a personal project, with a team of AI agents where each role is assigned to a different agent. A conductor, an implementer, a reviewer, and a merge queue handle the work, and I only look at the decision points. This post describes how the flow works, plus the benefits and friction I have observed while running it.

Pelway itself is a service designed to run jobs in a per-task Linux container sandbox. It is not in production yet, but the development flow is already running — and that seemed more worth writing about, so it comes first.

## The Flow

![How a task flows from Issue to merge, and who owns each stage](/img/agent-team-flow.en.svg)

Terminology note: "OK to start" is the `ready-for-agent` label a human attaches to an issue. A sub-issue is a child task under a parent issue, a worktree is a way to give Git work its own directory, and Kodiak is a tool that manages a queue of pull requests waiting to merge.

The roles are split like this.

| Role | Owner | What it does |
| --- | --- | --- |
| Conductor | Grok Bot (substitute: a Claude background session) | Triage issues, dispatch instructions to implementation threads, consolidate review results |
| Implementation | GLM, Devin CLI, etc. (assignment canon: agent-team.toml) | Implement one issue at a time, leave a fixed-format implementer memo |
| Review | Delegated by the implementer (usually a Codex/Devin rotation; multiple reviewers on high-risk PRs) | Review PRs; Claude joins on high-risk PRs and samples |
| QA | pelway-qa (a third GitHub App identity) | Independently verifies required checks and acceptance criteria per head SHA, leaves a pass/fail comment |
| Merge | Kodiak (a hosted merge-queue tool) | Take in PRs carrying the automerge label |
| Judgment | Human (me) | Attach ready-for-agent and move board cards, merge exception-category PRs myself, decide direction |

This table is a simplification of the main roles, and the roster keeps changing: when this was drafted, implementation was GLM only, but Devin CLI joined implementation and review, and review delegation is now issued by the implementer itself.

While the conductor is stopped by its weekly session limit, Claude takes over; the handoff procedure is canonicalized in the spec and a runbook.

![The exception path when the conductor stops: Claude takes over per the runbook](/img/conductor-failover.en.svg)

A task flows in this order. An issue is filed, and anything splittable is broken into sub-issues. Attaching the ready-for-agent label puts the issue onto a GitHub Projects board's Backlog automatically; only the cards I move to Todo become work. The conductor patrols Todo, attaches an agent:working label, and dispatches to an implementation thread; the implementer then delegates the review itself. Today a PR merges only after the review approval, the required checks, and a QA pass comment matching the head SHA — then the conductor attaches the automerge label and Kodiak merges it.

## Mechanisms That Make It Work

Five pieces that should transfer if you want to reproduce this.

**Canonicalization**: handoff procedures, role assignments, and operational rules live in the spec, runbooks, AGENTS.md, and shared skills. Agent memory does not carry across sessions, so anything not written down disappears. Even small rules are systematized — for example, human-facing messages must always render issue and PR numbers as full URL links. For development skills I adopted [mattpocock/skills](https://github.com/mattpocock/skills).

**Implementer memo**: a fixed-format memo that the GLM thread leaves after every task. The fields are: stuck points, ambiguities, assumptions, gaps, and proposals for skills or AGENTS.md. The skeleton looks like this.

```
## Implementer memo
- Stuck points:
- Ambiguities:
- Assumptions:
- Gaps:
- Proposals for skills / AGENTS.md:
```

With this memo, the conductor can issue the next instruction without holding the thread's context.

**Review attribution**: review results must state the assignee, model name, and effort in a fixed format. Which model and effort a PR goes to is decided by its contents — size, changed paths, labels, and the number of review round-trips. PR comments are templated too: the implementer posts a delegation comment carrying the head SHA, and review rounds are recorded under "round N" headings.

**Separate merge queue**: to keep GLM implementation slots from clogging on merge waits, merge handling was split off into Kodiak. Kodiak only takes PRs carrying the automerge label, which only the conductor may attach. The label's conditions are: approval, required checks, a QA pass comment on the same SHA as head, and not falling into an exception category — PRs that do (those past a set number of review rounds, or ones changing GitHub Actions or key configuration) are merged by me directly.

**Visible state**: the biggest mechanism added since drafting is this one. Tasks are filed through a fixed Issue Form, and state labels move on GitHub: agent:working (who holds it), agent:devin, needs-human (waiting on a human decision). A required pr-size check caps diff lines, with a human-approved exception label as the escape path. Role assignments and slot limits live in agent-team.toml as canon, with per-developer overrides in an untracked local file.

## Benefits and Friction (Observed)

Only things that actually happened, not predictions. In raw numbers: about three weeks in, 514 issues have been filed and 342 PRs merged (counted on GitHub on 2026-11-30; at the first draft on 11-18 it was 256 issues and 195 PRs). Since the flow itself was being assembled during the same period, not all 342 went through the flow in its current form.

| Aspect | Benefit | Downside / friction |
| --- | --- | --- |
| Parallelism | Implementation, review, and investigation run in parallel; nothing stalls on a single pending review | The rate limit does not disappear — it moves; once implementation sped up, review and the merge queue clogged |
| Canonical docs | Decisions persist in ADRs, the spec, and shared skills, so no long re-briefings between agents | Rules vanish unless written down, and the upkeep is constant |
| Division of labor | Work splits by model strength (GLM implements, Codex reviews, Claude gives second opinions) | Several subscription usage limits have to be managed at once |
| Human load | I only have to focus on the decision points | The conductor is a single point of failure and stops at its session limit |

As countermeasures, I wrote the substitute procedure into a runbook and made the merge queue independent of the GLM implementation slots. Failures still happen.

One concrete case: a pull request received two approval reviews five minutes apart — a double command. The instruction the primary issued right before stopping, and the one the substitute issued right after taking over, pointed at the same target. It doubled the review effort and left it ambiguous which verdict counted. In response, the runbook now spells out the takeover triggers (the primary has reported no activity for a set period, or has recorded itself as blocked) and the handoff order (reconcile the actual GitHub state against the auxiliary records before acting), plus the principle that the substitute must not create state only it knows about. When the primary returns, it reads the substitute's worklog and continues from the GitHub state.

Delegation is not a rare exception: eleven substitute worklogs were recorded between November 12 and 22 — the conductor was stopping somewhere almost daily. No substitute worklog has been recorded since the 23rd (I won't speculate why). The congestion only relocated, the rate limit itself remains, and the constant effort of writing canonical docs is honestly heavy. A misreading of a usage limit also once caused the implementation slot count to be lowered and reverted on the same day.

![The rate limit moving from implementation to review to the merge queue](/img/bottleneck-moves.en.svg)

## Case Study: One Task's Path Through the Flow

As a concrete example, here is the timeline of the task that fixed the production topology in an ADR (issue and PR numbers omitted, but the order and content follow the actual records).

1. An issue was filed to decide the production placement template as an ADR, and a human attached `ready-for-agent`. Several days passed between filing and the implementation thread opening a draft PR.
2. A GLM implementation thread wrote the ADR text and a structural test that checks its existence and link resolution in a worktree, then opened a draft PR.
3. The reviewer (Devin CLI, in this case) sent it back twice. First: the sandbox controller's placement contradicted the canonical technical spec that defines how the runner sends launch requests. Second: the placement had no path from a task sandbox to the integration gateway at all. Both were design inconsistencies in the document, not style issues. Review results state the assignee, model, and effort — across the rounds, effort was raised medium → high → max.
4. The implementation thread fixed the findings and re-delegated; the third review approved, and once required checks passed the merge queue merged it. About 90 minutes from draft PR to merge.

The rule is that this loop stays closed between the implementation thread and the reviewer, so neither the conductor nor I intervened during those 90 minutes.

### One more: a recent example (review delegation as it works now)

As an example from after the mechanism changed, here is the task that built the desktop client foundation.

1. The window-opening client issue was too large, so a human split it into two via a split-plan comment. The second PR was built stacked on the first, then rebased onto main after the first merged.
2. The implementation thread delegated the review itself, posting delegation comments carrying the head SHA on the PR. It was classified high-risk, so it went to multiple reviewers.
3. Early rounds fell to Claude because Codex hit its usage limit and the delegation failed; once Codex recovered, the two reviewers ran in parallel. Five rounds were recorded under "round N" headings.
4. I merged it myself after verifying an actual screenshot of the opened window. About three and a half hours from draft PR to merge.

Below is an excerpt of the ADR from the first case, edited for this post (the original lives at `docs/adr/0012-production-topology-single-host.md` in the public Pelway repository).

> **Background**: an ADR to fix the production placement policy up front. It explicitly scopes out the actual hosting contract, deployment work, and writing the compose files. The reason for this choice was to keep operations simple, and to use a topology where I can see and understand every part myself when something stops.
>
> **The decision**: production is a single host. Components are declared with Docker Compose, the only public entry point is a Caddy reverse proxy, and host-level scheduled jobs (backups, health checks, security updates) run on systemd timers. Networks are split into edge, app, data, and sandbox; Postgres sits only on `data` with no `ports`, so no path from a sandbox to the DB exists. Hosting is assumed to be domestic in Japan, with no dependency on cloud-specific services like managed databases or object storage. Host hardening — firewall, SSH lockdown, automatic updates — is managed as scripts and configuration in the repository. Rakazo's self-hosted setup was adopted as the template.
>
> **Rejected options and the cost**: Kubernetes was rejected as excessive for the initial scale; migration design will be a separate effort if scale ever demands it. The cost of dropping cloud-specific services is that operational pieces around backups, updates, and monitoring have to be written as compose files and scripts — that work is filed as separate issues.

This flow itself will keep changing, and I will write about it again when it does. If you have questions, feel free to reach me at [me@hatai.dev](mailto:me@hatai.dev).
