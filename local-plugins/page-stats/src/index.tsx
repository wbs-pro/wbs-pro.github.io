import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./page-stats.client.ts"

// Page size and load time, shown at the right end of the footer's
// "Created with Quartz" line (as on the v4 site). The footer belongs to
// another plugin, so the browser script adds the text to it.
export const PageStats = (() => {
  const PageStats: QuartzComponent = () => null

  PageStats.css = `
footer > p:has(> .page-stats) {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
footer .page-stats {
  color: var(--gray);
  font-size: 0.9em;
}`
  PageStats.afterDOMLoaded = script
  return PageStats
}) satisfies QuartzComponentConstructor
