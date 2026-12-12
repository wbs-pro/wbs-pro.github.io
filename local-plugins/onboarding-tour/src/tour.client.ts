import introJs from "intro.js"

// Same key as the v4 tour, so returning readers don't see it again.
const STORAGE_KEY = "quartzTutorialShown"

type Step = { element?: HTMLElement; title: string; intro: string; position?: string }

function isShown(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.getClientRects().length > 0
}

// The steps and their wording are the v4 site's. A step whose element is
// missing or hidden (e.g. the graph on small screens) is left out.
function buildSteps(narrow: boolean, mobile: boolean): Step[] {
  const explorer = narrow
    ? document.querySelector(".explorer .mobile-explorer")
    : document.querySelector(".explorer .desktop-explorer")
  const steps: (Step | null)[] = [
    {
      title: "👋 Welcome",
      intro: "Let me show you around this digital garden!",
      position: "center",
    },
    {
      element: document.querySelector(".search-button") as HTMLElement,
      title: "🔍 Search",
      intro: "Quickly find any content using the search feature",
      position: "bottom",
    },
    {
      element: explorer as HTMLElement,
      title: "📂 Explorer",
      intro: mobile
        ? "Tap this menu button to browse through all pages and folders"
        : "Browse through all pages and folders here",
      position: narrow ? "right" : "bottom",
    },
    {
      element: document.querySelector(".graph") as HTMLElement,
      title: "📊 Graph View",
      intro: mobile
        ? "Visualize connections between pages"
        : "Visualize how pages are connected to each other",
      position: "bottom",
    },
    {
      element: document.querySelector(".darkmode") as HTMLElement,
      title: "💡 Theme",
      intro: "Toggle between light and dark themes",
      position: "bottom",
    },
    {
      element: document.querySelector(".tour-button") as HTMLElement,
      title: "❓ Help",
      intro: mobile
        ? "Tap here to see this tutorial again"
        : "You can always click this button to revisit this tutorial!",
      position: "bottom",
    },
  ]
  return steps.filter((step): step is Step => {
    if (!step) return false
    if (!("element" in step)) return true
    return isShown(step.element ?? null)
  })
}

function startTour() {
  // Below 1510px the site uses the top bar with the menu button (see custom.scss).
  const narrow = window.matchMedia("(max-width: 1510px)").matches
  // Phone wording ("Tap …"), at the same width as on the v4 site.
  const mobile = window.innerWidth <= 768
  const tour = introJs().setOptions({
    steps: buildSteps(narrow, mobile),
    showProgress: false,
    showBullets: true,
    exitOnOverlayClick: false,
    exitOnEsc: true,
    disableInteraction: true,
    helperElementPadding: 8,
    tooltipPosition: "auto",
    positionPrecedence: ["bottom", "top", "right", "left"],
    showStepNumbers: false,
    keyboardNavigation: true,
    scrollTo: "off",
    scrollToElement: false,
    doneLabel: "Got it!",
    nextLabel: "Next →",
    prevLabel: "← Back",
    overlayOpacity: 0.5,
    tooltipOffset: 10,
  } as Parameters<ReturnType<typeof introJs>["setOptions"]>[0])

  tour.onafterchange(function (element) {
    // Bring the highlighted element into view if it is off screen.
    if (element && element !== document.body) {
      const rect = element.getBoundingClientRect()
      const visible =
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <= window.innerHeight &&
        rect.right <= window.innerWidth
      if (!visible)
        element.scrollIntoView({ block: "center", inline: "nearest", behavior: "smooth" })
    }

    // On the first step the "Back" button becomes "Exit".
    const prev = document.querySelector<HTMLElement>(".introjs-prevbutton")
    if (!prev) return
    const button = prev.cloneNode(true) as HTMLElement
    prev.replaceWith(button)
    if (this.currentStep() === 0) {
      button.textContent = "Exit"
      button.classList.remove("introjs-disabled")
      button.addEventListener("click", () => tour.exit(true))
    } else {
      button.textContent = "← Back"
      button.addEventListener("click", () => tour.previousStep())
    }
  })

  tour.onexit(() => {
    localStorage.setItem(STORAGE_KEY, "true")
    if (mobile && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" })
  })

  tour.start()
}

let shownThisLoad = false

document.addEventListener("nav", () => {
  const button = document.querySelector(".tour-button")
  if (button) {
    const onClick = (event: Event) => {
      event.preventDefault()
      startTour()
    }
    button.addEventListener("click", onClick)
    window.addCleanup(() => button.removeEventListener("click", onClick))
  }

  // First visit: open the tour by itself once.
  if (!shownThisLoad && !localStorage.getItem(STORAGE_KEY)) {
    shownThisLoad = true
    // Wait for the explorer and graph to render so their steps can be found.
    setTimeout(startTour, 300)
  }
})
