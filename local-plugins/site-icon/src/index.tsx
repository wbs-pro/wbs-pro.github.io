// The site's icon (a terminal prompt, >_), replacing Quartz's default:
// copies icons/ (made from icon.svg by make-icons.mjs) to the site root and
// links them from every page. Quartz's own <link rel="icon"> points at
// static/icon.png, so this writes that file too, and quartz.config.yaml's
// ignorePatterns has "icon.png" so Quartz doesn't copy its default over it.
// The favicon plugin, which makes favicon.ico from Quartz's icon, is off.
import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

type Ctx = { argv: { output: string } }

const ICONS = fileURLToPath(new URL("../icons", import.meta.url))
// file in icons/ -> where it goes on the site
const FILES: [string, string][] = [
  ["icon.svg", "icon.svg"],
  // the logo next to the site title in light mode (custom.scss)
  ["icon-light.svg", "icon-light.svg"],
  ["favicon.ico", "favicon.ico"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
  ["icon.png", "static/icon.png"],
]

const SiteIcon = () => ({
  name: "SiteIcon",
  externalResources: () => ({
    css: [],
    js: [],
    additionalHead: [
      <link rel="icon" href="/favicon.ico" sizes="32x32" />,
      <link rel="icon" href="/icon.svg" type="image/svg+xml" />,
      <link rel="apple-touch-icon" href="/apple-touch-icon.png" />,
    ],
  }),
  async *emit(ctx: Ctx) {
    for (const [from, to] of FILES) {
      const file = path.join(ctx.argv.output, to)
      await fs.mkdir(path.dirname(file), { recursive: true })
      await fs.copyFile(path.join(ICONS, from), file)
      yield file
    }
  },
})

export default SiteIcon
