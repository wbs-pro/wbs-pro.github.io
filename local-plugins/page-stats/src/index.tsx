import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./page-stats.client.ts"

// Small line in the footer showing the page's size and how long it took to load.
export const PageStats = (() => {
  const PageStats: QuartzComponent = () => <p class="page-stats" />

  PageStats.css = `
.page-stats {
  margin: 0;
  color: var(--gray);
  font-size: 0.9em;
}
.page-stats:empty {
  display: none;
}`
  PageStats.afterDOMLoaded = script
  return PageStats
}) satisfies QuartzComponentConstructor
