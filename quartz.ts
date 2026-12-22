import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"
import type { ExplorerOptions } from "@quartz-community/explorer"
import { registerCondition } from "./quartz/plugins/loader/conditions"

// "dated": pages show their date and reading time unless the note's
// properties say `show-date: false` (reference pages: home, contact, resume…).
// Used by content-meta in quartz.config.yaml.
registerCondition("dated", (props) => props.fileData.frontmatter?.["show-date"] !== false)

// Site customisation that YAML can't express. Keep it short: everything else
// lives in quartz.config.yaml.
//
// Explorer order and filter. The explorer is disabled (the site-nav bar
// replaced it), and a disabled plugin isn't in .quartz/plugins, hence the type
// and "?.": these options apply again as soon as it is enabled.
const plugins = ExternalPlugin as { Explorer?: (options: Partial<ExplorerOptions>) => unknown }
plugins.Explorer?.({
  // Both functions run in the browser after being turned into text, so they
  // must not use anything defined outside themselves.

  // Pages left out of the explorer, by file name (lowercase, without emoji).
  filterFn: (node) => {
    const hidden = ["tags"]
    const name = (node.slugSegment ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/^-+/, "")
    return !hidden.includes(name)
  },

  // The main pages first, in this order (file names as above), then other
  // pages, then folders; inside each group, newest first, then by title.
  // (No named helper functions in here: the build wraps those in code the
  // browser doesn't have.)
  sortFn: (a, b) => {
    if (a.isFolder !== b.isFolder) return a.isFolder ? 1 : -1
    const pinned = ["resume", "certifications", "contact"]
    const [rankA, rankB] = [a, b].map((node) => {
      const name = (node.slugSegment ?? "")
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, "")
        .replace(/^-+/, "")
      return pinned.includes(name) ? pinned.indexOf(name) : pinned.length
    })
    const [timeA, timeB] = [a, b].map((node) =>
      typeof node.data?.date === "string" ? Date.parse(node.data.date) || 0 : 0,
    )
    return (
      rankA - rankB ||
      timeB - timeA ||
      (a.displayName ?? "").localeCompare(b.displayName ?? "", undefined, { numeric: true })
    )
  },
})

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
