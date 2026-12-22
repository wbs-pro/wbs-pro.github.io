// Small copies of the gallery's images, made while the site is built. A strip
// shows its images 150px wide; the originals (certificates 2339px wide, about
// 330 KB each) would all be downloaded just for that. In the page, each
// <img> of a strip gets the small copy; its link keeps the original, which the
// full-size viewer opens. The notes don't change.
import fs from "node:fs/promises"
import path from "node:path"
import { slugifyFilePath } from "@quartz-community/utils"
import type { Element, Root } from "hast"
import sharp from "sharp"
import { visit } from "unist-util-visit"

// twice the width in gallery.css (max-width: 150px), for sharp screens
const WIDTH = 300
const SUFFIX = "-thumb.webp"
const IMAGE = /\.(png|jpe?g|webp|avif)$/i

type Ctx = { argv: { directory: string; output: string }; allFiles: string[] }
type Page = { data: { slug?: string } }

// address on the site ("blog/media/x.png") -> file in content/ ("Blog/Media/x.png")
const imagesByAddress = (ctx: Ctx) =>
  new Map(
    ctx.allFiles
      .filter((file) => IMAGE.test(file))
      .map((file) => [slugifyFilePath(file as never) as string, file]),
  )

const stripImages = (tree: Root): Element[] => {
  const images: Element[] = []
  visit(tree, "element", (track: Element) => {
    if (![track.properties.className].flat().includes("gallery-track")) return
    visit(track, "element", (el: Element) => {
      if (el.tagName === "img") images.push(el)
    })
  })
  return images
}

// the address an image's src leads to from its page; null for other websites
function addressOf(img: Element, page: Page): string | null {
  const src = img.properties.src
  if (typeof src !== "string" || /^([a-z][a-z0-9+.-]*:|\/\/)/i.test(src)) return null
  const folder = path.posix.dirname(page.data.slug ?? "index")
  try {
    return path.posix.join("/", src.startsWith("/") ? "" : folder, decodeURI(src)).slice(1)
  } catch {
    return null // not a valid address: leave the image as it is
  }
}

export const GalleryThumbnails = () => ({
  name: "GalleryThumbnails",

  // Runs after Quartz has resolved the notes' links (order in quartz.config.yaml).
  htmlPlugins: (ctx: Ctx) => [
    () => async (tree: Root, page: Page) => {
      const images = stripImages(tree)
      if (images.length === 0) return
      const files = imagesByAddress(ctx)
      for (const img of images) {
        const file = files.get(addressOf(img, page) ?? "")
        if (!file) continue
        const { width, height } = await sharp(path.join(ctx.argv.directory, file)).metadata()
        if (width <= WIDTH) continue
        img.properties.src = `${img.properties.src}${SUFFIX}`
        // the strip keeps its place while the images load
        img.properties.width = WIDTH
        img.properties.height = Math.round((height * WIDTH) / width)
      }
    },
  ],

  async *emit(ctx: Ctx, content: [Root, Page][]) {
    const wanted = new Set<string>()
    for (const [tree, page] of content)
      for (const img of stripImages(tree)) {
        const address = addressOf(img, page)
        if (address?.endsWith(SUFFIX)) wanted.add(address)
      }
    if (wanted.size === 0) return
    const files = imagesByAddress(ctx)
    const written = await Promise.all(
      [...wanted].map(async (address) => {
        const file = files.get(address.slice(0, -SUFFIX.length))
        if (!file) return null
        const out = path.join(ctx.argv.output, address)
        await fs.mkdir(path.dirname(out), { recursive: true })
        await sharp(path.join(ctx.argv.directory, file))
          .resize({ width: WIDTH })
          .webp({ quality: 80 })
          .toFile(out)
        return out
      }),
    )
    for (const out of written) if (out) yield out
  },
})
