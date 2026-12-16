import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./skill-map.client.ts"
import style from "./skill-map.css"

// No markup of its own: the browser script turns each `> [!skills]` callout
// into rows of chips. In a note, under a heading for the area:
//
//   ## 🔒 Security operations
//   > [!skills]
//   > - Security monitoring (SIEM): **Wazuh**, Splunk
//   > - Vulnerability scanning: OpenVAS, *Nessus*
//
// Each line is "Group: tool, tool, …" (the group is optional). Commas inside
// brackets don't split: "Magisk (Alpha, Canary)" is one chip. A plain tool was
// used hands-on; a **bold** one is a core skill (filled chip, also gathered in
// a "Core skills" row in the overview); an *italic* one is known of but not
// used yet (dashed chip). On a page with two or more such areas, an overview
// with the totals and each area's count goes above the first. In Obsidian the
// lines show as written.
export const SkillMap = (() => {
  const SkillMap: QuartzComponent = () => null
  SkillMap.css = style
  SkillMap.afterDOMLoaded = script
  return SkillMap
}) satisfies QuartzComponentConstructor
