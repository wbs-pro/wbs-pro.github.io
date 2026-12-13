// After a page change (Quartz redraws the page without reloading it, and the
// card's own little script only runs on a full load): the resume link in the
// browser's language, or both. Same rule as PICK in index.tsx.
document.addEventListener("nav", () => {
  const first = navigator.languages?.[0] ?? navigator.language ?? ""
  const lang = first.toLowerCase().split("-")[0]
  document.querySelectorAll<HTMLElement>(".profile-card-resume").forEach((box) => {
    const chosen = box.querySelector(`a[data-lang="${lang}"]`)
    box.classList.toggle("is-picked", chosen !== null)
    box.querySelectorAll("a").forEach((a) => a.classList.toggle("is-chosen", a === chosen))
  })
})
