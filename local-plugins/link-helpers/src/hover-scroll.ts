// The highlight of a card or project row follows the mouse while the page
// scrolls. Browsers update ":hover" only now and then during a smooth scroll,
// so the tile the mouse was on stayed lit as it moved away. On each frame of a
// scroll this marks the tile under the mouse (.hover-now) and the one the
// browser still holds (.hover-stale); custom.scss reads both. Once the mouse
// moves, ":hover" is right again and the marks go.
const hoverTiles = ["projects", "cards"]
  .map((name) => `.callout[data-callout="${name}"] > .callout-content > ul > li`)
  .join(", ")

let hoverMouse: { x: number; y: number } | null = null

function hoverMark(name: string, tile: Element | null) {
  for (const el of document.querySelectorAll(`.${name}`)) {
    if (el !== tile) el.classList.remove(name)
  }
  tile?.classList.add(name)
}

function hoverClear() {
  hoverMark("hover-now", null)
  hoverMark("hover-stale", null)
}

export function followHoverOnScroll() {
  const onPointer = (event: PointerEvent) => {
    hoverMouse = event.pointerType === "touch" ? null : { x: event.clientX, y: event.clientY }
    hoverClear()
  }
  document.addEventListener("pointermove", onPointer, { passive: true })
  document.addEventListener("pointerdown", onPointer, { passive: true })
  document.documentElement.addEventListener("pointerleave", () => {
    hoverMouse = null
    hoverClear()
  })
  // Right before the frame is drawn, when the page is at its new position.
  // ("capture" also hears boxes that scroll by themselves)
  let waiting = false
  const mark = () => {
    waiting = false
    if (!hoverMouse) return
    const under = document.elementFromPoint(hoverMouse.x, hoverMouse.y)
    const now = under?.closest(hoverTiles) ?? null
    const held = document.querySelector(`:is(${hoverTiles}):hover`)
    hoverMark("hover-now", now)
    hoverMark("hover-stale", held === now ? null : held)
  }
  const onScroll = () => {
    if (waiting || !hoverMouse) return
    waiting = true
    requestAnimationFrame(mark)
  }
  document.addEventListener("scroll", onScroll, { capture: true, passive: true })
}
