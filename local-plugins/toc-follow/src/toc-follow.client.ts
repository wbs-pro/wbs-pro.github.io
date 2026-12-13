// Keeps the section being read visible in the table of contents.
//
// Quartz's TOC marks every heading above the bottom of the window "in-view";
// the last of them is the section being read. On a long page the TOC list (or
// the sidebar holding it) scrolls, and Quartz never scrolls it, so that entry
// could sit below the visible part. This scrolls it back into view whenever it
// changes, unless the pointer is over the TOC (the reader is using it).

// the element that actually scrolls: the list itself or a parent (the sidebar)
function tocFollowScroller(from: HTMLElement): HTMLElement | null {
  for (let el: HTMLElement | null = from; el && el !== document.body; el = el.parentElement) {
    const overflow = getComputedStyle(el).overflowY
    if ((overflow === "auto" || overflow === "scroll") && el.scrollHeight > el.clientHeight + 1)
      return el
  }
  return null
}

function tocFollowUpdate(list: HTMLElement) {
  const toc = list.closest(".toc") ?? list
  if (toc.matches(":hover") || list.classList.contains("collapsed")) return
  const inView = list.querySelectorAll<HTMLElement>("a.in-view")
  const current = inView[inView.length - 1] ?? list.querySelector<HTMLElement>("a")
  if (!current) return
  const box = tocFollowScroller(list)
  if (!box) return
  const boxRect = box.getBoundingClientRect()
  const rect = current.getBoundingClientRect()
  const margin = rect.height * 2
  if (rect.top >= boxRect.top + margin && rect.bottom <= boxRect.bottom - margin) return
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  box.scrollTo({
    top: box.scrollTop + rect.top - boxRect.top - box.clientHeight / 2 + rect.height / 2,
    behavior: reduce ? "auto" : "smooth",
  })
}

document.addEventListener("nav", () => {
  for (const list of document.querySelectorAll<HTMLElement>(".toc .toc-content")) {
    let frame: number | undefined
    const schedule = () => {
      if (frame === undefined)
        frame = requestAnimationFrame(() => {
          frame = undefined
          tocFollowUpdate(list)
        })
    }
    // Quartz changes the "in-view" classes as the page scrolls
    const observer = new MutationObserver(schedule)
    observer.observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] })
    schedule()
    window.addCleanup(() => {
      observer.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
    })
  }
})
