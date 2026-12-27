// Copies the site's fonts from the Fontsource packages (installed in
// local-plugins/node_modules) into fonts/, and writes src/fonts.css with their
// @font-face rules. Run `npm run update-fonts` in local-plugins after changing
// FONTS below, updating @fontsource/*, or adding emojis to notes (after a
// `git pull`), then `npm run build`, and commit fonts/ and src/fonts.css.
//
// Text fonts: only the Latin and Latin Extended subsets (English and French,
// with accents). Browsers download a file only when a page uses one of its
// characters (unicode-range), and only the weights a page uses.
//
// Icons: emojis listed in ICONS below are drawn as Bootstrap Icons (outline
// style, like the site's GitHub and LinkedIn logos) by "Site Icons", a font
// made here that maps each emoji to its icon. Notes keep their emojis (and
// Obsidian shows them as usual); on the site they look like one icon set. To
// change an icon or add one, edit ICONS (names: https://icons.getbootstrap.com)
// and run this script.
//
// Other emojis: Noto Emoji, a one-colour emoji font that takes the text colour, so
// emojis look the same on every system and match the site. Two kinds of file,
// one weight (regular strokes, used for all text weights):
// - small files holding only the emojis found in the notes and plugins
//   (scanned below): what pages normally load;
// - Fontsource's pieces of the whole font, for every other emoji, so one
//   added later still shows in the same style (its piece, up to ~110 KB,
//   loads only on pages that use it) until this script runs again.
// Each character is in exactly one file's unicode-range, so a browser never
// downloads a piece for an emoji that has a small file.
import crypto from "node:crypto"
import fs from "node:fs"
import path from "node:path"
import subsetFont from "subset-font"
import { buildIconFont } from "./lib/icon-font.mjs"

const FONTS = [
  { pkg: "ibm-plex-sans", styles: ["400", "400-italic", "600", "700"] },
  { pkg: "ibm-plex-mono", styles: ["400", "600"] },
]
const SUBSETS = ["latin", "latin-ext"]
// One emoji weight for all text: the files' weight is 400, used from 100 to 900
const EMOJI_WEIGHT = "100 900"
// font names, as in src/index.tsx
const EMOJI = "Noto Emoji"
const EMOJI_TEXT = "Noto Emoji Text"
// emoji -> Bootstrap Icons name (outline). Emojis not listed use Noto Emoji.
const ICONS = {
  // pages and navigation
  "🏠": "house", // Home (navigation bar)
  "📄": "file-earmark-person", // Resume
  "📜": "award", // Certifications & Training
  "📧": "envelope", // Contact
  "📝": "journal-text", // Blog
  "🧰": "tools", // Knowledge Base
  "🧪": "flask", // Projects & labs
  "📍": "geo-alt",
  "💬": "translate", // languages (home page)
  "💼": "briefcase", // work wanted (home page)
  "🎓": "mortarboard", // studies (home page)
  // blog posts
  "🏗": "cone-striped",
  "💡": "lightbulb",
  "🎯": "bullseye",
  "🔝": "arrow-up-square",
  "🧩": "puzzle",
  "🚀": "rocket-takeoff",
  // knowledge base sections
  "📦": "box-seam", // virtualization and containers
  "⌨": "terminal", // scripting and automation
  "💿": "disc",
  "🐧": "tux",
  "🪟": "windows",
  "🤖": "android2",
  "🗃": "archive",
  "🛠": "wrench-adjustable",
  "🌐": "globe",
  "🖥": "display",
  "🔒": "lock",
  "⚙": "gear",
  "🌍": "globe-europe-africa",
  "📊": "bar-chart",
  "☁": "cloud", // cloud and Microsoft 365
  "📈": "graph-up", // monitoring and self-hosting
  "📋": "clipboard-check", // project management
  // Worth Your Time sections
  "▶": "youtube", // YouTube channels
  "🐙": "github", // open source projects
  // the help tour and post details
  "🧭": "compass", // tour welcome
  "🔍": "search",
  "📂": "folder2-open",
  "❓": "question-circle",
  "✨": "stars",
  "🔨": "hammer",
  "🎨": "palette",
  "⚡": "lightning",
  "✅": "check-circle",
  "📚": "book",
  "❤": "heart",
}
// size of an icon, how far it sits below the baseline, width it takes (in em)
const ICON_LOOK = { scale: 0.92, shift: 0.14, advance: 1.25 }
const here = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))
const root = path.join(here, "..", "..")
const outDir = path.join(here, "fonts")
const modules = path.join(here, "..", "node_modules", "@fontsource")
// The address carries a fingerprint of the file (?v=…), so a browser that kept
// an older copy (say, an icon font without a new icon) fetches the new one.
// Every file is written to fonts/ before its url() is built.
const url = (file) => {
  const hash = crypto.createHash("sha256").update(fs.readFileSync(path.join(outDir, file)))
  return `url(/static/plugins/site-fonts/${file}?v=${hash.digest("hex").slice(0, 10)}) format('woff2')`
}

