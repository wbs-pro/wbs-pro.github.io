import type { QuartzComponent, QuartzComponentConstructor } from "@quartz-community/types"
import driverCss from "driver.js/dist/driver.css"
import css from "./tour.css"
import script from "inline:./tour.client.ts"

// "?" button in the sidebar toolbar. It starts a guided tour of the site,
// which also opens by itself on a reader's first visit. The tour's steps are
// in tour.client.ts.
export const OnboardingTour = (() => {
  const OnboardingTour: QuartzComponent = () => (
    <button type="button" class="tour-button" aria-label="Show site tour" title="Site tour">
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm-1-5h2v2h-2v-2Zm1-10a4 4 0 0 0-4 4h2a2 2 0 1 1 2 2 1 1 0 0 0-1 1v2h2v-1.13A4 4 0 0 0 12 5Z" />
      </svg>
    </button>
  )

  OnboardingTour.css = [driverCss, css]
  OnboardingTour.afterDOMLoaded = script
  return OnboardingTour
}) satisfies QuartzComponentConstructor
