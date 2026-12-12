// Runs in the browser. "nav" fires on the first load and after every page change.
document.addEventListener("nav", () => {
  const button = document.querySelector<HTMLButtonElement>(".scroll-to-top")
  if (!button) return

  const update = () => button.classList.toggle("visible", window.scrollY > 300)
  const toTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
  }

  update()
  window.addEventListener("scroll", update, { passive: true })
  button.addEventListener("click", toTop)
  window.addCleanup(() => {
    window.removeEventListener("scroll", update)
    button.removeEventListener("click", toTop)
  })
})
