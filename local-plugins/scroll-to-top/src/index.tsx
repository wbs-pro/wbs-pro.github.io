import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import css from "./scroll-to-top.css"
import script from "inline:./scroll-to-top.client.ts"

// Floating button that appears after scrolling down and jumps back to the top.
export const ScrollToTop = (() => {
  const ScrollToTop: QuartzComponent = () => (
    <button type="button" class="scroll-to-top" aria-label="Scroll to top">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  )

  ScrollToTop.css = css
  ScrollToTop.afterDOMLoaded = script
  return ScrollToTop
}) satisfies QuartzComponentConstructor