fs.rmSync(outDir, { recursive: true, force: true })
fs.mkdirSync(outDir)
const rules = []

// --- Text fonts
for (const { pkg, styles } of FONTS) {
  const pkgDir = path.join(modules, pkg)
  for (const style of styles) {
    const css = fs.readFileSync(path.join(pkgDir, `${style}.css`), "utf8")
    for (const block of css.split(/(?=\/\* )/)) {
      const subset = SUBSETS.find((s) => block.startsWith(`/* ${pkg}-${s}-`))
      if (!subset || !block.includes("@font-face")) continue
      const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1]
      fs.copyFileSync(path.join(pkgDir, "files", file), path.join(outDir, file))
      // woff2 only (every current browser), served from the site itself
      rules.push(block.replace(/src: [^;]+;/, `src: ${url(file)};`).trim())
    }
  }
  fs.copyFileSync(path.join(pkgDir, "LICENSE"), path.join(outDir, `${pkg}-LICENSE.txt`))
}

// --- Emojis: which ones the site uses
function walk(dir, test) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) return []
    const full = path.join(dir, entry.name)
    return entry.isDirectory() ? walk(full, test) : test(entry.name) ? [full] : []
  })
}
const sources = [
  ...walk(path.join(root, "content"), (name) => name.endsWith(".md")),
  ...walk(path.join(root, "local-plugins"), (name) => /\.(tsx?|css)$/.test(name)),
  path.join(root, "quartz.config.yaml"),
]
const used = new Set()
for (const file of sources) {
  const text = fs.readFileSync(file, "utf8")
  for (const [char] of text.matchAll(/\p{Extended_Pictographic}|\p{Emoji_Component}/gu)) {
    const cp = char.codePointAt(0)
    // not digits, #, *, ©, ®: the text font has those; not the invisible
    // joiner and variation selector, which every cut-down file gets anyway
    if (cp > 0xff && cp !== 0xfe0f && cp !== 0x200d) used.add(cp)
  }
}

// --- Icons
const iconsDir = path.join(here, "..", "node_modules", "bootstrap-icons")
const icons = await buildIconFont(iconsDir, ICONS, ICON_LOOK)
if (icons.missing.length > 0)
  throw new Error(`Unknown Bootstrap Icons names: ${icons.missing.join(", ")}`)
fs.writeFileSync(path.join(outDir, "site-icons.woff2"), icons.woff2)
fs.copyFileSync(path.join(iconsDir, "LICENSE"), path.join(outDir, "bootstrap-icons-LICENSE.txt"))
const iconCps = new Set(icons.codepoints)

// --- Emojis: Fontsource's pieces, and the cut-down files
const emojiDir = path.join(modules, "noto-emoji")
const parseRange = (range) =>
  range.split(",").map((part) => {
    const [from, to] = part.trim().replace(/^U\+/i, "").split("-")
    return [parseInt(from, 16), parseInt(to ?? from, 16)]
  })
