import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./link-helpers.client.ts"

// No markup: only the browser script that opens links to other websites in a
// new tab and labels the headings' section links (see link-helpers.client.ts),
// and keeps the highlight of cards and rows under the mouse while scrolling
// (hover-scroll.ts).
export const LinkHelpers = (() => {
  const LinkHelpers: QuartzComponent = () => null
  LinkHelpers.afterDOMLoaded = script
  return LinkHelpers
}) satisfies QuartzComponentConstructor
