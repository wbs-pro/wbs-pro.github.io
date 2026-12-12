// The PDF is added to the site by the deploy workflow, so it is missing in a
// local preview (and on the site if Reactive Resume couldn't be reached at
// the last build). Then the page says so and points to the online version,
// instead of showing an empty viewer and download buttons that fail.
async function checkPdf() {
  const section = document.querySelector<HTMLElement>(".resume-file")
  const pdf = section?.dataset.pdf
  if (!section || !pdf) return
  let found = false
  try {
    const response = await fetch(pdf, { method: "HEAD", cache: "no-store" })
    found = response.ok && (response.headers.get("content-type") ?? "").includes("pdf")
  } catch {
    found = false
  }
  section.classList.toggle("resume-missing", !found)
}

document.addEventListener("nav", () => {
  void checkPdf()
})
