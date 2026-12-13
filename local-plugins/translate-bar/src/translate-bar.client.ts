// Machine translation for readers whose browser isn't set to English.
//
// The bar shows when the browser's first language isn't English and the reader
// hasn't closed it. Its button translates the page:
// 1. on the reader's own device, with the browser's built-in Translator API
//    (Chrome 138+, Edge 148+ on desktop): nothing is sent anywhere, and the
//    page keeps working (links, popovers, search) because only text changes;
// 2. where that API is missing (Firefox, Safari, most phones), with the
//    browser's own translator: no script can open it, so the button says where
//    to find it in this browser (and the browser may offer it by itself).
// After a reader chooses on-device translation, every page they open is
// translated until they click "Show original".
// Text marked translate="no" (the tool chips, the bar itself) and code stay as
// they are.

type Strings = {
  notice: string
  action: string
  device: string
  browser: string
  hintDesktop: string
  hintMenu: string
  hintSafari: string
  progress: string
  download: string
  done: string
  original: string
  close: string
}

// The bar's own text, in the reader's language when we have it.
const STRINGS: Record<string, Strings> = {
  fr: {
    notice: "Ce site est en anglais.",
    action: "Lire en français",
    device: "traduction par IA, sur votre appareil",
    browser: "traduction par votre navigateur",
    hintDesktop: "Faites un clic droit sur la page, puis choisissez « Traduire ».",
    hintMenu: "Ouvrez le menu de votre navigateur, puis choisissez « Traduire ».",
    hintSafari:
      "Touchez « aA » dans la barre d’adresse (sur Mac : menu Présentation), puis choisissez « Traduire ».",
    progress: "Traduction…",
    download: "Téléchargement du modèle de traduction…",
    done: "Page traduite par IA sur votre appareil.",
    original: "Voir l’original",
    close: "Fermer",
  },
  es: {
    notice: "Este sitio está en inglés.",
    action: "Leer en español",
    device: "traducción con IA, en tu dispositivo",
    browser: "traducción con tu navegador",
    hintDesktop: "Haz clic derecho en la página y elige «Traducir».",
    hintMenu: "Abre el menú de tu navegador y elige «Traducir».",
    hintSafari:
      "Toca «aA» en la barra de direcciones (en Mac: menú Visualización) y elige «Traducir».",
    progress: "Traduciendo…",
    download: "Descargando el modelo de traducción…",
    done: "Página traducida con IA en tu dispositivo.",
    original: "Ver el original",
    close: "Cerrar",
  },
  de: {
    notice: "Diese Website ist auf Englisch.",
    action: "Auf Deutsch lesen",
    device: "KI-Übersetzung auf Ihrem Gerät",
    browser: "Übersetzung durch Ihren Browser",
    hintDesktop: "Klicken Sie mit der rechten Maustaste auf die Seite und wählen Sie „Übersetzen“.",
    hintMenu: "Öffnen Sie das Menü Ihres Browsers und wählen Sie „Übersetzen“.",
    hintSafari:
      "Tippen Sie in der Adressleiste auf „aA“ (auf dem Mac: Menü „Darstellung“) und wählen Sie „Übersetzen“.",
    progress: "Wird übersetzt…",
    download: "Übersetzungsmodell wird heruntergeladen…",
    done: "Seite per KI auf Ihrem Gerät übersetzt.",
    original: "Original anzeigen",
    close: "Schließen",
  },
  it: {
    notice: "Questo sito è in inglese.",
    action: "Leggi in italiano",
    device: "traduzione con IA, sul tuo dispositivo",
    browser: "traduzione del tuo browser",
    hintDesktop: "Fai clic con il tasto destro sulla pagina e scegli «Traduci».",
    hintMenu: "Apri il menu del browser e scegli «Traduci».",
    hintSafari: "Tocca «aA» nella barra degli indirizzi (su Mac: menu Vista) e scegli «Traduci».",
    progress: "Traduzione in corso…",
    download: "Download del modello di traduzione…",
    done: "Pagina tradotta con IA sul tuo dispositivo.",
    original: "Mostra l’originale",
    close: "Chiudi",
  },
  pt: {
    notice: "Este site está em inglês.",
    action: "Ler em português",
    device: "tradução com IA, no seu dispositivo",
    browser: "tradução pelo seu navegador",
    hintDesktop: "Clique com o botão direito na página e escolha «Traduzir».",
    hintMenu: "Abra o menu do seu navegador e escolha «Traduzir».",
    hintSafari:
      "Toque em «aA» na barra de endereço (no Mac: menu Visualizar) e escolha «Traduzir».",
    progress: "Tradução em curso…",
    download: "Carregando o modelo de tradução…",
    done: "Página traduzida com IA no seu dispositivo.",
    original: "Ver o original",
    close: "Fechar",
  },
}

