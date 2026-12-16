---
title: "Canvas, WebGL, Audio and Font Fingerprinting Explained: What Each One Reveals"
description: Learn how canvas, WebGL, audio and font fingerprinting work, what each reveals, how browsers defend against them and why profiles need consistent values.
seoTitle: Canvas, WebGL, Audio and Font Fingerprinting Explained
author: Oscar Odero
date: 2026-12-16
---
A website can ask your browser to draw a hidden image, render a 3D scene, process a silent sound and measure some text, then turn the results into a number that helps recognize your device. This guide explains how canvas, WebGL, audio and font fingerprinting work, what each one reveals, how browsers defend against them and what it means when you manage several browser profiles.

## What are canvas, WebGL, audio and font fingerprinting? The short answer

**They are four ways a website can read how your device draws graphics, renders 3D, processes sound and displays text, and then combine the results into a signal that helps recognize your browser.** None needs a permission prompt, and each result is usually one piece of a larger fingerprint. For the basics, start with [what browser fingerprinting is](/blog/what-is-browser-fingerprinting).

## The four signals at a glance

| Signal | What a site does | What it mostly reflects |
|---|---|---|
| Canvas | Draws hidden text and shapes, then reads the pixels | Graphics stack, text rendering, fonts |
| WebGL | Renders a 3D scene and reads graphics settings | GPU, driver and operating system |
| Audio | Processes a generated sound without playing it | Audio software and hardware behavior |
| Fonts | Measures how text renders in many font names | Installed fonts, which differ by system |

## Canvas fingerprinting

A script creates a hidden canvas element, draws text and shapes, and reads the pixels back. The same instructions can produce slightly different pixels on different machines because of graphics drivers, font rendering and anti-aliasing. The script hashes the result.

Princeton researchers measured this in the wild. Their [Web Census](https://webtransparency.cs.princeton.edu/webcensus) found canvas fingerprinting on 14,371 sites in a January 2016 crawl, and noted that its use had shifted from behavioral tracking toward fraud detection. That is an old snapshot, so treat it as evidence the technique is real, not as a current count.

## WebGL fingerprinting

WebGL has two parts. A script can render a scene and hash the output, much like canvas. It can also read the graphics settings the browser reports. MDN documents the [WEBGL_debug_renderer_info extension](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info), which exposes the vendor and renderer strings of the graphics driver. MDN says this information should only be used in edge cases such as debugging GPU problems, and that in Firefox the extension is disabled when `privacy.resistFingerprinting` is on.

Why it matters: the renderer string names your GPU. That string must make sense next to your operating system and user agent.

## Audio fingerprinting

A script uses the Web Audio API to generate a signal, run it through processing nodes without playing anything, and measure the output. Small numeric differences between devices can form a signal. The same Princeton study reported audio fingerprinting scripts in the wild, which it described as a technique not measured before.

## Font fingerprinting

Fonts leak in two ways. A site can test a long list of font names and see which ones your system actually has. A common method measures how wide text renders in each candidate font. The Princeton study found canvas-based font fingerprinting on 3,250 first-party sites in its crawl.

The font list is doubly revealing. It can be unusual, and it also hints at the operating system and installed software, because different systems ship different fonts.

## How browsers defend against these signals

Brave's [explanation of its fingerprinting defenses](https://brave.com/privacy-updates/4-fingerprinting-defenses-2.0/) describes two strategies:

- **Make everyone look similar.** Reduce the number of possible values a feature returns, or remove the feature. Firefox's WebGL change above is an example.
- **Make every session look different.** Add small random changes, which Brave calls farbling. Brave says its values come from a seed that changes per session and per site, and its [fingerprinting wiki](https://github.com/brave/brave-browser/wiki/Fingerprinting-Protections) lists canvas and audio among the randomized features.

Both have trade-offs. Blocking can break sites that rely on the feature, and randomization means your value changes. That second point matters for profiles.

## What this means for browser profiles

For privacy, a value that changes every session can be useful. For a profile you use for real work, you usually want something different: **a stable value that belongs to that profile.** A logged-in account that shows a different canvas result on every visit looks odd to a site that compares visits.

Aim for three qualities:

1. **Stable within a profile.** The same result after a restart.
2. **Different between profiles.** Two profiles should not share one rendering result.
3. **Consistent across signals.** The pieces should tell one story.

| Mismatch | Why it can stand out |
|---|---|
| A Windows user agent with a GPU string that belongs to another system | Platform and graphics disagree |
| A font list that does not suit the stated operating system | Fonts contradict the platform |
| Canvas that changes on every reload | The value is unstable |
| Two profiles with identical rendering hashes | They look like one device |

Our guide to [what a user agent is](/blog/what-is-a-user-agent-browser-profiles) covers the platform side of this consistency.

## How to test each signal in a profile

1. Open the profile and visit a test page such as [BrowserLeaks Canvas](https://browserleaks.com/canvas). Note the hash.
2. Reload and restart the profile. The result should stay the same if you want a stable value.
3. Open a second profile and compare. The results should differ.
4. Check the WebGL page. The renderer should fit the operating system you intend to show.
5. Check the fonts page. The list should look plausible for that platform.
6. Run a full check with our [fingerprint testing guide](/blog/how-to-check-your-browser-fingerprint) and retest after updates.

## How VertexStealth fits in

[VertexStealth](/antidetect-browser) lets you configure canvas, WebGL and audio overrides and platform-aware font lists for each profile, next to the user agent, screen, hardware values and proxy. The [product preview](/product-preview) shows the fingerprint settings and checks, and the [features list](/features) covers the full set. Overrides help you build a coherent profile, but no setup can promise how a website will treat a session, so test every profile you rely on.

## Frequently asked questions

### What is canvas fingerprinting?

It is a technique where a script draws hidden graphics and reads back the pixels. Small differences between devices make the result a signal.

### Can a website see my graphics card?

Often, through WebGL renderer information. Some browsers and privacy settings limit or disable it.

### Is randomizing my canvas result enough?

Not always. Random values change each time and can stand out, and other signals still need to agree with each other.

## Use profiles responsibly

Separate profiles are tools for organizing legitimate work. Follow each platform's terms and our [acceptable use policy](/acceptable-use).

Ready to test your own setup? Visit the [VertexStealth homepage](/), explore [multi-profile management](/multi-profile-management) or read [how it works](/how-it-works).

## Sources and further reading

- [The Princeton Web Census](https://webtransparency.cs.princeton.edu/webcensus), Princeton WebTAP project.
- [WEBGL_debug_renderer_info extension](https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info), MDN Web Docs.
- [Fingerprinting defenses 2.0](https://brave.com/privacy-updates/4-fingerprinting-defenses-2.0/), Brave.
- [Fingerprinting Protections](https://github.com/brave/brave-browser/wiki/Fingerprinting-Protections), Brave browser wiki.
