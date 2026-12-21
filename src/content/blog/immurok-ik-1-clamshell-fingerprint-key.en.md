---
title: "Fixing the Clamshell Touch ID Problem with the immurok IK-1 Wireless Fingerprint Key"
description: "A Mac in clamshell mode can't use Touch ID. I backed the immurok IK-1 wireless fingerprint key on Kickstarter to bring fingerprint unlock and app authentication back — how it works, how it feels in daily use, and the AI-agent fingerprint gate I haven't tried yet."
date: "2026-12-18"
---

> This article was drafted by AI and reviewed and edited by the author.

![The immurok IK-1 on my desk, between the keyboard and the trackball](/blog/immurok-ik-1-clamshell-fingerprint-key/desk.jpg "The IK-1 on my desk, between the keyboard and the trackball")


You come back to your desk. The screen is locked. You type your password. You go make coffee, come back, and it is locked again. Password again.

When your MacBook lives in clamshell mode — lid closed, external display and keyboard — this is the daily loop. The Touch ID sensor is on the MacBook itself, and with the lid shut there is nothing to touch. Each password takes seconds, but the repetition wears on you.

What ended the loop for me was the [immurok IK-1](https://immurok.com/ik-1/), a wireless fingerprint key I backed on Kickstarter. I have been using it for a while now and like it a lot, so here it is.

https://immurok.com/ik-1/

## All I wanted was the Touch ID part

The obvious fix is a Magic Keyboard with Touch ID. But I use a split keyboard, so replacing the keyboard was never on the table.

Some time ago I saw something delightful on X: someone had extracted just the Touch ID part from a Magic Keyboard and was using it as a standalone fingerprint reader. That, I thought. That is exactly what I want — a small device that does fingerprint authentication and nothing else, independent of the keyboard.

A while later, an email from Kickstarter introduced me to the IK-1: a standalone wireless fingerprint key for desktop Macs, Windows PCs and Linux machines with no fingerprint reader of their own. The "that" I had wanted was simply a product now.

Its campaign ran in August 2026 and, according to the maker, closed with 4,634 backers pledging S$480,299. The list price is US$69; my pledge was about ¥12,000, and the wait from backing to delivery was about two months. What convinced me was the price, the wireless design, the open source, and the AI-agent fingerprint gate I will get to below. Since it was not an expensive purchase, I never really worried about the usual Kickstarter risk of it not shipping, and apart from the shipping notice I did not follow the progress updates.

## The product

It measures 44 × 44 × 14.2 mm in a CNC-machined aluminum body and weighs about 40 g — a small square that sits on a fingertip. It comes in Silver, Starlight and Sky Blue; I picked the safe option, Silver.

It connects over Bluetooth LE and pairs with up to two computers. The 110 mAh battery charges over USB-C (charging only; the port carries no data), and the official rating is over a month per charge. The sensor is capacitive, with matching rated at under 500 ms, and up to five fingerprints can be enrolled. Supported systems are macOS 13 or later, Windows 10/11, and major Linux distributions.

![The immurok IK-1 in hand (image: immurok official site)](/blog/immurok-ik-1-clamshell-fingerprint-key/official-in-hand.webp "The IK-1 in hand (image: immurok official site)")

## How it works: fingerprints never leave the device

On macOS, a menu bar app runs the show. Administrator prompts such as sudo go through a PAM module[^pam], and screen unlock through a dedicated helper path; either way, a password entry becomes a fingerprint touch. Those are also my main uses: unlocking the screen, and approving the authentication prompts some apps raise.

The fingerprint handling is reassuringly designed. Templates are stored on the device, and matching happens on the device as well. What crosses Bluetooth is only an HMAC-signed "match succeeded" notification — never fingerprint data. Pairing uses an ECDH (P-256) key exchange, firmware updates are signed and downgrades are refused, and opening the case of a paired unit trips a tamper switch that wipes it. There is no account, no server and no telemetry. The companion apps are open source under Apache 2.0 ([github.com/immurok](https://github.com/immurok)); the firmware and hardware are source-available under BSL 1.1, converting to Apache 2.0 in 2030.

I did not follow the progress updates myself, but the maker apparently published even the unflattering parts on their blog — pilot-run defects, a security vulnerability they found, and how they fixed them. For a device you entrust with something like a fingerprint, being able to see inside it, and how it is made, was one of my reasons for buying. Personally, I had no resistance to entrusting it in the first place.

One thing to say up front: the IK-1 is not a FIDO or passkey device. It cannot sign you in to websites, and the maker says so plainly in their FAQ.

> A YubiKey and passkeys prove who you are to a website. immurok removes password friction on the machine in front of you: screen unlock, sudo, admin prompts, SSH and Git signing.
>
> — Source: immurok official site, FAQ

It sits next to a security key like a YubiKey rather than replacing one.

## Using it: three times a day, and every time counts


Getting started was almost anticlimactically easy: install the official app, pair by following the on-screen steps, enroll your fingerprints, and you're done. On a Mac you can also install it with Homebrew:

```shell
brew install --cask immurok/tap/immurok
```

It is the maker's official tap and installs the same signed package as the direct download — the app, the `imk` CLI, and the PAM module in one go. I enrolled two fingerprints: my right index and middle fingers. The app supports Japanese out of the box, and its explanations are simple and clear. The paper manual is English only, but the English is gentle and the diagrams are good, so you can set it up by feel.

https://github.com/immurok/homebrew-tap

Out of the box, the first impression was how light and small it is. The finish is properly done, too — nothing about it feels cheap. Being wireless, it can sit anywhere; mine currently lives on top of the monitor stand.

In practice I touch it about three times a day. Counted coldly, that is not much. And yet not having to type my password each time is a genuine relief — the moment I feel glad I bought it is, predictably, the moment macOS asks for my password. Besides screen unlock, I use it to unlock password managers like 1Password and for System Settings authentication.

Honestly, recognition is a little slower and a little less accurate than Touch ID. If I had to name one shortcoming, this is it — Touch ID-level speed would make it perfect. It is not enough to bother me, though. What I like is that the lamp on the unit shows by how it lights whether authentication went through, and when it does not, you can roughly tell why. That said, my fingerprint has never actually failed to read so far, so what happens on failure is still unseen. It has worked fine on winter fingers too — although my hands do not dry out much, so take that with a grain of salt.

The unlock flow itself feels almost identical to Touch ID. Right after waking from sleep there can be a short wait while Bluetooth reconnects, and the light on the unit tells you whether it has connected.

Battery life is still an open question. The entire track record so far is this: the unit arrived 60 % charged, and I have not charged it since. Verifying the official "over a month" figure will take more time. The battery itself, by the way, is a standard-size cell you can swap yourself — after unpairing first, since opening the case trips the tamper switch.

## Not tried yet: telling an AI agent "wait" with a fingerprint

The IK-1 has one more feature I have not used yet: a fingerprint gate for AI coding agents. One line on the maker's page sums the idea up well:

> Agents do not have fingers, which turns out to be the useful part.
>
> — Source: immurok official site

An agent has no fingers — which is exactly why placing yours is proof of human involvement.

![The fingerprint gate flow for AI agents (image: immurok official site)](/blog/immurok-ik-1-clamshell-fingerprint-key/official-agent-flow.webp "The fingerprint gate flow for AI agents (image: immurok official site)")

The mechanism is simple: wrap privileged commands in `imk run --agent --`.

```shell
imk run --agent -- sudo systemctl restart api
imk run --agent -- git push origin main
```

When an agent runs a command this way, an overlay shows the command itself — the verbatim text, no summary, no paraphrase. Touch the IK-1 and it runs. Dismiss the overlay, or let 30 seconds pass, and the subprocess receives SIGTERM while the wrapper exits with code 77, which the agent reads as "the user said no" and does not retry. On approval, a single touch also covers sudo's pre-authorization (five minutes), SSH signing and secret reads inside that subprocess. API keys can live on the device with only `imk://` URIs written in `.env`; after your touch, the real values are injected into the child process's environment only, so neither the agent nor its transcript ever sees them.

I hand development work to coding agents every day, and how to approve their privileged operations is a constant question. Reducing approval to "read the actual command on screen, then physically place your finger" carries a different weight from clicking Allow in a dialog. When I try it, I want to start with Claude Code's approvals in general. Pairing with a second computer is also on the list but still untouched. Either way, there will be a follow-up post.

## Closing

For a Mac that lacks a fingerprint reader because it lives in clamshell mode or on a desktop, the immurok IK-1 adds back exactly the missing piece. I would recommend it to anyone who uses a keyboard without Touch ID and finds typing a password at every approval tedious; for a product shipped from overseas, the price is not unreasonable either. Measuring the battery and testing the agent gate are homework for later.

[^pam]: PAM (Pluggable Authentication Modules) — the mechanism macOS and Linux use to plug in and extend authentication methods for login, sudo and similar prompts.
