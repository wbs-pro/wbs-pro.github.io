import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import css from "./translate-bar.css"
import script from "inline:./translate-bar.client.ts"
import beforeScript from "inline:./translate-bar.before.client.ts"

// An empty, hidden bar above the page. The script fills it in and shows it
// only to readers whose browser language isn't English (see the client script).
// translate="no" keeps the bar itself out of every translator.
// the attribute as written in HTML (Preact's types only accept a boolean)
const noTranslate = { translate: "no" } as Record<string, string>

export const TranslateBar = (() => {
  const TranslateBar: QuartzComponent = () => (
    <div class="translate-bar" {...noTranslate} role="region" aria-label="Translation" hidden />
  )

  TranslateBar.css = css
  // turns the browser's own translate offer off early (see that file)
  TranslateBar.beforeDOMLoaded = beforeScript
  TranslateBar.afterDOMLoaded = script
  return TranslateBar
}) satisfies QuartzComponentConstructor
