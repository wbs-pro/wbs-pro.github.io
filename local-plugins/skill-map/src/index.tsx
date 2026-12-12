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
// brackets don't split: "Magisk (Alpha, Canary)" is one chip. A **bold** tool
// is one used regularly (filled chip), an *italic* one is "familiar with"
// (dashed chip). On a page with two or more such areas, an overview with each
// area's count goes above the first. In Obsidian the lines show as written.
export const SkillMap = (() => {
  const SkillMap: QuartzComponent = () => null
  SkillMap.css = style
  SkillMap.afterDOMLoaded = script
  return SkillMap
}) satisfies QuartzComponentConstructor
