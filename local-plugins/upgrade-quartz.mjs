// Upgrades Quartz on a branch of its own, and checks the result. From
// local-plugins/:
//
//   npm run upgrade-quartz              do the upgrade
//   npm run upgrade-quartz -- --check   only say whether there is a newer version
//
// It never pushes: the live site changes only when you publish the branch (the
// commands are printed at the end). What it does:
//
// 1. builds the site with the current Quartz, to compare with later,
// 2. merges the new Quartz into a new branch, settling conflicts by who owns
//    the file: OURS below keep this site's version, all others take Quartz's,
// 3. installs the dependencies and plugins, runs Quartz's plugin check and the
//    type check, builds the site again,
// 4. lists the pages that disappeared or whose text changed.
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const UPSTREAM_URL = "https://github.com/jackyzha0/quartz.git"
const UPSTREAM = "upstream/v5"
const SITE_BRANCH = "v5"
// The files that exist in Quartz too but are this site's own
const OURS = ["quartz/styles/custom.scss", "quartz.ts", ".prettierignore", ".github/dependabot.yml"]
// Quartz's, whole: a merged Dependabot PR may have changed them here
const PACKAGE_FILES = ["package.json", "package-lock.json"]

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), ".."))

const git = (...args) =>
  execFileSync("git", args, { encoding: "utf8", maxBuffer: 1 << 28, stdio: "pipe" }).trim()
const lines = (text) => text.split("\n").filter(Boolean)
const step = (text) => console.log(`\n=== ${text}`)

// Runs a command, showing its output. A shell finds npm on Windows (npm.cmd).
const run = (command) => spawnSync(command, { stdio: "inherit", shell: true }).status === 0

let branch = ""
function stop(message) {
  console.error(`\nStopped: ${message}`)
  if (branch) {
    console.error(
      `\nThe live site hasn't changed. The unfinished upgrade is on the branch ${branch}.\n` +
        `To give up and go back:\n${undo()}`,
    )
  }
  process.exit(1)
}
const undo = () =>
  [
    `  git merge --abort        (only if it says a merge is in progress)`,
    `  git switch ${SITE_BRANCH}`,
    `  git branch -D ${branch}`,
    `  npm ci`,
    `  npm run install-plugins`,
  ].join("\n")

/** Every page's visible text, by path. Spaces are left out: only where the tags are may differ. */
async function pages(dir) {
  // one of Quartz's own dependencies, so only there once they are installed
  const { fromHtml } = await import("hast-util-from-html")
  const textOf = (node) => {
    if (node.type === "text") return node.value
    if (["head", "script", "style"].includes(node.tagName)) return ""
    return (node.children ?? []).map(textOf).join("")
  }
  const found = new Map()
  for (const file of fs.readdirSync(dir, { recursive: true })) {
    if (!file.endsWith(".html")) continue
    const text = textOf(fromHtml(fs.readFileSync(path.join(dir, file), "utf8")))
    found.set(
      file.replaceAll("\\", "/"),
      text.replace(/Quartz v[\d.]+/g, "Quartz").replace(/\s+/g, ""),
    )
  }
  return found
}

async function build(name) {
  const dir = path.join(work, name)
  if (!run(`npx quartz build -o "${dir}"`)) return null
  return pages(dir)
}

/** The titles of the changes in Quartz's upgrade notes, for versions after `from`. */
function upgradeNotes(from) {
  const newer = (a, b) => {
    const [x, y] = [a, b].map((v) => v.split(".").map(Number))
    for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0)
    return false
  }
  const text = fs.readFileSync("docs/getting-started/upgrading.md", "utf8")
  return text.split(/^## /m).flatMap((section) => {
    const to = /^Upgrading from \S+ to ([\d.]+)/.exec(section)?.[1]
    if (!to || !newer(to, from)) return []
    return [
      `Quartz ${to}:`,
      ...[...section.matchAll(/^- \*\*(.+?)\*\*/gm)].map((m) => `  - ${m[1]}`),
    ]
  })
}

// --- Is there a newer version? ---

if (!lines(git("remote")).includes("upstream")) git("remote", "add", "upstream", UPSTREAM_URL)
git("fetch", "--no-tags", "upstream", "v5")
const version = (ref) => JSON.parse(git("show", `${ref}:package.json`)).version
const from = version("HEAD")
const to = version(UPSTREAM)
const behind = Number(git("rev-list", "--count", `HEAD..${UPSTREAM}`))
if (behind === 0) {
  console.log(`This site has the newest Quartz (${from}).`)
  process.exit(0)
}
console.log(
  from === to
    ? `Quartz ${from} has ${behind} newer changes, not released as a version yet. You can wait.`
    : `Quartz ${to} is out; this site has ${from}.`,
)
if (process.argv.includes("--check")) process.exit(0)

