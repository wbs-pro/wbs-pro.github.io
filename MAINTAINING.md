# Maintaining this site

How to run, change, publish and upgrade https://wbs-pro.github.io by hand.
Commands are for PowerShell or Git Bash, run from the repository folder.

## What lives where

| Path                                                                  | What it is                                                                    | Yours or upstream's? |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- | -------------------- |
| `content/`                                                            | The notes (an Obsidian vault). Everything public on the site comes from here. | yours                |
| `quartz.config.yaml`                                                  | All site settings: title, colors, analytics, which plugins run and where.     | yours                |
| `quartz.ts`                                                           | The few settings YAML can't hold (pages hidden from the explorer).            | yours (small edit)   |
| `quartz.lock.json`                                                    | Which plugin versions are installed. Updated by Quartz commands; commit it.   | yours (generated)    |
| `local-plugins/`                                                      | This site's own features: scroll-to-top, tour, gallery, page stats, and more. | yours                |
| `.github/workflows/deploy-site.yaml`                                  | Builds and publishes the site when `v5` is pushed.                            | yours                |
| `.github/dependabot.yml`                                              | Which dependency update PRs GitHub opens.                                     | yours (edited)       |
| `.vscode/extensions.json`                                             | Recommended VS Code extensions.                                               | yours                |
| `MAINTAINING.md`, `AGENTS.md`, `CLAUDE.md`                            | This guide and the instructions for AI assistants.                            | yours                |
| everything else (`quartz/`, `docs/`, `package.json`, other workflows) | Quartz itself.                                                                | upstream: don't edit |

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

1. Write in Obsidian (open `content/` as the vault) or in VS Code.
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
| `draft: true`               | Not published.                                                           |
| `unlisted: true`            | Published, but left out of the explorer, search, graph, RSS and sitemap. |
| `permalink: blog/some-name` | Fixed URL for the page, whatever the file is called.                     |
| `aliases: [old-name]`       | Extra URLs that redirect to the page.                                    |
| `created: 2025-01-31`       | Date shown on the page (the site shows created dates).                   |
| `tags: [Tag1, Tag2]`        | Tags.                                                                    |

Emoji in file names end up in URLs (`/blog/🏗️-building-this-website`). If you
want a clean URL, add a `permalink:` (the five older posts with emoji have one).

## Publishing

The site is rebuilt and published by GitHub Actions each time the `v5` branch
is pushed. It takes about two minutes; follow it in the repository's **Actions**
tab (or the GitHub Actions panel in VS Code).

With plain Git, which shows you exactly what goes out:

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
- Hide a page from the explorer only: add its file name (lowercase, no emoji)
  to the `hidden` list in `quartz.ts`. To hide it everywhere use `unlisted: true`.
- Extra CSS: `quartz/styles/custom.scss`. Its rules win over plugin styles.

### The site's look

The site uses Quartz 5's own layout with a "Slate" look: cool blue-gray
colours, thin borders and small monospace labels, after the Slate style of
OINK (oink.pgsty.com). Quartz 5's layout has three columns on wide screens,
two from 800 to 1200px wide (graph and table of contents under the page), and
a top bar with a full-screen menu on phones. Two places hold the look:

- `quartz.config.yaml` → `configuration.theme`: the colours (light and dark)
  and fonts: Chakra Petch for the site title, Inter for text, IBM Plex Mono
  for code and labels. Every text colour has at least 4.5:1 contrast with the
  background; keep it that way when changing one (any "contrast checker"
  website tells you). `configuration.fonts.fontOrigin: selfHosted` downloads
  the fonts at build time, so readers' browsers never contact Google.
- `quartz/styles/custom.scss`: shapes and details, in sections: the faint grid
  behind the page, headings, links, code and tables, tags, sidebar labels,
  search box with its "Ctrl K" hint, square icon buttons, explorer rows, the
  table of contents (sections not reached yet are dimmed and the one being
  read is marked on its left rail), footer and callouts (including `wip`).
- Also in `quartz.config.yaml`: "No backlinks found" (`backlinks` →
  `hideWhenEmpty: false`).

To go back to Quartz 5's own look, empty `custom.scss` below its first lines,
and remove `typography`, `colors` and that option from the config.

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
when a note's frontmatter has `last-modified:` (or `lastmod`, `updated`,
`modified`). `explorer-helpers` makes a folder opened by clicking its name
stay open on later pages, and closes the phone menu on Esc. The gallery's markup is described at the top of
`local-plugins/gallery/src/index.tsx`.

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

## Upgrading Quartz

Do it on a branch so the live site is never half-upgraded:

```shell
git switch v5
git switch -c upgrade-quartz
npx quartz upgrade               # pulls the new Quartz from upstream
npm ci
npm run install-plugins
npx quartz plugin install --latest   # newer versions of the built-in plugins
npx quartz build --serve --port 8090 --wsPort 3091         # check the site still looks right
git switch v5
git merge upgrade-quartz
git push
```

Read `docs/getting-started/upgrading.md` (it lists what changed in each
version) before you start.

If the upgrade reports **merge conflicts**, VS Code lists the files under
"Merge Changes". For the files marked "yours" in the table at the top, keep
your version ("Accept Current"); for anything else, take Quartz's ("Accept
Incoming"). Then `git add` the files and `git commit`. To abandon a merge:
`git merge --abort`.

## Security and dependencies

- **GitHub** sends Dependabot alerts and opens a PR when a dependency has a
  known vulnerability; merge those PRs after the PR's checks pass.
- Monthly, Dependabot also opens PRs for `local-plugins` (intro.js) and for the
  workflow actions. intro.js is pinned to 7.2.0, the version the site has
  always used: before merging a PR for a newer major version, preview the
  site and click through the tour (ⓘ button). intro.js is AGPL-3.0, which is
  fine for this public, open-source site.
- Quartz's own dependencies are updated by upgrading Quartz (above), not by
  Dependabot, so they don't conflict with upgrades.
- Check by hand any time:

  ```shell
  npm audit
  cd local-plugins; npm audit; npm outdated; cd ..
  ```

- Never put passwords or keys in notes or config: everything in this repository
  is public. The Umami website ID in the config is meant to be public.

## Troubleshooting

| Symptom                                                        | Fix                                                                                                                                                                      |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Could not resolve "./.quartz/plugins"`                        | Run `npm run install-plugins`.                                                                                                                                           |
| A change in `local-plugins` doesn't show                       | Run `npm run build` in `local-plugins`, then restart the preview.                                                                                                        |
| Works on Windows, image missing on the live site               | Windows ignores upper/lower case in file names, GitHub doesn't: match the link's case exactly.                                                                           |
| Deploy failed                                                  | Actions tab → the failed run → read the red step. The site stays on the previous version.                                                                                |
| `npx quartz plugin install` says "local path missing"          | Expected on another computer; use `npm run install-plugins`.                                                                                                             |
| `npm run check` reports `Duplicate identifier 'SortDirection'` | A Quartz 5.5 bug in a generated file; doesn't affect the site.                                                                                                           |
| Preview gets slow or crashes with "heap out of memory"         | Each config/code change makes the preview rebuild everything and keep some memory (Quartz 5.5). Stop it (`Ctrl+C`) and start it again; editing notes doesn't cause this. |
| A plugin misbehaves or won't load                              | `npx quartz plugin doctor` checks the installed plugins and explains problems.                                                                                           |
| Something is broken and you don't know why                     | `git log` to find the last good commit, `git switch -c test <commit-id>`, preview it, compare.                                                                           |
