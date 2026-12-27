import introJs from "intro.js"

// intro.js 8 has no exported name for this; "floating" is a centred box without a target
type TooltipPosition = "floating" | "top" | "bottom" | "left" | "right"
type Step = { element?: HTMLElement; title: string; intro: string; position?: TooltipPosition }

function isShown(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.getClientRects().length > 0
}

function isInStickyBar(element: Element): boolean {
  for (let e: Element | null = element; e && e !== document.body; e = e.parentElement) {
    const position = getComputedStyle(e).position
    if (position === "sticky" || position === "fixed") return true
  }
  return false
}

// The steps and their wording are the v4 site's. A step whose element is
// missing or hidden (e.g. the graph on small screens) is left out.
function buildSteps(mobile: boolean): Step[] {
  const steps: (Step | null)[] = [
    {
      title: "🧭 Welcome",
      intro: "A quick look around Field Notes: where things are and how to find them.",
      position: "floating",
    },
    {
      element: document.querySelector(".search-button") as HTMLElement,
      title: "🔍 Search",
      intro: "Quickly find any content using the search feature",
      position: "bottom",
    },
    {
      element: document.querySelector(".site-nav") as HTMLElement,
      title: "📂 Menu",
      intro:
        "The main pages: resume, certifications and training, knowledge base, blog and contact",
      position: "bottom",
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

// The step count above the title, and names for screen readers, which intro.js
// leaves out: the dialog is named by
// its title, and the step dots are plain buttons ("Step 2 of 6"), not tabs.
function labelTour(current: number) {
  const tooltip = document.querySelector(".introjs-tooltip")
  const title = document.querySelector(".introjs-tooltip-title")
  if (tooltip && title) {
    title.id = "introjs-title"
    tooltip.setAttribute("aria-labelledby", title.id)
  }
  document.querySelector(".introjs-bullets ul")?.removeAttribute("role")
  const dots = document.querySelectorAll(".introjs-bullets a")
  // the small label above the title: "Site tour 2/6"
  const header = document.querySelector(".introjs-tooltip-header")
  if (header) {
    let label = header.querySelector(".tour-label")
    if (!label) {
      label = document.createElement("p")
      label.className = "tour-label"
      header.prepend(label)
    }
    label.textContent = `Site tour ${current + 1}/${dots.length}`
  }
  dots.forEach((dot, i) => {
    dot.parentElement?.removeAttribute("role")
    dot.setAttribute("aria-label", `Step ${i + 1} of ${dots.length}`)
    if (i === current) dot.setAttribute("aria-current", "step")
    else dot.removeAttribute("aria-current")
  })
}

// Opened only from the help (ⓘ) button, never by itself.
function startTour() {
  // Phone wording ("Tap …"), at the same width as on the v4 site.
  const mobile = window.innerWidth <= 768
  const tour = introJs.tour().setOptions({
    steps: buildSteps(mobile),
    showProgress: false,
    showBullets: true,
    exitOnOverlayClick: false,
    exitOnEsc: true,
    disableInteraction: true,
    helperElementPadding: 12,
    // where a tooltip goes when its step names no position; it moves to the
    // next side in positionPrecedence if it doesn't fit
    tooltipPosition: "bottom",
    autoPosition: true,
    positionPrecedence: ["bottom", "top", "right", "left"],
    showStepNumbers: false,
    keyboardNavigation: true,
    scrollTo: "off",
    scrollToElement: false,
    doneLabel: "Got it!",
    nextLabel: "Next →",
    prevLabel: "← Back",
    overlayOpacity: 0.5,
  })

  tour.onBeforeChange((element) => {
    // intro.js places its highlight by page position and doesn't follow a
    // sticky bar (the phone header): go back to the top, where the bar is in
    // its normal place, before such a step is shown.
    if (element && isInStickyBar(element) && window.scrollY > 0) {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
    return true
  })

  tour.onAfterChange((element) => {
    labelTour(tour.getCurrentStep() ?? 0)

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
    if (tour.getCurrentStep() === 0) {
      button.textContent = "Exit"
      button.classList.remove("introjs-disabled")
      button.addEventListener("click", () => tour.exit(true))
    } else {
      button.textContent = "← Back"
      button.addEventListener("click", () => tour.previousStep())
    }
  })

  // A click on a step's segment goes to that step. intro.js 8.7's own handler
  // (goToStep) doesn't wait for its first half, so it only moves to the next
  // step; this one runs before it: jump beside the step, then move onto it.
  const onSegmentClick = async (event: MouseEvent) => {
    const segment = (event.target as Element).closest(".introjs-bullets a")
    if (!segment) return
    event.preventDefault()
    event.stopPropagation()
    const target = Number(segment.getAttribute("data-step-number")) - 1
    const current = tour.getCurrentStep() ?? 0
    if (target > current) {
      if (target - 1 > current) await tour.setCurrentStep(target - 1)
      await tour.nextStep()
    } else if (target < current) {
      if (target + 1 < current) await tour.setCurrentStep(target + 1)
      await tour.previousStep()
    }
  }
  document.addEventListener("click", onSegmentClick, true)

  tour.onExit(() => {
    document.removeEventListener("click", onSegmentClick, true)
    if (mobile && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "smooth" })
  })

  tour.start()
}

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
})
