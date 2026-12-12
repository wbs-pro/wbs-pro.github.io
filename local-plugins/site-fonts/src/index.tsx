// Serves the site's fonts from the site itself: no request to Google, files
// ~4x smaller than the TTFs Quartz's own self-hosting downloads (woff2, Latin
// and Latin Extended only). The font names are set in quartz.config.yaml ->
// configuration.theme.typography; with fontOrigin "local" Quartz uses those
// names and loads nothing itself.
//
// fonts/ and fonts.css come from update-fonts.mjs (see that file to change
// fonts or weights).
import { fileURLToPath } from "node:url"
import fontFaces from "./fonts.css"

const FONT_DIR = "site-fonts"
// Body text font, needed for the first paint of every page.
const PRELOAD = "ibm-plex-sans-latin-400-normal.woff2"

const SiteFonts = () => ({
  name: "SiteFonts",
  // Quartz copies these files to static/plugins/site-fonts/.
  externalResources: () => ({
    css: [],
    js: [],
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
          __html: fontFaces.replace(/\/\*.*?\*\//g, "").replace(/\s*\n\s*/g, ""),
        }}
      />,
    ],
  }),
  async *emit() {},
})

export default SiteFonts
