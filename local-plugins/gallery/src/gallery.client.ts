// Speed of the auto-scrolling strip.
const PIXELS_PER_SECOND = 25

// Full-size image viewer built on the browser's own <dialog> element:
// Esc closes it, focus stays inside while it's open, ← and → change image.
function openViewer(links: HTMLAnchorElement[], start: number) {
  const dialog = document.createElement("dialog")
  dialog.className = "gallery-viewer"
  dialog.setAttribute("aria-label", "Image viewer")
  dialog.innerHTML = `
    <figure><img alt=""><figcaption></figcaption></figure>
    <button type="button" class="gallery-prev" aria-label="Previous image">‹</button>
    <button type="button" class="gallery-next" aria-label="Next image">›</button>
    <button type="button" class="gallery-close" aria-label="Close">×</button>`

  const image = dialog.querySelector("img")!
  const caption = dialog.querySelector("figcaption")!
  let index = start

  const show = (i: number) => {
    index = (i + links.length) % links.length
    const link = links[index]
    const text = link.dataset.caption ?? link.querySelector("img")?.alt ?? ""
    image.src = link.href
    image.alt = text
    caption.textContent = text
  }

  dialog.addEventListener("click", (event) => {
    const target = event.target as Element
    if (target === dialog || target.closest(".gallery-close")) dialog.close()
    else if (target.closest(".gallery-prev")) show(index - 1)
    else if (target.closest(".gallery-next")) show(index + 1)
  })
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") show(index - 1)
    if (event.key === "ArrowRight") show(index + 1)
  })
  dialog.addEventListener("close", () => dialog.remove())

  document.body.appendChild(dialog)
  show(start)
  dialog.showModal()
}

document.addEventListener("nav", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  for (const gallery of document.querySelectorAll<HTMLElement>(".gallery")) {
    const track = gallery.querySelector<HTMLElement>(".gallery-track")
    if (!track || track.dataset.ready) continue
    track.dataset.ready = "true"

    const links = Array.from(track.querySelectorAll<HTMLAnchorElement>(":scope > a"))
    if (links.length === 0) continue

    // Repeat the images once so the strip can loop without a jump. The copies
    // are hidden from screen readers and keyboard focus.
    if (!reduceMotion && links.length > 1) {
      for (const link of links) {
        const copy = link.cloneNode(true) as HTMLAnchorElement
        copy.setAttribute("aria-hidden", "true")
        copy.tabIndex = -1
        track.appendChild(copy)
      }
      // Images may not have loaded yet, so never assume less than
      // 150px thumbnail + 20px gap per image.
      const width = Math.max(track.scrollWidth / 2, links.length * 170)
      const seconds = width / PIXELS_PER_SECOND
      track.style.setProperty("--gallery-duration", `${seconds}s`)
      gallery.classList.add("is-animated")
    }

    // Open the viewer instead of following the link. Stopping the event here
    // also keeps Quartz's page router from treating it as a page change.
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element).closest("a")
      if (!link || !track.contains(link)) return
      event.preventDefault()
      event.stopPropagation()
      const position = Array.from(track.children).indexOf(link)
      openViewer(links, position % links.length)
    }
    track.addEventListener("click", onClick)
    window.addCleanup(() => track.removeEventListener("click", onClick))
  }
})
