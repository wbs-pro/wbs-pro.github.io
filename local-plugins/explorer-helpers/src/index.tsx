import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./explorer-helpers.client.ts"

// No markup: only the browser script that adds two behaviours from the v4
// site to Quartz's explorer (see explorer-helpers.client.ts).
export const ExplorerHelpers = (() => {
  const ExplorerHelpers: QuartzComponent = () => null
  ExplorerHelpers.afterDOMLoaded = script
  return ExplorerHelpers
}) satisfies QuartzComponentConstructor
