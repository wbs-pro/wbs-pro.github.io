import { driver, type DriveStep } from "driver.js"

// Same key as the old v4 tour, so returning readers don't see it again.
const STORAGE_KEY = "quartzTutorialShown"

// [CSS selector, title, text]. Steps whose element isn't on the page or is
// hidden (e.g. the graph on mobile) are skipped.
function stepList(mobile: boolean): [string, string, string][] {
  return [
    [".search-button", "🔍 Search", "Quickly find any content using the search feature."],
    mobile
      ? [
          ".explorer-toggle.mobile-explorer",
          "📂 Explorer",
          "Tap this menu button to browse all pages and folders.",
        ]
      : [".explorer", "📂 Explorer", "Browse through all pages and folders here."],
    [".graph", "📊 Graph view", "See how pages are connected to each other."],
    [".darkmode", "💡 Theme", "Switch between light and dark themes."],
    [".readermode", "📖 Reader mode", "Hide the sidebars to focus on reading."],
    [".tour-button", "❓ Help", "Click here any time to see this tour again."],
  ]
}

function isShown(element: Element | null): element is HTMLElement {
  return element instanceof HTMLElement && element.getClientRects().length > 0
}

function buildSteps(): DriveStep[] {
  const mobile = window.matchMedia("(max-width: 800px)").matches
  const steps: DriveStep[] = [
    {
      popover: { title: "👋 Welcome", description: "Let me show you around this digital garden!" },
    },
  ]
  for (const [selector, title, description] of stepList(mobile)) {
    const element = document.querySelector(selector)
    if (isShown(element)) steps.push({ element, popover: { title, description } })
  }
  return steps
}

function remember() {
  try {
    localStorage.setItem(STORAGE_KEY, "true")
  } catch {
    // storage can be blocked (private browsing); the tour just shows again
  }
}

function alreadySeen(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) !== null
  } catch {
    return true
  }
}

function startTour() {
  const tour = driver({
    steps: buildSteps(),
    popoverClass: "site-tour",
    overlayOpacity: 0.5,
    stagePadding: 6,
    allowClose: true,
    smoothScroll: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    nextBtnText: "Next →",
    prevBtnText: "← Back",
    doneBtnText: "Got it!",
    onDestroyed: remember,
  })
  tour.drive()
}

let triedAutoStart = false

document.addEventListener("nav", () => {
  const button = document.querySelector(".tour-button")
  if (button) {
    button.addEventListener("click", startTour)
    window.addCleanup(() => button.removeEventListener("click", startTour))
  }

  // Only on the first page a new reader opens, not on every navigation.
  if (!triedAutoStart) {
    triedAutoStart = true
    if (!alreadySeen()) startTour()
  }
})
