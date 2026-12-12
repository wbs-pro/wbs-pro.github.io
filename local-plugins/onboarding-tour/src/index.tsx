import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import introCss from "intro.js/minified/introjs.min.css"
import css from "./tour.css"
import script from "inline:./tour.client.ts"

// ⓘ button next to the theme toggle. It starts a guided tour of the site
// (intro.js, bundled: no CDN), which also opens by itself on a reader's first
// visit. The tour's steps are in tour.client.ts.
export const OnboardingTour = (() => {
  const OnboardingTour: QuartzComponent = () => (
    <button type="button" class="tour-button" aria-label="Start site tutorial">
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
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
      </svg>
    </button>
  )

  // Theme first, then intro.js's own stylesheet: on the v4 site intro.js's CSS
  // loaded last, and its rules (fonts, button layout) win where the theme's
  // aren't !important. Keeping that order keeps the tour looking the same.
  OnboardingTour.css = [css, introCss]
  OnboardingTour.afterDOMLoaded = script
  return OnboardingTour
}) satisfies QuartzComponentConstructor
