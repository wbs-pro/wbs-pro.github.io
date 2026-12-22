// Speed of the auto-scrolling strip.
const PIXELS_PER_SECOND = 25
// Easing shared by the viewer's animations: quick start, soft landing.
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)"

const icon = (path: string) =>
  `<svg viewBox="0 0 16 16" width="20" height="20" aria-hidden="true" fill="currentColor"><path fill-rule="evenodd" d="${path}"/></svg>`
// Bootstrap Icons (MIT): chevron-left, chevron-right, x-lg
const ICON_PREV = icon(
  "M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0",
)
const ICON_NEXT = icon(
  "M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708",
)
const ICON_CLOSE = icon(
  "M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z",
)

// One strip of thumbnails. It moves itself (unless the reader asks for reduced
// motion) and can bring any image to its centre, which the viewer uses on close
// so the strip shows the last image the reader looked at.
class Strip {
  readonly links: HTMLAnchorElement[]
  readonly copies: HTMLAnchorElement[] = []
  readonly animated: boolean
  private offset = 0
  private hovered = false
  private focused = false
  static viewerOpen = false

  constructor(
    readonly gallery: HTMLElement,
    readonly track: HTMLElement,
    reduceMotion: boolean,
  ) {
    this.links = Array.from(track.querySelectorAll<HTMLAnchorElement>(":scope > a"))
    this.animated = !reduceMotion && this.links.length > 1
    if (!this.animated) return

    // Repeat the images once so the strip can loop without a jump. The copies
    // are hidden from screen readers and keyboard focus.
    for (const link of this.links) {
      const copy = link.cloneNode(true) as HTMLAnchorElement
      copy.setAttribute("aria-hidden", "true")
      copy.tabIndex = -1
      track.appendChild(copy)
      this.copies.push(copy)
    }
    gallery.classList.add("is-animated")
  }

  get paused() {
    return this.hovered || this.focused || Strip.viewerOpen
  }

  // Width of one set of images (plus the gap before the copies): moving by it
  // lands exactly where the strip started.
  private get loopWidth() {
    return this.copies[0].offsetLeft - this.links[0].offsetLeft
  }

  private apply() {
    this.track.style.transform = `translateX(${-this.offset}px)`
  }

  step(seconds: number) {
    if (!this.animated || this.paused) return
    const loop = this.loopWidth
    if (loop <= 0) return
    this.offset = (this.offset + seconds * PIXELS_PER_SECOND) % loop
    this.apply()
  }

  // Put image `index` in the middle of the strip.
  centre(index: number) {
    const link = this.links[index]
    // (offsetLeft counts from a positioned ancestor, not the strip: measure from the first image)
    const target =
      link.offsetLeft -
      this.links[0].offsetLeft +
      link.offsetWidth / 2 -
      this.gallery.clientWidth / 2
    if (!this.animated) {
      this.gallery.scrollLeft = target
      return
    }
    const loop = this.loopWidth
    this.offset = ((target % loop) + loop) % loop
    this.apply()
  }

  // The thumbnail for image `index` that is on screen now (the original or its copy).
  visibleThumb(index: number): HTMLElement | null {
    const box = this.gallery.getBoundingClientRect()
    for (const el of [this.links[index], this.copies[index]]) {
      const img = el?.querySelector("img")
      if (!img) continue
      const r = img.getBoundingClientRect()
      const middle = r.left + r.width / 2
      if (middle > box.left && middle < box.right) return img
    }
    return null
  }

  listen() {
    const g = this.gallery
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") this.hovered = true
    }
    const leave = () => (this.hovered = false)
    // Stop for keyboard focus only: a mouse click must not leave the strip
    // frozen until the reader clicks somewhere else.
    const focusIn = () => {
      // closing the viewer hands focus back to the thumbnail that opened it:
      // the viewer's own close handler decides where focus and the strip go
      if (Strip.viewerOpen) return
      const active = this.track.querySelector<HTMLAnchorElement>("a:focus-visible")
      this.focused = !!active
      if (active) {
        const i = this.links.indexOf(active)
        if (i >= 0) this.centre(i)
      }
    }
    const focusOut = () => (this.focused = false)
    g.addEventListener("pointerenter", enter)
    g.addEventListener("pointerleave", leave)
    g.addEventListener("focusin", focusIn)
    g.addEventListener("focusout", focusOut)
    window.addCleanup(() => {
      g.removeEventListener("pointerenter", enter)
      g.removeEventListener("pointerleave", leave)
      g.removeEventListener("focusin", focusIn)
      g.removeEventListener("focusout", focusOut)
    })
  }
}

