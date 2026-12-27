# Instructions for AI assistants

This repository is a personal website (https://wbs-pro.github.io) built with
Quartz 5, a static site generator for Markdown notes. It is a copy of upstream
`jackyzha0/quartz` (remote `upstream`, branch `v5`) plus the site's own
content and settings. Read `MAINTAINING.md` first: it is the owner's manual and
lists which files belong to the site and which to upstream. The owner reads
it in Obsidian: after changing it, if the vault exists on this machine, copy
it to `Documents\Obsidian\Portfolio\_Site manual\Owner's manual.md` (keep that
note's frontmatter and first callout), and keep the task list in
`_Site manual\🧭 Start here.md` in step.

## Rules

- **Never edit files under `quartz/`, `docs/`, `package.json`,
  `package-lock.json` or upstream workflows.** They come from upstream and are
  replaced by `npx quartz upgrade`. Change the site through:
  1. `quartz.config.yaml` (settings, plugins, layout; schema in
     `quartz/plugins/quartz-plugins.schema.json`),
  2. `quartz.ts` (callback options YAML can't express; keep it minimal),
  3. `quartz/styles/custom.scss` (CSS overrides; the one upstream file meant
     for editing),
  4. a plugin in `local-plugins/`.
- Look for an existing option or community plugin (`docs/plugins/`,
  `npx quartz plugin list`) before writing code.
- `content/` holds the published notes. The owner writes them in a separate
  Obsidian vault (`Documents\Obsidian\Portfolio`, outside the repo) and
  Quartz Syncer commits notes marked `publish: true` straight to `v5`. So:
  `git pull` before working; change a note in the vault, not in `content/`
  (a later publish would overwrite it); don't reformat notes or change their
  wording unless asked. Pages with `permalink:` keep URLs from the old site;
  don't remove them. Drafts stay in the vault: everything in `content/` must
  have `publish: true` and no `draft: true`, or the deploy stops
  (`local-plugins/check-content.mjs`).
- Everything in this repository is public. Don't add secrets.
- Work on a branch; `v5` is deployed on every push. Don't push or force-push
  without being asked.

## Commands

```shell
npm ci && npm run install-plugins   # setup (install-plugins also links local-plugins/)
npx quartz build --serve --port 8090 --wsPort 3091   # preview at http://localhost:8090 (8080/3001 are taken by other local services)
npx quartz build                    # build into public/
npm test                            # upstream test suite
npx prettier . --check              # formatting
cd local-plugins && npm run build && npm run check   # after editing a local plugin
cd local-plugins && npm run upgrade-quartz           # upgrade Quartz on a new branch (never pushes)
```

`npm run check` passes with the explorer disabled. With it enabled, it fails
on `Duplicate identifier 'SortDirection'` in the generated
`.quartz/plugins/index.ts`: an upstream bug (5.5 and 5.6), not caused by this site.

## Local plugins (`local-plugins/`)

One folder per component plugin: `scroll-to-top`, `onboarding-tour`
(intro.js 8.7.0, bundled; its v8 theme variables are mapped to the site's colours in `tour.css`), `gallery` (also a transformer and an emitter, `thumbnails.ts`: the strips show 300px WebP copies made at build time, the viewer opens the originals; its `order` must stay above 60, where Quartz resolves links), `page-stats` (writes into the footer's
first line), `last-updated`, `site-nav` (the navigation bar in the `header` slot, links in its options; sticky through `custom.scss`, which sets `.page-header` to `display: contents` and gives the header the top spacing and the page's fixed background; `site-nav.client.ts` slides one highlight element between links; it replaced the explorer, which is disabled with `explorer-helpers`, kept for re-enabling), `toc-follow` (script only: scrolls the TOC to the section being read), `link-helpers` (script only: links to other websites open in a new tab, beyond the notes' own `configuration.links.openLinksInNewTab`; the headings' `#` section links, drawn in `custom.scss`, get a tooltip; `hover-scroll.ts` keeps the highlight of `[!cards]` and `[!projects]` tiles under the mouse while scrolling, with classes `custom.scss` reads next to `:hover`), `explorer-helpers` (script only, disabled: saves folders
opened by name, closes the small-screen menu), `contact-form` (posts to the
form service in its `action` option; Formspree), `resume` (buttons and PDF
viewer on the resume page; the deploy workflow fetches `/resume.pdf` from
Reactive Resume), `profile` (tagline under the title, profile card under the search box on larger screens, whose resume button follows the browser's language: `/resume.pdf` or `/cv.pdf`, both from `resume/` via the deploy workflow, schema.org Person on
the home page), `site-graph` (a copy of `@quartz-community/graph` 1.0.11 with the fixes of 1.1.2,
replacing it; changes marked `site:` in `graph.client.ts`), `image-compare` (a `[!compare]` callout with two images becomes a before/after slider; its images override Quartz's `content-visibility: auto`, which left off-screen sliders 2px tall), `skill-map` (a `[!skills]` callout of "Group: tool, tool" lines becomes chip rows plus an area overview; client scripts share one global scope, so give their functions unique names), `translate-bar` (a bar above the page for browsers not set to English: translates on the reader's device with the browser's Translator API, keeping the page's own elements and anything `translate="no"`; where that API is missing, its button says where the browser's own translator is (no script can open it), and the browser's own offer is hidden only while on-device translation works), and four emitters (`default` export, `category: emitter`):
`site-fonts` (serves the woff2 fonts and draws emojis as Bootstrap Icons
through a generated "Site Icons" font, `ICONS` map in `update-fonts.mjs`,
Noto Emoji for the rest; regenerate with `npm run update-fonts`, which puts a content hash (`?v=`) in each font URL so browsers drop cached copies; `PRELOAD` in `src/index.tsx` preloads the fonts of the first paint by those same URLs; the emoji fonts come first in the font variables, with `font-variant-emoji: text`, or Safari uses Apple's colour emojis)
`site-icon` (the >_ favicon, also the logo next to the site title, `icon-light.svg` in light mode, the tab icon too, through a theme-following script and `favicon.svg`: `icon.svg` is the source, `make-icons.mjs` writes `icons/`; it also writes `static/icon.png`, which `ignorePatterns` keeps Quartz from copying over; the favicon plugin is off), `security-txt` (`/.well-known/security.txt`) and `seo` (`/robots.txt`,
`/llms.txt` and `/llms-full.txt` from the content index; in every page's head
through `additionalHead`: the RSS link, `robots` meta, and JSON-LD WebSite,
BlogPosting (under `blog/`, unless `show-date: false`) or WebPage, and
breadcrumbs, all pointing at the profile plugin's Person `@id`
`https://<baseUrl>/#person`), and two transformers:
`repo-status` (on the rows of a `[!projects]` callout: latest release and maintained/quiet/inactive status of the linked GitHub repository, fetched at build time with the workflow's `GITHUB_TOKEN`, cached 12 h in `node_modules/.cache`; styles in `custom.scss`) and `emoji-text` (removes U+FE0F at build time so every emoji uses the site's
one-colour fonts). Explorer order and filter: `quartz.ts`; its
functions run in the browser after `toString()`, so no named inner functions
(the build wraps them in an `__name` helper the browser lacks). Quartz places one component per plugin, so new features
get their own folder. Follow the design rules at the top of
`quartz/styles/custom.scss` in plugin CSS.

- `src/index.tsx` exports the component constructor by the name in
  `package.json` → `quartz.components` (Quartz loads it from the `./components`
  export).
- Browser code lives in `src/*.client.ts` and is imported as
  `inline:./x.client.ts`; `build.mjs` bundles it to a string used as
  `afterDOMLoaded`. Set up per page in a `nav` listener and register removal
  with `window.addCleanup` (SPA navigation replaces the page without reload).
- `dist/` is committed and used as-is by CI. Rebuild after any `src/` change.
- Register a new plugin with `npx quartz plugin add ./local-plugins/<name>`.

## The site's look

Quartz 5's own layout with a "Slate" look (after OINK's Slate style):
colours and font names in `quartz.config.yaml` → `configuration.theme` (keep
text colours at 4.5:1 contrast or more; `fontOrigin: local`, the files come
from `local-plugins/site-fonts`; the vault's matching CSS snippet is generated by
`local-plugins/obsidian-theme.mjs`, rerun it after changing them), shapes and details
in `quartz/styles/custom.scss`. Navigation: `local-plugins/site-nav`. MAINTAINING.md → "The site's look" lists
each piece. To check a change, screenshot the site at 1920, 1100 and 390px
wide, in light and dark.

## Deployment

`.github/workflows/deploy-site.yaml` builds on push/PR to `v5` and deploys
pushes to GitHub Pages. It runs `npm run install-plugins`, not
`npx quartz plugin install`: the lockfile stores local plugins by absolute
Windows path, which doesn't exist in CI.
