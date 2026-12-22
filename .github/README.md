<div align="center">

# Field Notes

**William Bornet-Sédiey · IT & Cybersecurity**

The source of [wbs-pro.github.io](https://wbs-pro.github.io): my notes, lab write-ups and resume,<br>
written in Obsidian and published as a static site.

[![Live site](https://img.shields.io/badge/live_site-wbs--pro.github.io-2563eb?style=flat-square)](https://wbs-pro.github.io)
[![Resume](https://img.shields.io/badge/resume-PDF-2563eb?style=flat-square)](https://wbs-pro.github.io/resume)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-williambornetsediey-0a66c2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/williambornetsediey)
<br>
[![Quartz 5](https://img.shields.io/badge/Quartz-5.5-475569?style=flat-square)](https://quartz.jzhao.xyz)
[![TypeScript](https://img.shields.io/badge/TypeScript-local_plugins-475569?style=flat-square&logo=typescript&logoColor=white)](../local-plugins)
[![GitHub Pages](https://img.shields.io/badge/hosted_on-GitHub_Pages-475569?style=flat-square&logo=github)](https://pages.github.com)

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/home-dark.png">
  <img src="assets/home-light.png" alt="The home page of Field Notes: a short introduction, what I'm looking for, my core skills, a profile card with the resume and contact buttons, and links to the knowledge base, certifications and blog." width="100%">
</picture>

</div>

## What you'll find on the site

| Page                                                                      | What it holds                                                                                                                            |
| ------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **[Resume](https://wbs-pro.github.io/resume)**                            | Viewable in the page and as a PDF, in English and French.                                                                                |
| **[Knowledge Base](https://wbs-pro.github.io/blog/knowledge-base)**       | The operating systems, security solutions, diagnostic, virtualisation, remote-access and automation tools I have worked with.            |
| **[Certifications & Training](https://wbs-pro.github.io/certifications)** | Cybrary courses and virtual labs (SIEM, EDR, IDS, Nmap, Wireshark, Active Directory, cryptography…) and the LetsDefend SOC analyst path. |
| **[Blog](https://wbs-pro.github.io/blog/)**                               | How I approach problems and what I learned building things, this site included.                                                          |

## How it works

```mermaid
flowchart LR
    A["Obsidian vault<br/>(notes marked publish: true)"] -->|Quartz Syncer| B["GitHub<br/>branch v5"]
    B --> C["GitHub Actions<br/>build with Quartz 5"]
    C --> D["GitHub Pages<br/>(live site)"]
```

I write in Obsidian. A plugin commits the notes I mark for publishing straight to this
repository; every push rebuilds the site with [Quartz](https://quartz.jzhao.xyz) and
deploys it to GitHub Pages. A weekly scheduled build renews the expiry date of
`security.txt`.

## Engineering choices

- **Upstream stays untouched.** Quartz is updated with one command. Everything that
  makes this site mine lives outside the upstream files: settings in
  [`quartz.config.yaml`](../quartz.config.yaml), styles in
  [`custom.scss`](../quartz/styles/custom.scss) and small plugins in
  [`local-plugins/`](../local-plugins), so an upgrade doesn't fight my changes.
- **Plugins in TypeScript and Preact**, bundled with esbuild: a contact form, a resume
  viewer, an onboarding tour, an image gallery, a "last updated" line, page stats,
  a navigation bar, a profile card, a scroll-to-top button, a navigable graph view, a
  before/after image slider, a skills map, an on-device translation bar, search engine
  data with `llms.txt`, a `security.txt` emitter, the site's icon, self-served fonts and
  a build-time emoji filter.
- **Privacy by default.** Fonts and icons are served from the site itself (no requests
  to Google Fonts or a font CDN), and analytics use Umami, which sets no cookies.
- **Small and consistent.** Text fonts are cut down to Latin scripts, and a page only
  downloads the weights it uses. Emojis in the notes are swapped for one set of line
  icons ([Bootstrap Icons](https://icons.getbootstrap.com)), packed by a script into an
  8 KB font, so they look the same on every system and follow light and dark mode.
- **Accessible.** Text colours keep a contrast ratio of at least 4.5:1 in both themes,
  and the home page scores 100 for accessibility and SEO in Lighthouse.
- **Least-privilege CI.** The deploy workflow reads the repository by default; only the
  final deploy job gets `pages: write` and `id-token: write`. Contact details for
  security reports are published at
  [`/.well-known/security.txt`](https://wbs-pro.github.io/.well-known/security.txt).

<details>
<summary><b>More screenshots</b></summary>
<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/post-dark.png">
  <img src="assets/post-light.png" alt="A blog post with the navigation bar above it, the profile card on the left and the graph view and table of contents on the right." width="100%">
</picture>

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/phone-dark.png">
    <img src="assets/phone-light.png" alt="The home page on a phone." width="320">
  </picture>
</p>

</details>

## Repository layout

| Path                                                               | What it holds                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [`content/`](../content)                                           | The published notes, written by Quartz Syncer from my vault.          |
| [`quartz.config.yaml`](../quartz.config.yaml)                      | Site settings, theme, plugins and layout.                             |
| [`quartz.ts`](../quartz.ts)                                        | The few settings YAML can't hold.                                     |
| [`quartz/styles/custom.scss`](../quartz/styles/custom.scss)        | The site's look, with its design rules at the top.                    |
| [`local-plugins/`](../local-plugins)                               | My plugins, one folder each.                                          |
| [`.github/workflows/deploy-site.yaml`](workflows/deploy-site.yaml) | Build and deploy.                                                     |
| [`MAINTAINING.md`](../MAINTAINING.md)                              | The owner's manual: how to run, change, publish and upgrade the site. |

To run it locally: `npm ci && npm run install-plugins`, then
`npx quartz build --serve`.

## Credits

Built on [Quartz](https://github.com/jackyzha0/quartz) by Jacky Zhao (MIT). Fonts:
[IBM Plex](https://github.com/IBM/plex) and [Noto Emoji](https://github.com/googlefonts/noto-emoji)
(SIL Open Font License). Icons: [Bootstrap Icons](https://github.com/twbs/icons) (MIT).
Onboarding tour: [Intro.js](https://github.com/usablica/intro.js) (AGPL-3.0). The code is
under the [MIT License](../LICENSE.txt); the notes in `content/` are my own writing.