// sorted code points -> "U+1f4c4,U+1f4dc-1f4dd"
function toRange(cps) {
  const parts = []
  for (let i = 0; i < cps.length; i++) {
    let j = i
    while (j + 1 < cps.length && cps[j + 1] === cps[j] + 1) j++
    const hex = (cp) => cp.toString(16)
    parts.push(j > i ? `U+${hex(cps[i])}-${hex(cps[j])}` : `U+${hex(cps[i])}`)
    i = j
  }
  return parts.join(",")
}
const fallback = []
const small = []
const emojiCss = fs.readFileSync(path.join(emojiDir, "400.css"), "utf8")
for (const block of emojiCss.split(/(?=\/\* )/)) {
  if (!block.includes("@font-face")) continue
  const file = block.match(/url\(\.\/files\/([^)]+\.woff2)\)/)[1]
  const ranges = parseRange(block.match(/unicode-range: ([^;]+);/)[1])
  const all = ranges
    .flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, k) => a + k))
    .filter((cp) => !iconCps.has(cp)) // drawn by Site Icons
  const inPiece = all.filter((cp) => used.has(cp))
  const rest = all.filter((cp) => !used.has(cp))
  // Two names for the same file: emojis shown as pictures by default go
  // first in the font list (Safari otherwise skips an emoji web font that
  // comes after the text font, and uses Apple's colour emojis); symbols that
  // are text by default (digits, #, ©, ™, arrows) come after the text font,
  // so it keeps drawing the ones it has. See fontVariables in src/index.tsx.
  const picture = (cp) => /\p{Emoji_Presentation}/u.test(String.fromCodePoint(cp))
  const face = (name, cps) =>
    [
      [EMOJI, cps.filter(picture)],
      [EMOJI_TEXT, cps.filter((cp) => !picture(cp))],
    ]
      .filter(([, part]) => part.length > 0)
      .map(
        ([family, part]) =>
          `@font-face {\n  font-family: '${family}';\n  font-style: normal;\n  font-display: block;\n  font-weight: ${EMOJI_WEIGHT};\n  src: ${url(name)};\n  unicode-range: ${toRange(part)};\n}`,
      )
      .join("\n")

  // the piece itself, for the emojis the site doesn't use yet
  if (rest.length > 0) {
    fs.copyFileSync(path.join(emojiDir, "files", file), path.join(outDir, file))
    fallback.push(`/* ${file}: other emojis */\n${face(file, rest)}`)
  }
  // a small file with only the emojis in use
  if (inPiece.length > 0) {
    const name = file.replace("-normal.woff2", "-site.woff2")
    const text = String.fromCodePoint(...inPiece, 0xfe0f, 0x200d)
    const source = fs.readFileSync(path.join(emojiDir, "files", file))
    const font = await subsetFont(source, text, { targetFormat: "woff2" })
    fs.writeFileSync(path.join(outDir, name), font)
    small.push(`/* ${name}: the emojis the site uses */\n${face(name, inPiece)}`)
  }
}
fs.copyFileSync(path.join(emojiDir, "LICENSE"), path.join(outDir, "noto-emoji-LICENSE.txt"))
rules.push(
  ...fallback,
  ...small,
  `/* site-icons.woff2: emojis drawn as Bootstrap Icons */\n@font-face {\n  font-family: 'Site Icons';\n  font-style: normal;\n  font-display: block;\n  font-weight: ${EMOJI_WEIGHT};\n  src: ${url("site-icons.woff2")};\n  unicode-range: ${toRange(icons.codepoints)};\n}`,
)

fs.writeFileSync(
  path.join(here, "src", "fonts.css"),
  `/* Generated by update-fonts.mjs from Fontsource (OFL-1.1). Don't edit by hand. */\n${rules.join("\n")}\n`,
)
const size = fs.readdirSync(outDir).reduce((n, f) => n + fs.statSync(path.join(outDir, f)).size, 0)
const smallSize = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith("-site.woff2"))
  .reduce((n, f) => n + fs.statSync(path.join(outDir, f)).size, 0)
console.log(
  `${rules.length} @font-face rules, fonts/ is ${(size / 1024).toFixed(0)} KB; ` +
    `${used.size} emojis in use: ${iconCps.size} as icons (${(icons.woff2.length / 1024).toFixed(0)} KB), ` +
    `the others in ${(smallSize / 1024).toFixed(0)} KB`,
)