// Full-size image viewer built on the browser's own <dialog> element: Esc
// closes it, focus stays inside while it's open; ← and →, the buttons or a
// swipe change image. It grows out of the thumbnail and shrinks back into it.
function openViewer(strip: Strip, start: number, from: HTMLElement | null, byKeyboard: boolean) {
  const links = strip.links
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const dialog = document.createElement("dialog")
  dialog.className = "gallery-viewer"
  dialog.setAttribute("aria-label", "Image viewer")
  dialog.innerHTML = `
    <div class="gallery-scrim"></div>
    <figure><img alt="" draggable="false"><figcaption><span class="gallery-caption"></span><span class="gallery-count"></span></figcaption></figure>
    <button type="button" class="gallery-prev" aria-label="Previous image">${ICON_PREV}</button>
    <button type="button" class="gallery-next" aria-label="Next image">${ICON_NEXT}</button>
    <button type="button" class="gallery-close" aria-label="Close">${ICON_CLOSE}</button>`
  if (links.length < 2) dialog.classList.add("is-single")

  const scrim = dialog.querySelector<HTMLElement>(".gallery-scrim")!
  const figure = dialog.querySelector("figure")!
  const image = dialog.querySelector("img")!
  const caption = dialog.querySelector<HTMLElement>(".gallery-caption")!
  const count = dialog.querySelector<HTMLElement>(".gallery-count")!
  let index = start
  let closing = false
  let changing: Promise<void> = Promise.resolve()

  const captionOf = (i: number) =>
    links[i].dataset.caption ?? links[i].querySelector("img")?.alt ?? ""
  const preload = (i: number) => {
    const n = (i + links.length) % links.length
    new Image().src = links[n].href
  }
  const fill = (i: number) => {
    index = (i + links.length) % links.length
    image.src = links[index].href
    image.alt = captionOf(index)
    caption.textContent = captionOf(index)
    count.textContent = links.length > 1 ? `${index + 1} / ${links.length}` : ""
    preload(index + 1)
    preload(index - 1)
  }

  const animate = (el: Element, frames: Keyframe[], ms: number) =>
    reduceMotion
      ? Promise.resolve()
      : el.animate(frames, { duration: ms, easing: EASE, fill: "both" }).finished.then(() => {})

  // Transform that makes the full image sit exactly over `thumb`.
  const fromThumb = (thumb: HTMLElement | null) => {
    if (!thumb) return "translateY(16px) scale(0.96)"
    const a = thumb.getBoundingClientRect()
    const b = image.getBoundingClientRect()
    if (!b.width || !b.height) return "scale(0.96)"
    const dx = a.left + a.width / 2 - (b.left + b.width / 2)
    const dy = a.top + a.height / 2 - (b.top + b.height / 2)
    return `translate(${dx}px, ${dy}px) scale(${a.width / b.width}, ${a.height / b.height})`
  }

  const show = (i: number, direction: 1 | -1) => {
    changing = changing.then(async () => {
      if (closing) return
      await animate(
        figure,
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: `translateX(${-24 * direction}px)` },
        ],
        140,
      )
      fill(i)
      await image.decode().catch(() => {})
      await animate(
        figure,
        [
          { opacity: 0, transform: `translateX(${24 * direction}px)` },
          { opacity: 1, transform: "none" },
        ],
        220,
      )
    })
  }

  const close = async () => {
    if (closing) return
    closing = true
    await changing
    // Bring the last image seen to the middle of the strip, behind the scrim,
    // then shrink the viewer back into it.
    strip.centre(index)
    const thumb = strip.visibleThumb(index)
    const controls = dialog.querySelectorAll("button, figcaption")
    controls.forEach((el) => animate(el, [{ opacity: 1 }, { opacity: 0 }], 150))
    await Promise.all([
      animate(scrim, [{ opacity: 1 }, { opacity: 0 }], 260),
      animate(
        image,
        [
          { transform: "none", opacity: 1 },
          { transform: fromThumb(thumb), opacity: thumb ? 1 : 0 },
        ],
        280,
      ),
    ])
    dialog.close()
  }

  dialog.addEventListener("click", (event) => {
    const target = event.target as Element
    if (target.closest(".gallery-close")) close()
    else if (target.closest(".gallery-prev")) show(index - 1, -1)
    else if (target.closest(".gallery-next")) show(index + 1, 1)
    else if (!target.closest("img")) close()
  })
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1, -1)
    if (event.key === "ArrowRight") show(index + 1, 1)
  })
  // Esc: animate out instead of vanishing.
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault()
    close()
  })

  // Swipe on touch screens.
  let swipeX: number | null = null
  dialog.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") swipeX = e.clientX
  })
  dialog.addEventListener("pointerup", (e) => {
    if (swipeX === null) return
    const dx = e.clientX - swipeX
    swipeX = null
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1)
  })

  dialog.addEventListener("close", () => {
    dialog.remove()
    Strip.viewerOpen = false
    // The browser puts focus back on the clicked thumbnail. Keep it there only
    // for keyboard users, on the image they ended on.
    const active = document.activeElement as HTMLElement | null
    if (byKeyboard) links[index].focus({ preventScroll: true })
    else if (active && strip.track.contains(active)) active.blur()
    if (byKeyboard) strip.centre(index)
  })

  // Leaving the page with the viewer open (the Back button) takes the dialog
  // away without closing it: without this, every strip would stay paused.
  window.addCleanup(() => {
    dialog.remove()
    Strip.viewerOpen = false
  })

  Strip.viewerOpen = true
  document.body.appendChild(dialog)
  fill(start)
  dialog.showModal()
  image
    .decode()
    .catch(() => {})
    .then(() => {
      animate(scrim, [{ opacity: 0 }, { opacity: 1 }], 260)
      animate(image, [{ transform: fromThumb(from) }, { transform: "none" }], 340)
      dialog
        .querySelectorAll("button, figcaption")
        .forEach((el) => animate(el, [{ opacity: 0 }, { opacity: 1 }], 300))
      dialog.classList.add("is-ready")
    })
}

