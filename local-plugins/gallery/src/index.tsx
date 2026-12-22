import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import css from "./gallery.css"
import script from "inline:./gallery.client.ts"
import { GalleryThumbnails } from "./thumbnails"

// Renders nothing itself. It adds the styles and script that turn this markup,
// written directly in a note, into a scrolling strip with a full-size viewer:
//
// <div class="gallery">
//   <div class="gallery-track">
//     <a href="/path/big.png" data-caption="Caption" data-no-popover="true">
//       <img src="/path/big.png" alt="Caption">
//     </a>
//     ...more <a> items...
//   </div>
// </div>
//
// The strip shows small copies of the images, made at each build
// (thumbnails.ts); the viewer opens the originals the links point to.
export const Gallery = (() => {
  const Gallery: QuartzComponent = () => null
  Gallery.css = css
  Gallery.afterDOMLoaded = script
  return Gallery
}) satisfies QuartzComponentConstructor

export default GalleryThumbnails
