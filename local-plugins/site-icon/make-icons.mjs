// Makes the site's icons from icon.svg (the source; edit it, then run
// `node site-icon/make-icons.mjs` in local-plugins/ and commit icons/):
//   icons/icon.svg              browsers that take SVG icons (most), and the logo
//                               next to the site title in dark mode
//   icons/icon-light.svg        that logo in light mode (from icon-light.svg)
//   icons/favicon.ico           16, 32 and 48 px, for the rest and /favicon.ico requests
//   icons/apple-touch-icon.png  180 px, square corners (iOS rounds them itself)
//   icons/icon.png              192 px, replaces Quartz's static/icon.png
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const dir = path.dirname(fileURLToPath(import.meta.url))
const out = path.join(dir, "icons")
const svg = fs.readFileSync(path.join(dir, "icon.svg"), "utf8")
const square = svg.replace(/ rx="[\d.]+"/g, "")
const png = (source, size) =>
  sharp(Buffer.from(source), { density: 72 * (size / 64) * 2 })
    .resize(size, size)
    .png()
    .toBuffer()

fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, "icon.svg"), svg)
fs.copyFileSync(path.join(dir, "icon-light.svg"), path.join(out, "icon-light.svg"))
fs.writeFileSync(path.join(out, "apple-touch-icon.png"), await png(square, 180))
fs.writeFileSync(path.join(out, "icon.png"), await png(svg, 192))

// An .ico file holding PNG images: a 6-byte header, one 16-byte entry per
// image, then the images.
const images = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(svg, size) })),
)
const header = Buffer.alloc(6)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(images.length, 4)
let offset = 6 + 16 * images.length
const entries = images.map(({ size, data }) => {
  const e = Buffer.alloc(16)
  e.writeUInt8(size, 0)
  e.writeUInt8(size, 1)
  e.writeUInt16LE(1, 4) // colour planes
  e.writeUInt16LE(32, 6) // bits per pixel
  e.writeUInt32LE(data.length, 8)
  e.writeUInt32LE(offset, 12)
  offset += data.length
  return e
})
fs.writeFileSync(
  path.join(out, "favicon.ico"),
  Buffer.concat([header, ...entries, ...images.map((i) => i.data)]),
)
console.log("icons written to", out)
