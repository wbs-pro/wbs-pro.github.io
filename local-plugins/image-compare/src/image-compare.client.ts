// Turns `> [!compare]` callouts with two images into before/after sliders
// (see index.tsx). The slider is a range input laid over the picture, so it
// works with a mouse, touch and the keyboard (arrow keys, Home, End).

function labelOf(img: HTMLImageElement, fallback: string): string {
  const alt = img.getAttribute("alt")?.trim() ?? ""
  // Quartz uses the file name as alt text when the embed has none
  if (!alt || /\.(webp|png|jpe?g|gif|avif|svg)$/i.test(alt)) return fallback
  return alt
}

function build(callout: HTMLElement) {
  const images = callout.querySelectorAll<HTMLImageElement>(".callout-content img")
  if (images.length < 2) return
  const [before, after] = [images[0]!, images[1]!]
  const beforeLabel = labelOf(before, "Before")
  const afterLabel = labelOf(after, "After")
  const title = callout.querySelector(".callout-title-inner")?.textContent?.trim() ?? ""

  const figure = document.createElement("figure")
  figure.className = "image-compare"
  figure.style.setProperty("--position", "50%")

  const frame = document.createElement("div")
  frame.className = "image-compare-frame"

  const afterImg = document.createElement("img")
  afterImg.className = "image-compare-after"
  afterImg.src = after.currentSrc || after.src
  afterImg.alt = `${afterLabel}${title ? `: ${title}` : ""}`
  afterImg.decoding = "async"

  const beforeImg = document.createElement("img")
  beforeImg.className = "image-compare-before"
  beforeImg.src = before.currentSrc || before.src
  beforeImg.alt = `${beforeLabel}${title ? `: ${title}` : ""}`
  beforeImg.decoding = "async"

  const divider = document.createElement("div")
  divider.className = "image-compare-divider"
  divider.setAttribute("aria-hidden", "true")

  const labels = document.createElement("div")
  labels.className = "image-compare-labels"
  labels.setAttribute("aria-hidden", "true")
  const left = document.createElement("span")
  left.textContent = beforeLabel
  const right = document.createElement("span")
  right.textContent = afterLabel
  labels.append(left, right)

  const range = document.createElement("input")
  range.type = "range"
  range.min = "0"
  range.max = "100"
  range.step = "0.5"
  range.value = "50"
  range.className = "image-compare-range"
  range.setAttribute(
    "aria-label",
    `${title || "Comparison"}: drag to show more of "${beforeLabel}" (left) or "${afterLabel}" (right)`,
  )
  const update = () => figure.style.setProperty("--position", `${range.value}%`)
  range.addEventListener("input", update)

  frame.append(afterImg, beforeImg, divider, labels, range)
  figure.append(frame)

  if (title) {
    const caption = document.createElement("figcaption")
    caption.textContent = title
    figure.append(caption)
  }

  // A portrait picture (a phone screenshot) is shown narrower.
  const markTall = () => {
    if (afterImg.naturalHeight > afterImg.naturalWidth) figure.classList.add("is-tall")
  }
  if (afterImg.complete) markTall()
  else afterImg.addEventListener("load", markTall, { once: true })

  callout.replaceWith(figure)
}

function setUp() {
  document
    .querySelectorAll<HTMLElement>('article .callout[data-callout="compare"]')
    .forEach((callout) => build(callout))
}

document.addEventListener("nav", setUp)
