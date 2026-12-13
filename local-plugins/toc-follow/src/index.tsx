import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./toc-follow.client.ts"

// No markup: only the browser script that keeps the table of contents
// scrolled to the section being read (see toc-follow.client.ts).
export const TocFollow = (() => {
  const TocFollow: QuartzComponent = () => null
  TocFollow.afterDOMLoaded = script
  return TocFollow
}) satisfies QuartzComponentConstructor
