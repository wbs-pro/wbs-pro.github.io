# Maintaining this site

How to run, change, publish and upgrade https://wbs-pro.github.io by hand.
Commands are for PowerShell or Git Bash, run from the repository folder.

## What lives where

| Path                                                                  | What it is                                                                                                                        | Yours or upstream's? |
| --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `content/`                                                            | The published notes, written by Quartz Syncer from the Obsidian vault.                                                            | yours (generated)    |
| `quartz.config.yaml`                                                  | All site settings: title, colors, analytics, which plugins run and where.                                                         | yours                |
| `quartz.ts`                                                           | The few settings YAML can't hold (explorer order and hidden pages, the `dated` condition behind `show-date`).                     | yours (small edit)   |
| `quartz.lock.json`                                                    | Which plugin versions are installed. Updated by Quartz commands; commit it.                                                       | yours (generated)    |
| `local-plugins/`                                                      | This site's own features: scroll-to-top, tour, gallery, page stats, and more.                                                     | yours                |
| `.github/workflows/deploy-site.yaml`                                  | Builds and publishes the site when `v5` is pushed.                                                                                | yours                |
| `.github/dependabot.yml`                                              | Which dependency update PRs GitHub opens.                                                                                         | yours (edited)       |
| `.github/README.md`, `.github/assets/`                                | The page visitors see on GitHub (it replaces upstream's `README.md` there), with screenshots. Retake them after a visible change. | yours                |
| `.vscode/extensions.json`                                             | Recommended VS Code extensions.                                                                                                   | yours                |
| `MAINTAINING.md`, `AGENTS.md`, `CLAUDE.md`                            | This guide and the instructions for AI assistants.                                                                                | yours                |
| everything else (`quartz/`, `docs/`, `package.json`, other workflows) | Quartz itself.                                                                                                                    | upstream: don't edit |

Rule of thumb: **don't edit files under `quartz/`**. In Quartz 5, changes there
are overwritten or conflict on upgrade. Change the site through
`quartz.config.yaml`, `quartz/styles/custom.scss` (CSS that overrides
everything) or a plugin in `local-plugins/`.

The full Quartz documentation is at https://quartz.jzhao.xyz, and a copy for
exactly this version is in `docs/` (preview it with `npm run docs`).

## First-time setup on a computer

1. Install [Node.js](https://nodejs.org) 22.22 or newer and [Git](https://git-scm.com)
   (on Windows choose "Git from the command line and also from 3rd-party software").
2. Clone and install:

   ```shell
   git clone https://github.com/wbs-pro/wbs-pro.github.io.git
   cd wbs-pro.github.io
   git switch v5
   npm ci
   npm run install-plugins
   ```

3. Open the folder in VS Code and accept the recommended extensions.

## Writing and previewing

Notes are written in the Obsidian vault `Documents\Obsidian\Portfolio`, which
lives outside this repository: drafts and private notes stay on your computer.
Only notes you publish (next section) are copied into `content/` on GitHub.
Anyone can read `content/` there, even notes the site doesn't show, so the
deploy first checks that each one has `publish: true` and isn't a draft
(`local-plugins/check-content.mjs`). If not, it stops, the live site stays as
it was, and the failed run on the **Actions** tab names the files.
The vault has its own backup: the Git plugin in Obsidian saves it every
10 minutes, while Obsidian is open, to a **private** GitHub repository
(`obsidian-portfolio-vault`). Never make that repository public: it holds the
drafts and private files. How to get a file or the whole vault back is in the
vault's `_Site manual/🧭 Start here.md`.

To preview on this computer before publishing:

1. `git pull` (gets what Quartz Syncer published).
2. Preview the site:

   ```shell
   npx quartz build --serve --port 8090 --wsPort 3091
   ```

   Open http://localhost:8090. The page reloads when you save a note.
   (Quartz's default port, 8080, is taken on this computer by a Docker
   nginx container: with it, the browser shows "Welcome to nginx!" instead of
   the site. Any free port works.)
   Stop the preview with `Ctrl+C`.

Useful frontmatter (the block between `---` lines at the top of a note):

| Field                       | Effect                                                                   |
| --------------------------- | ------------------------------------------------------------------------ |
| `publish: true`             | Sent to the site by Quartz Syncer. Without it the note stays private.    |
| `draft: true`               | Not a page yet: leave `publish` off. If both are on, the deploy stops.   |
| `unlisted: true`            | Published, but left out of the explorer, search, graph, RSS and sitemap. |
| `permalink: blog/some-name` | Fixed URL for the page, whatever the file is called.                     |
| `aliases: [old-name]`       | Extra URLs that redirect to the page.                                    |
| `created: 2025-01-31`       | Date shown on the page (the site shows created dates).                   |
| `last-modified: 2025-02-10` | Adds "Last updated" under the date.                                      |
| `show-date: false`          | No date or reading time (pages that aren't posts: home, contact…).       |
| `tags: [tag-one, tag-two]`  | Tags: lower case, words joined by hyphens.                               |

Emoji in file names end up in URLs (`/blog/🏗️-building-this-website`). If you
want a clean URL, add a `permalink:` (the five older posts with emoji have one).

## Publishing

The site is rebuilt and published by GitHub Actions each time the `v5` branch
changes, every Monday, and when you press **Run workflow** on the
repository's **Actions** tab. A build takes about two minutes.

### From Obsidian (Quartz Syncer)

1. In a note, tick the `publish` property (Command palette →
   "Quartz Syncer: Add publish flag"). Only notes with `publish: true` are
   ever sent; everything else stays private.
2. Open the Publication Center (leaf icon in the left ribbon), check the list
   and click **Publish selected changes**. Syncer commits the notes (and the
   images they embed with `![[...]]`) to `content/` on the `v5` branch, and the
   site rebuilds.
3. To take a page down, select it under "Published notes" in the Publication
   Center. Deleting it in the vault is not enough.

Images that a note only refers to in HTML (the certificate gallery's
`<img src="...">`) aren't detected; add new ones to `content/` with Git or on
GitHub's website.

One-time setup, already done in this vault except the token:

1. Open `Documents\Obsidian\Portfolio` in Obsidian ("Open folder as vault"),
   and allow its community plugins when asked. Remove the old
   `GitHub\quartz\content` vault from the vault list, so you don't edit the
   wrong copy.
2. Create a GitHub token: GitHub → Settings → Developer settings →
   Fine-grained tokens → Generate new token. Repository access: only
   `wbs-pro/wbs-pro.github.io`. Permissions: Contents → Read and write.
   Expiry: up to a year (put a reminder in your calendar).
3. Obsidian → Settings → Quartz Syncer → Git: paste the token in Access Token.
   A green check means it works. Obsidian keeps the token in Windows
   Credential Manager, not in a file.

Settings that matter (already set): repository and branch `v5`, content
folder `content`, "Include all notes by default" off, "Include all
frontmatter" on (keeps `permalink:` and the other fields), and Syncer's own
styles off (they would edit `custom.scss`).

Because Syncer commits to GitHub directly, run `git pull` in this repository
before changing anything here, and don't edit `content/` by hand: change the
note in the vault and publish it.

### Code and settings (Git)

Changes to the site itself (settings, styles, plugins) go out with Git, which
shows you exactly what is sent:

```shell
git status                      # what changed
git add content                 # or name specific files
git commit -m "Add post about X"
git push
```

Or in one step with Quartz: `npx quartz sync -m "Add post about X"`. It adds
**every** changed file, pulls, then force-pushes. That is fine when you only
work from this computer; check `git status` first so nothing unintended goes
out.

## Changing settings

Edit `quartz.config.yaml` and keep `npx quartz build --serve --port 8090 --wsPort 3091` running to see
the result. VS Code (with the YAML extension) underlines invalid settings and
shows each option's description on hover.

- Footer links: `@quartz-community/footer` → `options.links`.
- Colors and fonts: `configuration.theme`.
- Turn a feature off: set its plugin's `enabled: false`.
- Move a sidebar item: change its plugin's `layout.position` (`left`, `right`,
  `beforeBody`, `afterBody`, `footer`) and `priority` (lower comes first).
- Navigation bar (top of every page): `quartz.config.yaml` → `site-nav` →
  `links` (label, icon, the page's address without the leading `/`, and
  optional shorter labels: `short` for narrow windows, `phone` for phones).
  It stays where it is while the page scrolls under it, level with the site
  title (on phones: at the top of the window), and the current page's
  highlight slides to the link clicked (`custom.scss` → "Navigation bar";
  `--nav-clearance` there is where a link to a heading stops, under the bar).
  It replaced the explorer
  (`@quartz-community/explorer`, now `enabled: false`); to bring the explorer
  back, set it and `explorer-helpers` to `enabled: true`.
- Explorer order and hidden pages (when the explorer is on): `quartz.ts`. `pinned` lists the pages
  shown first, in order (Resume, Certifications, Contact); then come other
  pages, then folders, each group newest first. `hidden` lists pages left
  out of the explorer. Both use file names in lowercase without emoji. To
  hide a page everywhere use `unlisted: true`.
- Page previews on hover (`configuration.enablePopovers`) are off: visitors
  took them for the page and didn't click. Set `true` to bring them back.
- Extra CSS: `quartz/styles/custom.scss`. Its rules win over plugin styles.

### The site's look

The site uses Quartz 5's own layout with a "Slate" look: cool blue-gray
colours, thin borders and small monospace labels, after the Slate style of
OINK (oink.pgsty.com). Quartz 5's layout has three columns on wide screens,
two from 800 to 1200px wide (graph and table of contents under the page), and
a top bar with a full-screen menu on phones. Two places hold the look:

- `quartz.config.yaml` → `configuration.theme`: the colours (light and dark)
  and font names: IBM Plex Mono for the site title, code, tags and labels,
  IBM Plex Sans for text and headings. Every text colour has at least 4.5:1
  contrast with the background; keep it that way when changing one (any
  "contrast checker" website tells you).
- `local-plugins/site-fonts`: the font files themselves, served from the site
  (woff2, Latin and Latin Extended only, 222 KB for all weights; a page
  downloads only the weights it uses). `theme.fontOrigin: local` tells Quartz
  not to load fonts itself. To change fonts or weights, edit `FONTS` in
  `site-fonts/update-fonts.mjs`, install the matching `@fontsource/<font>`
  package in `local-plugins`, run `npm run update-fonts` and `npm run build`
  there, and update `typography` in the config.
- Emojis: the same plugin shows the emojis in the notes as line icons from
  Bootstrap Icons (MIT), the set the GitHub and LinkedIn logos come from, so
  every emoji looks the same on Windows, Mac and phones and takes the text
  colour. Which icon replaces which emoji is the `ICONS` list in
  `site-fonts/update-fonts.mjs` (names: https://icons.getbootstrap.com); the
  plugin turns them into one small font, `site-icons.woff2` (8 KB). An emoji
  not in the list (such as 👋 and 👿) falls back to Noto Emoji, a one-colour
  emoji font: the ones used in the notes have small files of their own, any
  other loads its piece of the full font (up to 110 KB). After adding new
  emojis to notes, `git pull`, add them to `ICONS` if you want an icon, and
  run `npm run update-fonts` then `npm run build` in `local-plugins`. To make
  the icons bigger or move them, change `ICON_LOOK` there. Each font's
  address carries a fingerprint of the file (`?v=…`), so browsers fetch a
  regenerated font at once instead of showing an old copy, where a new icon
  is missing and its emoji shows in colour. The fonts on screen at once
  (text, bold, headings, site title, icons) are preloaded with the page, and
  emojis stay blank, not in colour, for the moment their font loads. The emoji
  fonts come first in every font list and the page asks for one-colour
  emojis (`font-variant-emoji: text`): Safari on Mac otherwise used Apple's
  colour emojis. Symbols that are text by default (digits, ©, arrows) stay
  with the text font ("Noto Emoji Text", after it). The `emoji-text`
  plugin removes the invisible "show in colour" character (U+FE0F) that
  some emojis carry, at build time only; the notes don't change.
- Logos: GitHub and LinkedIn links in the footer and the home page buttons
  show their logo, the Contact links an envelope (all Bootstrap Icons). They
  are drawn in `custom.scss` (section "Site logos"), matched by the link's
  address, so no note needs changing.
- Links: links to other websites end with a small box-and-arrow icon (as on
  Wikipedia) and open in a new tab (`configuration.links.openLinksInNewTab`
  for the notes, the `link-helpers` plugin for everything else). Headings
  show a `#` when hovered: a link to that section, to copy and share, with
  the tooltip "Link to this section".
- `quartz/styles/custom.scss`: the design rules (at the top of the file:
  spacing scale, control size, corners, highlight rings, which font for
  what), then shapes and details in sections: layout, the faint grid
  behind the page, headings, links, code and tables, tags, sidebar labels,
  search box with its "Ctrl K" hint, square icon buttons, the explorer when it is on (a
  folder's row opens its page; its arrow, a button of its own, opens or closes
  it; names line up in one column), the table of contents (sections not
  reached yet are dimmed and the one being read is marked on its left rail;
  `toc-follow` scrolls a long TOC so that section stays in sight),
  footer, callouts (including `wip`), logos and scrollbars (thin, in the
  theme's grays).
- Also in `quartz.config.yaml`: "No backlinks found" (`backlinks` →
  `hideWhenEmpty: false`).
- The graph view is `local-plugins/site-graph`, a copy of Quartz's graph
  plugin (`@quartz-community/graph` 1.0.11, with the fixes of 1.1.2) changed so it can be used to
  navigate: titles show without zooming, the view fits all notes (double-click
  fits again), separate groups stay together, nodes are bigger, hovering a
  note fades unrelated titles, clicking opens the note without reloading, and
  the full graph (icon or Ctrl+G) is larger with a line saying how to use it.
  Its settings are `defaultOptions` in `site-graph/src/index.tsx` (the same
  names as Quartz's graph, plus `nodeSize`, `gravity`, `fit`, `maxFitZoom`);
  options in the config override them. The changes are marked `site:` in
  `graph.client.ts`. Being a copy, it doesn't get upstream's fixes: when
  `@quartz-community/graph` releases a new version, compare its changelog.
- The Obsidian vault has the same look, through a CSS snippet
  (`.obsidian/snippets/field-notes.css` in the vault, turned on in Settings →
  Appearance → CSS snippets): the theme colours, the fonts and emoji icons
  (embedded in it), tags, callouts and graph colours. It is generated from
  `quartz.config.yaml` by `local-plugins/obsidian-theme.mjs`: after changing
  colours or fonts, run `npm run obsidian-theme` in `local-plugins` (give the
  vault's path after `--` if it isn't `..\..\Obsidian\Portfolio` from the
  repository). The vault note "Writing for the site" says how to write notes
  that look right on the site.

To go back to Quartz 5's own look, empty `custom.scss` below its first lines,
and remove `typography`, `colors` and that option from the config.

### Site title, tagline and home page

- `pageTitle` ("Field Notes") is the name at the top of the sidebar;
  `pageTitleSuffix` adds your name to every tab title (and so to search
  results and bookmarks).
- The `profile` plugin shows the tagline under the title (`tagline`), a
  profile card under the search box on larger screens (`card`: what you are
  looking for, with a green light; your name and `jobTitle`; short facts;
  `resume`: the filled button, which opens the resume in the browser's
  language (English `/resume.pdf`, French `/cv.pdf`; in a new tab) and, for any other
  language, is split into EN and FR; `links`: LinkedIn, GitHub, contact) and,
  on the home page only, adds schema.org data about you (name, description,
  LinkedIn and GitHub as `sameAs`), which search engines read. Keep it in
  step with LinkedIn when your headline changes, and the card in step with
  the home page.
- The home page is `index.md`. Its `description:` is the text search engines
  and link previews show. Give every note a `description:` (one or two
  sentences): without one, Quartz uses the start of the text, heading
  included. Its own heading (your name) replaces the page
  title and dates (hidden on that page in `custom.scss`), and is followed by
  a small pulsing green light (`--status-ok` in `custom.scss`). A
  `> [!facts]` callout shows short facts as tiles, two per row, each with
  its bold label above it (the first, the work wanted, in the link colour),
  a `> [!actions]`
  callout shows links as buttons, the first one filled (on the home page only
  on phones, where the profile card isn't shown), and a `> [!cards]`
  callout under "Start here" shows each link as a card (the link, then its
  description as a sub-item; an image embedded before the link tops the
  card, as on the What I Support page).
- `❤️ What I Support` (address `/support`, linked in the footer on the right,
  under the page size: the footer plugin's `message`) lists the
  organisations you support and the people who inspire you, as
  `> [!cards]` callouts (three cards to a row on computers, so the order of
  the list sets the rows). Logos are
  2:1 images with their own background in the vault's
  `Blog/Media/Support/` (`support-<name>.webp`); the people's pictures are
  128x128 there (`person-<name>.webp`), in a `> [!cards|icons]` callout.
- `📚 Worth Your Time` shows websites and YouTube channels as
  `> [!cards|icons]` callouts (cards with a small square icon beside the
  title, from `Blog/Media/Icons/`) and the open source projects you follow
  as `> [!projects]` callouts, one row per project: a small square logo
  (`![[project-<name>.webp|<Name> logo|40]]`, 128x128, in the vault's
  `Blog/Media/Projects/`), the title link, the description, and a link to
  the GitHub repository. `local-plugins/repo-status` adds each project's
  latest release and a status, asked from GitHub at each build (every Monday
  at the latest, or **Run workflow** on the Actions tab): green, a release or
  commit in the last 6 months; orange, nothing since; red, archived, removed
  from GitHub, or nothing for a year. The two limits, and a `deprecated`
  list for projects given up without being archived, are its options in
  `quartz.config.yaml`. If GitHub can't be reached during a build, the rows
  show without a status until the next one. A `-` (`> [!projects]- Title`)
  folds the list behind its title, as for the AI safety tools. A project
  without a logo gets GitHub's mark.
- Lab and project write-ups go in a `Projects` folder in the vault, written
  from `Blog/Templates/Template - Lab write-up`. When the first one is
  ready, add `publish: true` to it and to `Projects/index.md`, and remove the
  `%%` around the Projects line on the home page. Industry certifications
  go in the table hidden in `%%` at the top of the Certifications note.

### Search engines and AI tools

Quartz writes `/sitemap.xml` (every listed page, for search engines) and the
RSS feed `/index.xml`; each page has its description, a link preview image
and its canonical address. The `seo` plugin adds:

- `/robots.txt`: every crawler is welcome, search engines and AI tools alike,
  and where the sitemap is.
- `/llms.txt`: a plain list of the pages and posts with their descriptions,
  plus the resume PDFs (`files` in its options), which AI tools read to
  understand the site; `/llms-full.txt` holds the full text of every page.
  `summary` in its options is the paragraph at the top.
- In every page: a link to the RSS feed, your name as author, and schema.org
  data: the site on the home page (with the profile plugin's), a blog post
  (title, description, dates, tags, preview image) for each note under
  `Blog/` that shows its date, a web page for the others, and the
  breadcrumb trail. Tag pages are marked "noindex, follow" (lists with no
  description: search engines follow their links but don't list them), and
  so are unlisted pages and the 404 page.

To get the site listed faster and see how it does in searches:

1. **Google Search Console** (https://search.google.com/search-console): add
   the property `https://wbs-pro.github.io/` ("URL prefix"), choose "HTML
   tag", copy the `content="…"` value into the `seo` plugin's
   `verification: { google: "…" }` in `quartz.config.yaml`, push, then click
   Verify. Then, under Sitemaps, submit `sitemap.xml`.
2. **Bing Webmaster Tools** (https://www.bing.com/webmasters): sign in and
   import the site from Search Console, or use its "HTML meta tag" the same
   way (`bing: "…"`). Several other search tools, DuckDuckGo among them,
   use Bing's results too.
3. To check the schema.org data of a page:
   https://search.google.com/test/rich-results.

These codes only prove the site is yours; they are not secrets.

### Contact form

The contact page's form is the `contact-form` plugin. It sends messages to
Formspree, which emails them to you (free: 50 messages a month; messages
are also kept in your Formspree dashboard).

The form "Website contact" on your Formspree account (https://formspree.io)
is set up: its address is in `quartz.config.yaml` → `contact-form` →
`options.action` (`https://formspree.io/f/<form id>`). For a new form,
create it there and replace the address. The form id is public by design. The
site sends the form in the background; if Formspree answers with a captcha
error, turn reCAPTCHA off in the form's settings. The hidden trap field
(`_gotcha`) and Formspree's spam filter still stop bots.

To change service, change `action` (and `honeypot` / `hiddenFields` if the
new service asks for them). The comments at the top of
`local-plugins/contact-form/src/index.tsx` show Web3Forms as an example.

### Resume

Edit the resume on Reactive Resume (rxresu.me) as before, and keep it public
there. The site's `/resume` page (note `resume.md`, plus the `resume` plugin
for the buttons and viewer) shows the PDF, which the deploy workflow copies
from Reactive Resume into the site as `/resume.pdf` at each build. After
editing the resume, press **Run workflow** on GitHub's Actions tab, or wait
for Monday's rebuild. The PDF's address is `RESUME_PDF_URL` in
`.github/workflows/deploy-site.yaml`; the "Online version" link is
`profileUrl` in the `resume` plugin's options.

**Temporary (since 2026-12-13):** the new resume isn't on rxresu.me yet, so
the site serves `resume/resume.pdf` from the repository instead (the
workflow uses that file when it exists), and the "Online version" button is
off (`profileUrl: ""`). To update it, replace `resume/resume.pdf` with the
new export. Once the new resume is on rxresu.me, delete
`resume/resume.pdf` and set `profileUrl` back.

The French version (CV) is `resume/cv.pdf`, served as `/cv.pdf` (the
workflow copies it); the profile card offers it to browsers set to French.
To update it, replace that file with the new export (from the vault's
`Career` folder).

What each built-in plugin does and its options: `docs/plugins/`, or run
`npx quartz plugin list` and `npx quartz plugin config <name>`.

## The site's own plugins (`local-plugins/`)

Each folder is one feature: `src/index.tsx` is the part rendered into the page,
`src/*.client.ts` runs in the browser, `src/*.css` styles it. `dist/` is the
built version Quartz actually uses.

To change one:

1. Edit files in its `src/`.
2. Build (first time only, run `npm ci` in `local-plugins` before):

   ```shell
   cd local-plugins
   npm run build
   npm run check      # type errors, if any
   cd ..
   ```

3. Preview with `npx quartz build --serve --port 8090 --wsPort 3091`.
4. Commit both `src/` and `dist/`. GitHub Actions uses `dist/` as committed and
   does not rebuild it, so a forgotten build means the old version goes live.

The tour (intro.js) steps and wording are in `buildSteps` in
`local-plugins/onboarding-tour/src/tour.client.ts`; its look is in `tour.css`
next to it. The "Last updated" line under the date (`last-updated`) shows
when a note's frontmatter has `last-modified:` (only that name: Quartz
Syncer writes `modified` into every note it publishes). `site-nav` draws the navigation bar above every page from the links in its options; the current page's link is highlighted, and a folder's link (Blog) also on that folder's pages. It shows the short labels and then a row of icon buttons as the column narrows, two compact rows of three with thin lines between the links on phones, and stays at the top of the window while the page scrolls. `toc-follow` keeps the section being read visible in a table of contents too long for its panel. `link-helpers` opens links to other websites in a new tab and gives the headings' `#` section links their tooltip, and keeps the highlight of cards and project rows under the mouse while the page scrolls. `explorer-helpers` (off with the explorer) makes a folder opened by clicking its name
stay open on later pages, and closes the phone menu on Esc. The gallery's
markup is described at the top of `local-plugins/gallery/src/index.tsx`.
The strips show small copies of the images (300px wide WebP), made at each
build by `thumbnails.ts` there, so a page doesn't download every full-size
image; the viewer opens the originals. The notes need nothing special.
The strips move on their own (`PIXELS_PER_SECOND` in `gallery.client.ts`)
and stop while pointed at, while a thumbnail has keyboard focus and while
an image is open. The full-size viewer grows out of the thumbnail, changes
image with the arrows, arrow keys or a swipe, and on closing brings the
last image seen to the middle of its strip.
`contact-form` and `resume` are described above (Contact form, Resume),
`site-fonts` and `profile` in "The site's look" and "Site title, tagline
and home page", `emoji-text` and `site-graph` there too. `image-compare` turns a `> [!compare]` callout holding two images (before, then after; the text after `|` labels each side, and must not end with a number, which Obsidian and Quartz read as a width) into a before/after slider. `skill-map` turns each `> [!skills]` callout (one "Group: tool, tool" line per item; commas inside brackets don't split; **bold** = core skill, plain = hands-on, _italic_ = aware of, not used yet) into rows of chips, counts each area (the heading above it) and adds an overview above the first one: hands-on and aware-of totals, every area's count and a legend; the Knowledge Base uses it. `translate-bar` shows a "Lire en français" bar (or the reader's language) above every page when the browser isn't set to English. Its button translates the page on the reader's own device with the browser's built-in translator (Chrome and Edge on computers; nothing is sent anywhere) and keeps translating the next pages until "Show original". Where that isn't available (Firefox, Safari, phones), the button says where the browser's own translator is: right-click → Translate on a computer, the browser menu on phones and in Firefox, "aA" in Safari. No page can open that translator itself, and the browser may offer it by itself; the bar hides that offer only while it can translate on the device. Machine translation makes mistakes; tool chips and code stay in English. × hides the bar for good on that browser. `security-txt` writes `/.well-known/security.txt` (see
Security). `seo` helps search engines and AI tools: see "Search engines and AI tools". `site-icon` gives the site its icon (a terminal prompt, >_, in the browser tab and on phone home screens): to change it, edit `local-plugins/site-icon/icon.svg`, run `node site-icon/make-icons.mjs` in `local-plugins/`, and commit the new `icons/`; two candidate designs are in the vault's `_Site manual/Favicons/`. The same icon sits next to the site title (`icon-light.svg` in light mode; its size is `--logo-size` in `custom.scss`), which is why the theme and help buttons sit on the tagline row. The tab icon follows the site's light/dark switch too (a small script in the plugin swaps it); before that script runs it follows the computer's theme (`favicon.svg`, made from both SVGs). The tour opens only from the ⓘ button.

To add a new plugin: copy the smallest one (`page-stats`), rename the folder,
the `name` fields and the export in its `package.json` and `src/index.tsx`,
run `npm run build`, then from the repository folder
`npx quartz plugin add ./local-plugins/<folder>`. Quartz's guide:
`docs/advanced/creating components.md`.

## Working safely with branches

`v5` is what's live. For anything bigger than a note, work on a branch:

```shell
git switch -c try-new-theme     # new branch from where you are
# ... edit, preview, commit as often as you like ...
git switch v5                   # back to the live version
git merge try-new-theme         # bring the work in when it's ready
git push
git branch -d try-new-theme     # tidy up
```

- See branches and history as a graph: VS Code → Git Graph ("View Git Graph").
- Undo a commit that's already pushed: `git revert <commit-id>` (creates a new
  commit that reverses it; history stays intact).
- Throw away uncommitted changes to one file: `git restore <file>`.
- Mark a known-good state: `git tag -a good-2026-06 -m "before redesign"` then
  `git push origin good-2026-06`.
- The last v4 site is kept in the `v4` branch and the `backup/v4-final` tag.
  v5 went live on 2026-12-12; since then only `v5` may deploy (GitHub →
  Settings → Environments → github-pages → Deployment branches). To put the
  v4 site back: add `v4` to that list, then in Actions open the last
  "Deploy Quartz site to GitHub Pages" run on `v4` and click "Re-run all
  jobs". To return to v5, run "Deploy site to GitHub Pages" on `v5` (Run workflow).

## Upgrading Quartz

A script does the upgrade on a branch of its own. It never publishes anything,
so the live site can't break while you try. It takes a few minutes.

1. Stop the preview if one is running (`Ctrl+C`), then, from the repository:

   ```shell
   git switch v5
   git pull
   cd local-plugins
   npm run upgrade-quartz
   cd ..
   ```

   (`npm run upgrade-quartz -- --check` only says whether there is a newer
   version.)

2. Read the end of its output: problems under "LOOK AT THIS FIRST", pages
   that are gone or whose text changed, and what changed in Quartz.
3. Look at the site: `npx quartz build --serve --port 8090 --wsPort 3091`,
   then http://localhost:8090, in light and dark and in a narrow window. Try
   the search, the graph, the certificate gallery and the contact page.
4. If it looks right, publish it: `git push -u origin upgrade-quartz-<version>`,
   open the link it prints, create the pull request into `v5`, wait for the
   `build` check, and press **Merge pull request** (a merge commit, not
   "Squash": the next upgrade needs the history). Then `git switch v5` and
   `git pull`.

**If it doesn't look right,** nothing is lost: the live site hasn't changed.
Go back with the commands the script prints at its end, and try again with the
next Quartz version.

**If the live site is wrong after merging,** open the merged pull request on
GitHub and press **Revert**, then merge the pull request that creates. The
site is back as it was about two minutes later. To try that upgrade again
later, first revert the revert (the same button, on the second pull request).

What the script does, to do it by hand:

```shell
git switch -c upgrade-quartz
git fetch upstream v5
git merge upstream/v5            # conflicts: see below
npm ci
npm run install-plugins
npx quartz plugin doctor
npx quartz build --serve --port 8090 --wsPort 3091
```

On **merge conflicts**, keep your version of the files marked "yours" in the
table at the top, and Quartz's version of all others:
`git checkout --ours <file>` or `git checkout --theirs <file>`, then
`git add <file>` and, once all are done, `git commit`. `package.json` and
`package-lock.json` are Quartz's; they conflict after a Dependabot security PR
was merged here. To abandon a merge: `git merge --abort`.

`docs/getting-started/upgrading.md` lists what changed in each version. The
graph is this site's own copy (`local-plugins/site-graph`), so an upgrade
doesn't change it.

## Security and dependencies

- **GitHub** sends Dependabot alerts and opens a PR when a dependency has a
  known vulnerability; merge those PRs after the PR's checks pass.
- Monthly, Dependabot also opens PRs for `local-plugins` (intro.js, the
  Fontsource font packages, Bootstrap Icons) and for the workflow actions.
  A `local-plugins` PR only changes `package.json` and the lockfile: the
  site uses the committed `dist/` and `fonts/`, so its green check proves
  little and merging it alone changes nothing on the site. To take one:

  ```shell
  gh pr checkout <number>
  cd local-plugins
  npm ci
  npm run update-fonts   # only for font or icon packages
  npm run build && npm run check
  ```

  Preview the site (for intro.js, click through the tour: ⓘ button, in
  light and dark), commit `dist/` (and `fonts/`) to the PR's branch, push,
  then merge. intro.js is pinned to an exact version (8.7.0); it is
  AGPL-3.0, which is fine for this public, open-source site.

- Quartz's own dependencies are updated by upgrading Quartz (above).
  Dependabot opens PRs for them only for security fixes; merging one can make
  the next upgrade conflict, which the upgrade script settles by itself.
- Check by hand any time:

  ```shell
  npm audit
  cd local-plugins; npm audit; npm outdated; cd ..
  ```

- Never put passwords or keys in notes or config: everything in this repository
  is public. The Umami website ID in the config is meant to be public.
- `/.well-known/security.txt` (the `security-txt` plugin) tells people where
  to report a security problem with the site: the contact page. Its
  `Expires` date is renewed by every build (180 days ahead); the weekly
  rebuild keeps it current. The deploy workflow uploads hidden folders
  (`include-hidden-files`) so GitHub Pages serves it.
- Repository settings that protect the site (GitHub → Settings):
  - **Rules → Rulesets:** `v5` and `v4` can't be deleted or force-pushed,
    and the `backup/*` tags can't be moved or deleted. Normal pushes and
    Quartz Syncer still work.
  - **Environments → github-pages:** only `v5` may deploy.
  - **Actions → General:** only actions made by GitHub may run, which is all
    the deploy workflow uses. If you add an action from someone else, allow
    it there. Quartz's own workflows (previews, Docker, releases, its tests)
    only run in Quartz's repository; they are turned off here
    (Actions → the workflow → "…" → Disable).
  - **Advanced Security:** Dependabot alerts and security updates, secret
    scanning with push protection (blocks a push that contains a key),
    CodeQL code scanning (results under Security → Code scanning; alerts
    in Quartz's own code, under `quartz/`, are fixed by upgrading Quartz, not
    here: editing its files makes later upgrades conflict; the ones that can't
    affect this site are dismissed there, each with its reason), and private
    vulnerability reporting (people can report a problem privately under
    Security → Report a vulnerability; security.txt points there too).
- Your GitHub account is the key to the site: use a passkey or an
  authenticator app for two-factor sign-in, keep the recovery codes
  somewhere safe, and look over Settings → Applications, SSH keys and
  tokens now and then. The Quartz Syncer token should only reach this
  repository and expire within a year.
- The site loads nothing from other servers except the graph's two libraries
  (jsDelivr, pinned versions with integrity checks, only once the graph is on
  screen) and Umami analytics (cookieless). GitHub Pages can't send security
  headers such as Content-Security-Policy; that would need a host like
  Cloudflare Pages or Netlify.

## Troubleshooting

| Symptom                                                        | Fix                                                                                                                                                                              |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Could not resolve "./.quartz/plugins"`                        | Run `npm run install-plugins`.                                                                                                                                                   |
| A change in `local-plugins` doesn't show                       | Run `npm run build` in `local-plugins`, then restart the preview.                                                                                                                |
| Works on Windows, image missing on the live site               | Windows ignores upper/lower case in file names, GitHub doesn't: match the link's case exactly.                                                                                   |
| Deploy failed at "Check that all notes are meant to be public" | A draft was published. It is readable on GitHub: take it down in the Publication Center, or finish it (`draft: false`) and publish again.                                        |
| Deploy failed                                                  | Actions tab → the failed run → read the red step. The site stays on the previous version.                                                                                        |
| `npx quartz plugin install` says "local path missing"          | Expected on another computer; use `npm run install-plugins`.                                                                                                                     |
| `npm run check` reports `Duplicate identifier 'SortDirection'` | Happens only with the explorer enabled: a Quartz bug (5.5 and 5.6) in a generated file; doesn't affect the site.                                                                 |
| Preview gets slow or crashes with "heap out of memory"         | Each config/code change makes the preview rebuild everything and keep some memory (seen on Quartz 5.5). Stop it (`Ctrl+C`) and start it again; editing notes doesn't cause this. |
| A plugin misbehaves or won't load                              | `npx quartz plugin doctor` checks the installed plugins and explains problems.                                                                                                   |
| Something is broken and you don't know why                     | `git log` to find the last good commit, `git switch -c test <commit-id>`, preview it, compare.                                                                                   |
