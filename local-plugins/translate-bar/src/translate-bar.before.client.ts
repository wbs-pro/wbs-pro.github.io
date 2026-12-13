// Runs in the page's head, before the page is shown (Quartz's beforeDOMLoaded).
// While the bar can translate on the device, the browser's own "Translate this
// page?" offer would only compete with it. <meta name="google"
// content="notranslate"> turns that offer off in Chrome and Edge (Edge ignores
// translate="no"), but only if it is there before the browser decides, which
// is too early for the bar's main script on the published site (its scripts
// load later there than in a local preview). The main script removes the tag
// when the browser turns out not to translate on the device, or when the reader
// closes the bar. Keep these checks in step with readerLanguage() there.
{
  const pref = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase()
  const base = pref.split("-")[0]
  let closed = false
  try {
    closed = localStorage.getItem("translate-bar:closed") !== null
  } catch {
    // storage blocked: treat as not closed
  }
  if (
    base &&
    base !== "en" &&
    "Translator" in globalThis &&
    !closed &&
    !location.hostname.endsWith(".translate.goog") &&
    !document.head.querySelector('meta[name="google"][content="notranslate"]')
  ) {
    const tag = document.createElement("meta")
    tag.name = "google"
    tag.content = "notranslate"
    document.head.append(tag)
  }
}