// --- Ready to start? ---

if (git("status", "--porcelain")) stop("there are uncommitted changes. Commit or undo them first.")
if (git("branch", "--show-current") !== SITE_BRANCH)
  stop(`run \`git switch ${SITE_BRANCH}\` first.`)
if (!run("git pull --ff-only")) stop("`git pull` failed; see above.")
const name = `upgrade-quartz-${to}`
if (git("branch", "--list", name)) {
  stop(`the branch ${name} exists already. Delete it (git branch -D ${name}) to start again.`)
}
const work = fs.mkdtempSync(path.join(os.tmpdir(), "quartz-upgrade-"))

step(`1/4 Building the site with Quartz ${from}, to compare`)
if (!run("npm ci") || !run("npm run install-plugins")) {
  stop("installing failed. If a preview is running, stop it (Ctrl+C) and try again.")
}
const before = await build("before")
if (!before) stop("the site doesn't build even before the upgrade; fix that first.")

step(`2/4 Merging Quartz ${to}`)
git("switch", "-c", name)
branch = name
// exits with an error on conflicts, which are settled below
spawnSync("git", ["merge", "--no-commit", "--no-ff", UPSTREAM], { stdio: "ignore" })
const inQuartz = new Set(lines(git("ls-tree", "-r", "--name-only", UPSTREAM)))
const inSite = new Set(lines(git("ls-tree", "-r", "--name-only", SITE_BRANCH)))
for (const file of lines(
  git("-c", "core.quotePath=false", "diff", "--name-only", "--diff-filter=U"),
)) {
  const ours = OURS.includes(file)
  console.log(`conflict in ${file}: kept ${ours ? "this site's" : "Quartz's"} version`)
  if ((ours ? inSite : inQuartz).has(file)) {
    git("checkout", ours ? SITE_BRANCH : UPSTREAM, "--", file)
  } else {
    git("rm", "-f", "--", file)
  }
}
git("checkout", UPSTREAM, "--", ...PACKAGE_FILES)
if (git("diff", "--name-only", "--diff-filter=U"))
  stop("some conflicts are left; see `git status`.")
git("commit", "--no-verify", "-m", `chore: upgrade Quartz to ${to}`)

step("3/4 Installing and checking")
if (!run("npm ci") || !run("npm run install-plugins")) stop("installing failed; see above.")
const problems = []
if (!run("npx quartz plugin doctor")) problems.push("Quartz's plugin check found problems (above).")
if (!run("npx tsc --noEmit"))
  problems.push("The type check failed (above). The site may still work.")
const after = await build("after")
if (!after) stop("the site doesn't build with the new Quartz; the error is above.")

step("4/4 Comparing the pages")
const missing = [...before.keys()].filter((page) => !after.has(page))
const changed = [...before.keys()].filter((p) => after.has(p) && after.get(p) !== before.get(p))
if (missing.length) problems.push(`Pages that are gone: ${missing.join(", ")}`)
console.log(`${before.size} pages before, ${after.size} after, ${missing.length} gone.`)
console.log(
  changed.length
    ? `Text changed on ${changed.length} pages; look at them: ${changed.slice(0, 15).join(", ")}`
    : "The text of every page is the same.",
)
fs.rmSync(work, { recursive: true, force: true })

console.log(`\nWhat changed in Quartz (details: docs/getting-started/upgrading.md):`)
console.log(upgradeNotes(from).join("\n") || "  nothing listed")
console.log(
  problems.length
    ? `\nLOOK AT THIS FIRST:\n${problems.map((p) => `  - ${p}`).join("\n")}`
    : "\nAll checks passed.",
)
console.log(`
Next:
1. Look at the site, in light and dark and in a narrow window (Ctrl+C stops it):
     npx quartz build --serve --port 8090 --wsPort 3091
2. If it looks right, publish it:
     git push -u origin ${name}
   Open the link it prints, create the pull request into ${SITE_BRANCH}, wait for the
   "build" check, then "Merge pull request" (a merge commit, not a squash).
   Then: git switch ${SITE_BRANCH}; git pull

To give up instead (the live site hasn't changed):
${undo()}`)
process.exit(problems.length ? 1 : 0)