document.addEventListener("nav", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const strips: Strip[] = []

  for (const gallery of document.querySelectorAll<HTMLElement>(".gallery")) {
    const track = gallery.querySelector<HTMLElement>(".gallery-track")
    if (!track || track.dataset.ready) continue
    track.dataset.ready = "true"

    const strip = new Strip(gallery, track, reduceMotion)
    if (strip.links.length === 0) continue
    strips.push(strip)
    strip.listen()

    // Open the viewer instead of following the link. Stopping the event here
    // also keeps Quartz's page router from treating it as a page change.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a")
      if (!link || !track.contains(link)) return
      event.preventDefault()
      event.stopPropagation()
      const position = Array.from(track.children).indexOf(link)
      // A click from the keyboard (Enter) has no pointer position.
      openViewer(
        strip,
        position % strip.links.length,
        link.querySelector("img"),
        event.detail === 0,
      )
    }
    track.addEventListener("click", onClick)
    window.addCleanup(() => track.removeEventListener("click", onClick))
  }

  const moving = strips.filter((s) => s.animated)
  if (moving.length === 0) return
  let last = performance.now()
  let frame = requestAnimationFrame(function tick(now) {
    // cap the step so a background tab doesn't jump the strip on return
    const seconds = Math.min((now - last) / 1000, 0.1)
    last = now
    for (const strip of moving) strip.step(seconds)
    frame = requestAnimationFrame(tick)
  })
  window.addCleanup(() => cancelAnimationFrame(frame))
})
