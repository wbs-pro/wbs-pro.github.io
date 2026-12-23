// Stops private notes from staying unnoticed in this public repository.
// Everything in content/ can be read on GitHub, even what the site doesn't
// show, so each note there must be meant for readers: `publish: true`, and not
// `draft: true`. Drafts belong in the Obsidian vault only.
//
// The deploy workflow runs this before building: if it finds something, the
// deploy stops (the live site keeps its last version) and GitHub sends an
// email. By hand, from local-plugins/: npm run check-content
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const CONTENT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content")
// Obsidian files that are never pages of this site
const NOT_PAGES = [".canvas", ".base", ".excalidraw"]

const isTrue = (frontmatter, field) =>
  new RegExp(`^${field}:\\s*["']?true["']?\\s*$`, "m").test(frontmatter)

const problems = []
let notes = 0
for (const entry of fs.readdirSync(CONTENT, { recursive: true, withFileTypes: true })) {
  const full = path.join(entry.parentPath, entry.name)
  const file = path.relative(CONTENT, full).replaceAll("\\", "/")
  // .obsidian/ and the like: settings, not committed
  if (!entry.isFile() || file.split("/").some((part) => part.startsWith("."))) continue
  if (NOT_PAGES.includes(path.extname(file))) problems.push(`${file} (not a page)`)
  if (path.extname(file) !== ".md") continue
  notes++
  const text = fs.readFileSync(full, "utf8")
  const frontmatter = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1] ?? ""
  if (isTrue(frontmatter, "draft")) problems.push(`${file} (draft: true)`)
  else if (!isTrue(frontmatter, "publish")) problems.push(`${file} (no publish: true)`)
}

if (problems.length === 0) {
  console.log(`content/: all ${notes} notes are meant to be public.`)
} else {
  console.error(
    `These files are readable by anyone on GitHub, but aren't meant for the site:\n` +
      problems.map((problem) => `  - content/${problem}`).join("\n") +
      `\n\nIf it is a page, set \`draft: false\` and \`publish: true\` in the vault and publish it again.\n` +
      `If it is private, check that the vault has it, then take it down: Obsidian's Publication\n` +
      `Center, or here: git pull; git rm "content/<file>"; git commit; git push`,
  )
  process.exit(1)
}