// Any other language: English text, naming the reader's language.
const englishStrings = (name: string): Strings => ({
  notice: "This site is in English.",
  action: `Translate into ${name}`,
  device: "AI translation, on your device",
  browser: "translation by your browser",
  hintDesktop: 'Right-click the page and choose "Translate".',
  hintMenu: 'Open your browser\'s menu and choose "Translate".',
  hintSafari: 'Tap "aA" in the address bar (on a Mac: the View menu) and choose "Translate".',
  progress: "Translating…",
  download: "Downloading the translation model…",
  done: `Page translated into ${name} by AI on your device.`,
  original: "Show original",
  close: "Close",
})

// The browser's Translator API (not yet in TypeScript's own types).
type TranslatorInstance = { translate(input: string): Promise<string> }
type TranslatorOptions = { sourceLanguage: string; targetLanguage: string }
type TranslatorApi = {
  availability(options: TranslatorOptions): Promise<string>
  create(
    options: TranslatorOptions & {
      monitor?(m: EventTarget): void
    },
  ): Promise<TranslatorInstance>
}
const api = (): TranslatorApi | undefined =>
  (globalThis as unknown as { Translator?: TranslatorApi }).Translator

const CLOSED = "translate-bar:closed"
const AUTO = "translate-bar:auto"

// The reader's language, as a Translator API code.
function readerLanguage(): { target: string } | null {
  const pref = (navigator.languages?.[0] ?? navigator.language ?? "en").toLowerCase()
  const base = pref.split("-")[0]
  if (!base || base === "en") return null
  if (base === "zh") {
    const traditional = /hant|tw|hk|mo/.test(pref)
    return { target: traditional ? "zh-Hant" : "zh" }
  }
  if (base === "nb" || base === "nn") return { target: "no" }
  return { target: base }
}

function stringsFor(target: string): Strings {
  const known = STRINGS[target.split("-")[0]]
  if (known) return known
  let name = target
  try {
    name = new Intl.DisplayNames(["en"], { type: "language" }).of(target) ?? target
  } catch {
    // keep the code
  }
  return englishStrings(name)
}

// Where this browser keeps its own translator.
function browserHint(s: Strings): string {
  const ua = navigator.userAgent
  const mobile =
    (navigator as Navigator & { userAgentData?: { mobile: boolean } }).userAgentData?.mobile ??
    /Android|iPhone|iPad|Mobile/.test(ua)
  if (/Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Edg|OPR|SamsungBrowser/.test(ua))
    return s.hintSafari
  if (mobile || /Firefox/.test(ua)) return s.hintMenu
  return s.hintDesktop
}

// What is never translated, and what each translated block may contain.
const SKIP =
  ":not(html)[translate=no], .notranslate, code, pre, kbd, samp, script, style, svg, math, .katex, textarea, input, select, a.tag-link"
const LETTER = /\p{L}/u

const isInline = (el: Element) => {
  const display = getComputedStyle(el).display
  return display.startsWith("inline") || display === "contents"
}

// The blocks to translate: for each piece of text, its nearest non-inline
// ancestor (a paragraph, list item, heading, table cell, label…).
function collectBlocks(): Element[] {
  const blocks = new Set<Element>()
  for (const root of document.querySelectorAll(".center, .toc")) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) =>
        node.nodeValue && LETTER.test(node.nodeValue) && !node.parentElement?.closest(SKIP)
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT,
    })
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      let el = node.parentElement!
      while (el !== root && isInline(el) && el.parentElement) el = el.parentElement
      blocks.add(el)
    }
  }
  return [...blocks]
}

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// A block as simple markup: its inline elements become numbered tags (<a i="0">,
// <b i="1">) so the translation can keep links and emphasis in place; elements
// that must not change (chips, code, nested blocks) become empty placeholders.
function serialize(node: Element, els: Element[], kept: Set<Element>): string {
  let out = ""
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) out += escapeHtml(child.nodeValue ?? "")
    else if (child instanceof Element) {
      const i = els.push(child) - 1
      // numbers stay as text so the translator keeps them in their place
      if (
        child.matches(SKIP) ||
        !isInline(child) ||
        !/[\p{L}\p{N}]/u.test(child.textContent ?? "")
      ) {
        kept.add(child)
        out += `<span i="${i}"></span>`
      } else {
        const tag = child.tagName === "A" ? "a" : "b"
        out += `<${tag} i="${i}">${serialize(child, els, kept)}</${tag}>`
      }
    }
  }
  return out
}

