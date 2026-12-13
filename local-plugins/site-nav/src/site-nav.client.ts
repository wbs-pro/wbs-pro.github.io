// The highlight behind the current page's link slides to the next one: at
// once on a click (while the page loads), or after the page changes by any
// other way (a link in the text, Back). One small element, moved with a CSS
// transition; without this script the current link keeps its own highlight.
// Function names start with siteNav: client scripts share one scope.

type SiteNavBox = { x: number; y: number; w: number; h: number }

// where the highlight was when the last page was left, for the next one
let siteNavFrom: SiteNavBox | null = null

function siteNavBox(ul: HTMLElement, el: Element): SiteNavBox {
  const u = ul.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return {
    x: r.left - u.left - ul.clientLeft,
    y: r.top - u.top - ul.clientTop,
    w: r.width,
    h: r.height,
  }
}

function siteNavPlace(indicator: HTMLElement, box: SiteNavBox, animate: boolean) {
  if (!animate) indicator.style.transition = "none"
  indicator.style.transform = `translate(${box.x}px, ${box.y}px)`
  indicator.style.width = `${box.w}px`
  indicator.style.height = `${box.h}px`
  if (!animate) {
    void indicator.offsetWidth // apply the jump before transitions come back
    indicator.style.transition = ""
  }
}

document.addEventListener("prenav", () => {
  const ul = document.querySelector<HTMLElement>(".site-nav ul")
  const indicator = ul?.querySelector(".site-nav-indicator")
  siteNavFrom = ul && indicator ? siteNavBox(ul, indicator) : null
})

document.addEventListener("nav", () => {
  const nav = document.querySelector<HTMLElement>(".site-nav")
  const ul = nav?.querySelector<HTMLElement>("ul")
  if (!nav || !ul) return
  ul.querySelectorAll(".site-nav-indicator").forEach((el) => el.remove())
  const links = Array.from(ul.querySelectorAll<HTMLAnchorElement>("a"))
  const current = links.find((a) => a.getAttribute("aria-current") === "page")
  links.forEach((a) => a.classList.toggle("is-active", a === current))
  const from = siteNavFrom
  siteNavFrom = null
  if (!current) {
    nav.classList.remove("has-indicator")
    return
  }

  const indicator = document.createElement("span")
  indicator.className = "site-nav-indicator"
  indicator.setAttribute("aria-hidden", "true")
  ul.prepend(indicator)
  nav.classList.add("has-indicator")
  const target = siteNavBox(ul, current)
  siteNavPlace(indicator, from ?? target, false)
  if (from) siteNavPlace(indicator, target, true)

  const onClick = (e: MouseEvent) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = e.currentTarget as HTMLAnchorElement
    links.forEach((l) => l.classList.toggle("is-active", l === a))
    siteNavPlace(indicator, siteNavBox(ul, a), true)
  }
  links.forEach((a) => a.addEventListener("click", onClick))

  // a link or the bar changed size (window resized, fonts loaded, the page
  // translated: "Resume" became "CV"): follow at once
  const sizes = new Map<Element, string>()
  const resize = new ResizeObserver((entries) => {
    let changed = false
    for (const entry of entries) {
      const el = entry.target as HTMLElement
      const now = `${el.offsetWidth}x${el.offsetHeight}`
      if (sizes.has(el) && sizes.get(el) !== now) changed = true
      sizes.set(el, now)
    }
    const active = links.find((l) => l.classList.contains("is-active"))
    if (changed && active) siteNavPlace(indicator, siteNavBox(ul, active), false)
  })
  for (const el of [ul, ...links]) resize.observe(el)

  window.addCleanup(() => {
    links.forEach((a) => a.removeEventListener("click", onClick))
    resize.disconnect()
    // (after "prenav" has read it) the next page's bar comes without it
    indicator.remove()
  })
})
