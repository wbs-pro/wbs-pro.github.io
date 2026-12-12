import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import script from "inline:./image-compare.client.ts"
import style from "./image-compare.css"

// No markup of its own: the browser script turns each `> [!compare]` callout
// holding two images into a before/after slider. In a note:
//
//   > [!compare] Home page
//   > ![[home-before.webp|Before]]
//   > ![[home-after.webp|After]]
//
// The first image is "before", the second "after"; their text (after the |)
// labels the two sides. Both images should be the same size. Without the
// script (or in Obsidian) the callout simply shows the two images.
export const ImageCompare = (() => {
  const ImageCompare: QuartzComponent = () => null
  ImageCompare.css = style
  ImageCompare.afterDOMLoaded = script
  return ImageCompare
}) satisfies QuartzComponentConstructor
