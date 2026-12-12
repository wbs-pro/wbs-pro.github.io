// Builds "Site Icons": a small font in which each emoji's code point draws a
// Bootstrap Icons glyph, so emojis written in notes show as matching icons.
import fs from "node:fs"
import path from "node:path"
import opentype from "opentype.js"
import fontverter from "fontverter"

/**
 * @param {string} iconsDir  node_modules/bootstrap-icons
 * @param {Record<string, string>} map  emoji -> Bootstrap Icons name
 * @param {{ scale: number, shift: number, advance: number }} look  in em: icon size,
 *   how far below the baseline it starts, and the width it takes in the text
 * @returns {Promise<{ woff2: Buffer, codepoints: number[], missing: string[] }>}
 */
export async function buildIconFont(iconsDir, map, look) {
  const source = opentype.parse(
    fs.readFileSync(path.join(iconsDir, "font", "fonts", "bootstrap-icons.woff")).buffer,
  )
  const names = JSON.parse(
    fs.readFileSync(path.join(iconsDir, "font", "bootstrap-icons.json"), "utf8"),
  )
  const upm = source.unitsPerEm // icons fill 0..upm
  const scale = look.scale
  const advance = Math.round(look.advance * upm)
  const dx = (advance - upm * scale) / 2
  const dy = -look.shift * upm

  const glyphs = [
    new opentype.Glyph({
      name: ".notdef",
      unicode: 0,
      advanceWidth: advance,
      path: new opentype.Path(),
    }),
  ]
  const codepoints = []
  const missing = []
  for (const [emoji, name] of Object.entries(map)) {
    if (!(name in names)) {
      missing.push(`${emoji} ${name}`)
      continue
    }
    const from = source.charToGlyph(String.fromCodePoint(names[name]))
    const pathOut = new opentype.Path()
    for (const c of from.path.commands) {
      const t = { ...c }
      for (const [x, y] of [
        ["x", "y"],
        ["x1", "y1"],
        ["x2", "y2"],
      ]) {
        if (x in t) t[x] = Math.round(t[x] * scale + dx)
        if (y in t) t[y] = Math.round(t[y] * scale + dy)
      }
      pathOut.commands.push(t)
    }
    const cp = emoji.codePointAt(0)
    codepoints.push(cp)
    glyphs.push(
      new opentype.Glyph({
        name: `u${cp.toString(16)}`,
        unicode: cp,
        advanceWidth: advance,
        path: pathOut,
      }),
    )
  }
  const font = new opentype.Font({
    familyName: "Site Icons",
    styleName: "Regular",
    unitsPerEm: upm,
    ascender: Math.round(upm * 0.8),
    descender: -Math.round(upm * 0.2),
    glyphs,
  })
  const otf = Buffer.from(font.toArrayBuffer())
  const woff2 = await fontverter.convert(otf, "woff2")
  return { woff2, codepoints: codepoints.sort((a, b) => a - b), missing }
}