// Puts a translation into the page. Only its text is used: every element in
// the result is the page's own original element, found by its number, so links,
// listeners and attributes stay exactly as they were. Returns false (and
// changes nothing) when the translation lost, repeated or moved an element.
function graft(block: Element, translated: string, els: Element[], kept: Set<Element>): boolean {
  const template = document.createElement("template")
  template.innerHTML = translated
  const tagged = [...template.content.querySelectorAll("[i]")]
  const seen = new Set<number>()
  for (const t of tagged) {
    const i = Number(t.getAttribute("i"))
    if (!Number.isInteger(i) || i < 0 || i >= els.length || seen.has(i)) return false
    seen.add(i)
    const parent = t.parentElement?.closest("[i]")
    const expected = parent ? els[Number(parent.getAttribute("i"))] : block
    if (els[i].parentElement !== expected) return false
    if (kept.has(els[i]) && t.textContent?.trim()) return false
  }
  if (seen.size !== els.length) return false

  const nodesOf = (from: ParentNode): Node[] => {
    const nodes: Node[] = []
    for (const n of from.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) nodes.push(document.createTextNode(n.nodeValue ?? ""))
      else if (n instanceof Element && n.hasAttribute("i")) {
        const el = els[Number(n.getAttribute("i"))]
        if (!kept.has(el)) el.replaceChildren(...nodesOf(n))
        nodes.push(el)
      } else if (n instanceof Element) nodes.push(...nodesOf(n)) // a tag the translator made up
    }
    return nodes
  }
  block.replaceChildren(...nodesOf(template.content))
  return true
}

// Fallback: translate the block's text pieces one by one.
async function translateTextNodes(block: Element, translator: TranslatorInstance) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
  const nodes: Text[] = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.nodeValue && LETTER.test(n.nodeValue) && !n.parentElement?.closest(SKIP))
      nodes.push(n as Text)
  }
  for (const node of nodes) {
    const text = node.nodeValue ?? ""
    const [, before, core, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/) ?? ["", "", text, ""]
    try {
      node.nodeValue = before + (await translator.translate(core)) + after
    } catch {
      // leave this piece in English
    }
  }
}

// A block whose only elements are numbers ("<b>427</b> tools across <b>16</b>
// areas"): tags around numbers make the translator move them, so translate the
// plain text and wrap the numbers again in their own elements.
async function translateAroundNumbers(block: Element, translator: TranslatorInstance) {
  const numbers = [...block.children]
  const isNumber = (el: Element) =>
    el.children.length === 0 && isInline(el) && /^[\d\s.,%+]+$/.test(el.textContent ?? "")
  if (numbers.length === 0 || !numbers.every(isNumber)) return false
  let translated: string
  try {
    translated = await translator.translate(block.textContent ?? "")
  } catch {
    return false
  }
  const nodes: Node[] = []
  let rest = translated
  for (const el of numbers) {
    const at = rest.indexOf((el.textContent ?? "").trim())
    if (at < 0) return false
    nodes.push(document.createTextNode(rest.slice(0, at)), el)
    rest = rest.slice(at + (el.textContent ?? "").trim().length)
  }
  nodes.push(document.createTextNode(rest))
  block.replaceChildren(...nodes)
  return true
}

async function translateBlock(block: Element, translator: TranslatorInstance) {
  if (!block.isConnected) return
  if (await translateAroundNumbers(block, translator)) return
  const els: Element[] = []
  const kept = new Set<Element>()
  const markup = serialize(block, els, kept)
  if (els.length === 0) {
    await translateTextNodes(block, translator)
    return
  }
  let translated: string
  try {
    translated = await translator.translate(markup)
  } catch {
    return
  }
  if (!graft(block, translated, els, kept)) await translateTextNodes(block, translator)
}

// One translator per page load: it keeps working across page changes.
let translator: TranslatorInstance | null = null
let run = 0

// The browser's own "Translate this page?" offer: translate-bar.before.client.ts
// turns it off in the page's head while the bar can translate on the device;
// this turns it back on when the reader closes the bar or the browser turns
// out not to translate on the device (the bar then points to that offer).
function browserOffer(on: boolean) {
  const meta = document.head.querySelector('meta[name="google"][content="notranslate"]')
  if (on) meta?.remove()
  else if (!meta) {
    const tag = document.createElement("meta")
    tag.name = "google"
    tag.content = "notranslate"
    document.head.append(tag)
  }
}

