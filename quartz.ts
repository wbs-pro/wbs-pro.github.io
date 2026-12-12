import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"

// Site customisation that YAML can't express. Keep it short: everything else
// lives in quartz.config.yaml.
ExternalPlugin.Explorer({
  // Runs in the browser after being turned into text, so it must not use
  // anything defined outside the function.
  filterFn: (node) => {
    const hidden = ["tags", "contact", "certifications"]
    const name = (node.slugSegment ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, "")
      .replace(/^-+/, "")
    return !hidden.includes(name)
  },
  // Folder pages are titled "Folder: …" (folder-page `prefixFolders`); the
  // explorer shows just the folder's name.
  mapFn: (node) => {
    if (node.isFolder && node.displayName.startsWith("Folder: ")) {
      node.displayName = node.displayName.slice("Folder: ".length)
    }
  },
})

const config = await loadQuartzConfig()
export default config
export const layout = await loadQuartzLayout()
