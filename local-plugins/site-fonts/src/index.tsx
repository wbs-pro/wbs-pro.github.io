// Serves the site's fonts from the site itself: no request to Google, files
// ~4x smaller than the TTFs Quartz's own self-hosting downloads (woff2, Latin
// and Latin Extended only), plus two fonts so emojis look the same on every
// system: "Site Icons" (emojis drawn as Bootstrap Icons) and Noto Emoji (the
// others, in one colour). The font names are set in quartz.config.yaml ->
// configuration.theme.typography; with fontOrigin "local" Quartz uses those
// names and loads nothing itself. This plugin adds the two emoji fonts right
// after each of them, so characters the text font lacks come from them.
//
// fonts/ and fonts.css come from update-fonts.mjs (see that file to change
// fonts or weights, or after adding emojis to notes).
import { fileURLToPath } from "node:url"
import fontFaces from "./fonts.css"

const FONT_DIR = "site-fonts"
// Body text font, needed for the first paint of every page.
const PRELOAD = "ibm-plex-sans-latin-400-normal.woff2"
// Emojis listed in update-fonts.mjs (ICONS) as Bootstrap Icons, then the rest
const ICONS = "Site Icons"
const EMOJI = "Noto Emoji"
const SANS = `system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif`
const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`

type Font = string | { name: string } | undefined
type Ctx = { cfg: { configuration: { theme: { typography: Record<string, Font> } } } }

const fontName = (font: Font) => (typeof font === "string" ? font : font?.name)

// --bodyFont etc., as Quartz names them, with the emoji font after the text font
function fontVariables(typography: Record<string, Font>): string {
  const variables = { title: "titleFont", header: "headerFont", body: "bodyFont", code: "codeFont" }
  const lines = Object.entries(variables).flatMap(([key, variable]) => {
    const name = fontName(typography[key])
    if (!name) return []
    const fallback = key === "code" || /mono/i.test(name) ? MONO : SANS
    return [`--${variable}:"${name}","${ICONS}","${EMOJI}",${fallback}`]
  })
  // doubled :root: wins over Quartz's own definition, wherever it comes in the page.
  // Quartz also gives headings the bare header font name (no emoji font after
  // it); "html h1" outranks that rule.
  return (
    `:root:root{${lines.join(";")}}` + `html :is(h1,h2,h3,h4,h5,h6){font-family:var(--headerFont)}`
  )
}

const SiteFonts = () => ({
  name: "SiteFonts",
  externalResources: (ctx: Ctx) => ({
    css: [],
    js: [],
    // Quartz copies these files to static/plugins/site-fonts/.
    assets: [{ from: fileURLToPath(new URL("../fonts", import.meta.url)), to: FONT_DIR }],
    additionalHead: [
      <link
        rel="preload"
        href={`/static/plugins/${FONT_DIR}/${PRELOAD}`}
        as="font"
        type="font/woff2"
        crossOrigin="anonymous"
      />,
      // A few KB: inlined so no extra stylesheet blocks the first paint.
      <style
        dangerouslySetInnerHTML={{
          __html:
            fontFaces.replace(/\/\*.*?\*\//g, "").replace(/\s*\n\s*/g, "") +
            fontVariables(ctx.cfg.configuration.theme.typography),
        }}
      />,
    ],
  }),
  async *emit() {},
})

export default SiteFonts
