---
title: "Fixing the Clamshell Touch ID Problem with the immurok IK-1 Wireless Fingerprint Key"
description: "A Mac in clamshell mode can't use Touch ID. I backed the immurok IK-1 wireless fingerprint key on Kickstarter to bring fingerprint unlock and app authentication back — how it works, how it feels in daily use, and the AI-agent fingerprint gate I haven't tried yet."
date: "2026-12-18"
---

> This article was drafted by AI and reviewed and edited by the author.

When you use a Mac in clamshell mode — lid closed, connected to an external display — Touch ID is unavailable. Screen unlock and every authentication prompt from an app fall back to typing your password. I fixed that with the [immurok IK-1](https://immurok.com/ik-1/), a wireless fingerprint key I backed on Kickstarter. This post covers how the product works and what it is like to use with a Mac day to day.

## The problem: no Touch ID in clamshell mode

The Touch ID sensor sits on the MacBook itself, and in clamshell mode the lid is closed, so there is nothing to touch. One option is to switch to a Magic Keyboard with Touch ID, but I did not want to give up the keyboard I already use. What I wanted was a fingerprint reader that is independent of the keyboard.

The immurok IK-1 fills exactly that gap: a standalone wireless fingerprint key for desktop Macs, Windows PCs and Linux machines that have no fingerprint reader of their own. Its Kickstarter campaign ran in August 2026 and, according to the maker, closed with 4,634 backers pledging S$480,299. The price is US$69. I backed it there, and my unit arrived recently.

## The product

The IK-1 measures 44 × 44 × 14.2 mm in a CNC-machined aluminum body and weighs about 40 g. It is fingertip-sized — on the desk it sits next to the keyboard like a small accessory. It connects over Bluetooth LE and pairs with up to two computers. The 110 mAh battery charges over USB-C (charging only; the port carries no data), and the maker rates it at over a month per charge.

The sensor is capacitive, with matching rated at under 500 ms, and up to five fingerprints can be enrolled. Supported systems are macOS 13 or later, Windows 10/11, and major Linux distributions.

![The immurok IK-1 on my desk, between the keyboard and the trackball](/blog/immurok-ik-1-clamshell-fingerprint-key/desk.jpg)

## How it works

On macOS, the IK-1 works through a menu bar app combined with a PAM module[^pam]. Screen unlock and administrator prompts such as sudo become a fingerprint touch instead of a password entry. Those are also my main uses: unlocking the screen, and approving the authentication prompts some apps raise.

The security design turns on how fingerprints are handled. Templates are stored on the device, and matching happens on the device as well. What crosses Bluetooth is only an HMAC-signed "match succeeded" notification — never fingerprint data. Pairing uses an ECDH (P-256) key exchange, firmware updates are signed and downgrades are refused, and opening the case of a paired unit trips a tamper switch that wipes it. There is no account, no server and no telemetry, and the companion apps are open source under Apache 2.0 ([github.com/immurok](https://github.com/immurok)).

One boundary worth stating: the IK-1 is not a FIDO or passkey device. Website sign-in is out of scope — it works one layer down, on the machine in front of you — and the maker says so plainly in their FAQ. It sits next to a security key like a YubiKey rather than replacing one.

## Using it

The first thing I noticed is the freedom of placement. Being wireless, it sits between my keyboard and trackball, right where my hand already goes. The size and the aluminum finish feel right, and it does not look cheap on the desk.

Setup was easy. The official app is clear to follow, pairing and fingerprint enrolment included. Unlocking now takes a single touch, and the "just rest a finger" feeling that clamshell mode had taken away is back. So far I have no complaints.

What I cannot judge yet is battery life in practice. The rating says over a month, but I have not used it long enough to verify that. That verdict will have to wait.

## Not tried yet: the fingerprint gate for AI agents

The IK-1 has one more feature I have not used yet: a fingerprint gate for AI coding agents.

The idea is to wrap privileged commands in `imk run --agent --`:

```shell
imk run --agent -- sudo systemctl restart api
imk run --agent -- git push origin main
```

When an agent runs a command this way, an overlay shows the verbatim command — no summary, no paraphrase — and nothing runs until you touch the IK-1. Dismiss the overlay, or let 30 seconds pass, and the subprocess receives SIGTERM while the wrapper exits with code 77, which the agent reads as "the user said no" and does not retry. On approval, a single touch also covers sudo's pre-authorization (five minutes), SSH signing and secret reads inside that subprocess. API keys can live on the device with only `imk://` URIs written in `.env`; after your touch, the real values are injected into the child process's environment at exec time, so neither the agent nor its transcript ever sees them.

I hand development work to coding agents every day, and how to approve their privileged operations is a constant question. Reducing approval to "read the actual command on screen, then physically place your finger" carries a different weight from clicking Allow in a software dialog. I have not tried this yet; when I do, it deserves a follow-up post.

## Closing

For a Mac that lacks a fingerprint reader because it lives in clamshell mode or on a desktop, the immurok IK-1 adds back exactly the missing piece. For my uses — screen unlock and app authentication prompts — it does what I bought it for. Measuring the battery and testing the agent gate are homework for later.

[^pam]: PAM (Pluggable Authentication Modules) — the mechanism macOS and Linux use to plug in and extend authentication methods for login, sudo and similar prompts.
