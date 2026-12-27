---
publish: true
permalink: blog/rebuilding-this-website
title: 🔨 Rebuilding This Website
description: "How I rebuilt this site on Quartz 5: a publishing pipeline from Obsidian to GitHub Pages, a design system, self-served fonts and icons, a graph you can navigate, and four bugs worth writing down."
created: 2026-12-12
modified: 2026-12-13T03:29:26.446Z
published: 2026-12-13T03:29:26.446Z
tags:
  - web-development
  - quartz
  - security
  - ai-assisted
draft: false
---

### Why rebuild it

The first version of this site ([[🏗️ Building This Website]]) ran on Quartz 4, and I had customised it the quick way: by editing Quartz's own files. It worked, but every upgrade became a merge conflict, so the site stayed frozen on an old version. When Quartz 5 came out, I took the chance to rebuild it properly, with one rule: **never edit the framework**. Everything that makes the site mine had to live in places an upgrade doesn't touch.

### Before and after

Drag the handle (or focus it and use the arrow keys) to compare the old site with the new one.

> [!compare] The home page, in dark mode
> ![[Blog/Media/Rebuild/rebuild-home-before.webp|Before (Quartz 4)]]
> ![[Blog/Media/Rebuild/rebuild-home-after.webp|After (Quartz 5)]]

> [!compare] A blog post, in light mode
> ![[Blog/Media/Rebuild/rebuild-post-before.webp|Before (Quartz 4)]]
> ![[Blog/Media/Rebuild/rebuild-post-after.webp|After (Quartz 5)]]

> [!compare] The home page on a phone
> ![[Blog/Media/Rebuild/rebuild-phone-before.webp|Before]]
> ![[Blog/Media/Rebuild/rebuild-phone-after.webp|After]]

### What changed

- **Upgrades in one command.** All my changes now live in the site's settings file, one stylesheet meant for overrides, and thirteen small plugins of my own written in TypeScript (the contact form, the resume viewer, the onboarding tour, the gallery, this graph, and more).
- **Publishing without touching the code.** I write in Obsidian. Notes I mark with `publish: true` are committed to GitHub by the Quartz Syncer plugin; GitHub Actions then builds the site and deploys it to GitHub Pages. A weekly build also picks up changes to my resume, which I edit on Reactive Resume.
- **A design system instead of one-off tweaks.** A spacing scale, one size for every control, two corner radii, the same focus ring everywhere, and text colours that keep a contrast ratio of at least 4.5:1 in both light and dark mode.
- **Fonts and icons served by the site itself.** No requests to Google Fonts. Emojis in my notes are replaced by one set of line icons (Bootstrap Icons), packed into a font of 8 KB, so they look the same on every system.
- **A graph you can actually use.** The graph view is a copy of Quartz's graph plugin with my changes: titles visible from the start, a view that fits all notes, bigger nodes, and clicking a note opens it straight away.
- **Security basics.** A `security.txt` file, a deploy workflow with the fewest permissions it needs, the graph's two libraries pinned to exact versions and integrity-checked, cookie-free analytics, and no secrets in the repository.

### Four bugs worth writing down

**1. An emoji that refused to change font.** I set a one-colour emoji font for the whole site, yet 🏗️ still appeared in full colour. The cause was invisible: some emojis carry a hidden character (U+FE0F, "variation selector 16") that tells the browser to use the colour emoji font, and Chrome obeys it whatever the CSS says. The fix was a small plugin that removes that character when the site is built, without changing my notes.

**2. 218 KB of fonts for a handful of emojis.** After cutting the emoji font down to the emojis I use, the browser still downloaded the full font files. Two things were wrong. First, my font files declared different weights (an exact `400` on some, a range on others), and Chrome picks the set of files whose declared weight matches exactly. Second, the character ranges of the files overlapped. With one weight range for all of them and ranges that don't overlap, the download went from 218 KB to 15 KB.

**3. A sidebar that disappeared.** After I changed the sort order of the file explorer, it showed nothing, and the console said `__name is not defined`. Quartz turns the sort function into text with `toString()` and runs it in the browser. The build tool had wrapped my named inner functions in a helper called `__name`, which exists at build time but not in the browser. Rewriting the function without named inner functions fixed it.

**4. A graph with no labels.** The graph showed dots but no titles until you zoomed in. Reading the plugin's code, I found that a title's opacity is only calculated when you zoom, and starts at zero. No setting could change that, which is why I made my own copy of the plugin and changed it there.

### How I worked

I used an AI coding agent (Claude Code) as a pair programmer. I set the direction and the constraints, reviewed what it proposed, and tested the result in the browser at phone, laptop and desktop sizes, in light and dark mode. It wrote much of the code and the documentation, and it did the tedious parts quickly: reading minified code, measuring downloads, running checks. The decisions, and the responsibility for them, stayed mine. Working this way taught me as much as writing everything by hand would have, because every change had to be explained and checked before it went in.

### Tools I used

- **[Quartz 5](https://quartz.jzhao.xyz)**: turns my Obsidian notes into the website.
- **[Obsidian](https://obsidian.md)** with **Quartz Syncer**: writing and publishing.
- **GitHub Actions** and **GitHub Pages**: building and hosting.
- **Claude Code**: AI pair programming.
- **VS Code** and **Edge DevTools**: editing, debugging and testing.
- **[Reactive Resume](https://rxresu.me)**: my resume.

### What's next

Write-ups of my labs and projects: what happened, the evidence, how I detected it, and what I would do next.