document.addEventListener("nav", () => {
  const bar = document.querySelector<HTMLElement>(".translate-bar")
  const lang = readerLanguage()
  // (not in a copy a reader opened through Google's web translator: already translated)
  if (!bar || !lang || location.hostname.endsWith(".translate.goog")) return
  const s = stringsFor(lang.target)
  // keep the browser's offer off after a page change replaced the head
  browserOffer(api() === undefined || localStorage.getItem(CLOSED) !== null)
  const current = ++run

  const make = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text: string) => {
    const el = document.createElement(tag)
    el.className = cls
    el.textContent = text
    return el
  }
  const status = (text: string) => {
    bar.replaceChildren(make("span", "translate-bar-status", text))
    bar.setAttribute("aria-busy", "true")
    bar.hidden = false
  }

  const showDone = () => {
    const original = make("button", "translate-bar-go", s.original)
    original.type = "button"
    original.addEventListener("click", () => {
      localStorage.removeItem(AUTO)
      location.reload()
    })
    bar.replaceChildren(make("span", "translate-bar-status", s.done), original)
    bar.removeAttribute("aria-busy")
    bar.hidden = false
  }

  const translatePage = async (byClick: boolean) => {
    status(s.progress)
    try {
      translator ??= await api()!.create({
        sourceLanguage: "en",
        targetLanguage: lang.target,
        monitor(m) {
          m.addEventListener("downloadprogress", (e) =>
            status(`${s.download} ${Math.round((e as ProgressEvent).loaded * 100)} %`),
          )
        },
      })
    } catch {
      if (byClick) {
        browserOffer(true)
        showHint()
      } else {
        // e.g. the model must be downloaded again, which needs a click
        localStorage.removeItem(AUTO)
        offer(true)
      }
      return
    }
    localStorage.setItem(AUTO, lang.target)
    const blocks = collectBlocks()
    const percent = new Intl.NumberFormat(lang.target, { style: "percent" })
    for (const [n, block] of blocks.entries()) {
      if (current !== run) return // the reader moved on to another page
      await translateBlock(block, translator)
      if (n % 5 === 0) status(`${s.progress} ${percent.format(n / blocks.length)}`)
    }
    if (current !== run) return
    try {
      document.title = await translator.translate(document.title)
    } catch {
      // keep the English title
    }
    document.documentElement.lang = lang.target
    showDone()
  }

  // no translation on the device: say where the browser's own translator is
  const showHint = () => {
    const close = make("button", "translate-bar-close", "×")
    close.type = "button"
    close.setAttribute("aria-label", s.close)
    close.addEventListener("click", () => {
      localStorage.setItem(CLOSED, "1")
      bar.hidden = true
    })
    bar.replaceChildren(
      make("span", "translate-bar-notice", s.notice),
      make("span", "translate-bar-status", browserHint(s)),
      close,
    )
    bar.removeAttribute("aria-busy")
    bar.hidden = false
  }

  const offer = (onDevice: boolean) => {
    if (localStorage.getItem(CLOSED)) return
    const go = make("button", "translate-bar-go", s.action)
    go.type = "button"
    go.addEventListener("click", () => (onDevice ? translatePage(true) : showHint()))
    const close = make("button", "translate-bar-close", "×")
    close.type = "button"
    close.setAttribute("aria-label", s.close)
    close.addEventListener("click", () => {
      localStorage.setItem(CLOSED, "1")
      bar.hidden = true
      browserOffer(true)
    })
    bar.replaceChildren(
      make("span", "translate-bar-notice", s.notice),
      go,
      make("span", "translate-bar-note", onDevice ? s.device : s.browser),
      close,
    )
    bar.removeAttribute("aria-busy")
    bar.hidden = false
  }

  const start = async () => {
    let onDevice = false
    try {
      const availability = await api()?.availability({
        sourceLanguage: "en",
        targetLanguage: lang.target,
      })
      onDevice = availability !== undefined && availability !== "unavailable"
    } catch {
      // no on-device translation
    }
    if (current !== run) return
    if (!onDevice) browserOffer(true)
    if (onDevice && localStorage.getItem(AUTO) === lang.target) translatePage(false)
    else offer(onDevice)
  }
  // let the page's other scripts (skill map, stats) finish building it first
  const timer = setTimeout(start, 50)
  window.addCleanup(() => clearTimeout(timer))
})
