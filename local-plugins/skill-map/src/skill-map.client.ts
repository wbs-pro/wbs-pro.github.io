// core: a core skill (**bold**); "": hands-on (plain); aware: know what it is, not used (*italic*)
type Level = "core" | "aware" | ""
type Row = { label: Node[]; chips: { nodes: Node[]; level: Level }[] }

// Split a list item's content into "label: chip, chip, …". Text is split at
// the first colon and at commas outside brackets; links and other elements
// stay whole inside their chip.
function parseItem(li: HTMLLIElement): Row {
  const row: Row = { label: [], chips: [] }
  let current: Node[] = []
  let depth = 0
  // a label only if the line has a colon outside brackets (it may hold
  // commas itself: "Linux, Debian-based: …")
  let labelDone = !hasLabelColon(li.textContent ?? "")

  const closeChip = () => {
    const nodes = trim(current)
    current = []
    if (nodes.length === 0) return
    // a chip that is only **bold** or only *italic* sets its level
    let level: Level = ""
    if (nodes.length === 1 && nodes[0] instanceof HTMLElement) {
      const tag = nodes[0].tagName
      if (tag === "STRONG" || tag === "B") level = "core"
      if (tag === "EM" || tag === "I") level = "aware"
      if (level) return row.chips.push({ nodes: Array.from(nodes[0].childNodes), level })
    }
    row.chips.push({ nodes, level })
  }

  for (const node of Array.from(li.childNodes)) {
    if (node.nodeType !== Node.TEXT_NODE) {
      current.push(node)
      continue
    }
    let buffer = ""
    for (const ch of node.textContent ?? "") {
      if (ch === "(" || ch === "[") depth++
      if ((ch === ")" || ch === "]") && depth > 0) depth--
      if (depth === 0 && ch === ":" && !labelDone) {
        current.push(document.createTextNode(buffer))
        row.label = trim(current)
        current = []
        buffer = ""
        labelDone = true
        continue
      }
      if (depth === 0 && ch === "," && labelDone) {
        current.push(document.createTextNode(buffer))
        buffer = ""
        closeChip()
        continue
      }
      buffer += ch
    }
    if (buffer) current.push(document.createTextNode(buffer))
  }
  closeChip()
  return row
}

function hasLabelColon(text: string): boolean {
  let depth = 0
  for (const ch of text) {
    if (ch === "(" || ch === "[") depth++
    if ((ch === ")" || ch === "]") && depth > 0) depth--
    if (ch === ":" && depth === 0) return true
  }
  return false
}

// Drop empty text at both ends and trim the text that's left there.
function trim(nodes: Node[]): Node[] {
  const out = nodes.filter((n) => n.nodeType !== Node.TEXT_NODE || n.textContent !== "")
  while (out.length && out[0].nodeType === Node.TEXT_NODE && !out[0].textContent!.trim())
    out.shift()
  while (
    out.length &&
    out[out.length - 1].nodeType === Node.TEXT_NODE &&
    !out[out.length - 1].textContent!.trim()
  )
    out.pop()
  if (out[0]?.nodeType === Node.TEXT_NODE) out[0].textContent = out[0].textContent!.trimStart()
  const last = out[out.length - 1]
  if (last?.nodeType === Node.TEXT_NODE) last.textContent = last.textContent!.trimEnd()
  return out
}

type Built = { count: number; aware: number; core: HTMLLIElement[] }

function buildSkillRows(callout: HTMLElement): Built {
  const list = callout.querySelector<HTMLUListElement>(".callout-content > ul")
  const built: Built = { count: 0, aware: 0, core: [] }
  if (!list) return built
  const rows = Array.from(list.querySelectorAll<HTMLLIElement>(":scope > li")).map(parseItem)

  const dl = document.createElement("dl")
  dl.className = "skill-rows"
  for (const row of rows) {
    const dt = document.createElement("dt")
    dt.className = "skill-label"
    dt.append(...row.label)
    const dd = document.createElement("dd")
    const ul = document.createElement("ul")
    ul.className = "skill-chips"
    // tool names stay as they are in any translation (browser, Google, translate-bar)
    ul.translate = false
    for (const chip of row.chips) {
      const li = document.createElement("li")
      li.className = "skill-chip" + (chip.level ? ` is-${chip.level}` : "")
      li.append(...chip.nodes)
      ul.append(li)
      built.count++
      if (chip.level === "aware") built.aware++
      if (chip.level === "core") built.core.push(li)
    }
    dd.append(ul)
    if (row.label.length === 0) dl.classList.add("has-unlabelled")
    dl.append(dt, dd)
  }
  list.replaceWith(dl)
  callout.dataset.skillCount = String(built.count)
  return built
}

document.addEventListener("nav", () => {
  const article = document.querySelector("article")
  if (!article) return
  const callouts = Array.from(
    article.querySelectorAll<HTMLElement>('.callout[data-callout="skills"]'),
  ).filter((c) => !c.dataset.skillCount)
  if (callouts.length === 0) return

  // Each callout counts towards the area heading (h2) above it.
  const headings = Array.from(article.querySelectorAll<HTMLHeadingElement>("h2[id]"))
  const areas = new Map<HTMLHeadingElement, number>()
  const core: HTMLLIElement[] = []
  let total = 0
  let aware = 0
  for (const callout of callouts) {
    const built = buildSkillRows(callout)
    core.push(...built.core)
    total += built.count
    aware += built.aware
    const heading = headings
      .filter((h) => h.compareDocumentPosition(callout) & Node.DOCUMENT_POSITION_FOLLOWING)
      .pop()
    if (heading) areas.set(heading, (areas.get(heading) ?? 0) + built.count)
  }

  for (const [heading, count] of areas) {
    const badge = document.createElement("span")
    badge.className = "skill-count"
    badge.textContent = String(count)
    badge.title = `${count} entries`
    // before the heading's hidden "#" link, so it sits right after the title
    const link = heading.querySelector("a[role='anchor']")
    if (link) link.before(badge)
    else heading.append(badge)
  }

  if (areas.size < 2) return
  const most = Math.max(...areas.values())
  const nav = document.createElement("nav")
  nav.className = "skill-overview"
  nav.setAttribute("aria-label", "Areas on this page")
  const summary = document.createElement("p")
  summary.className = "skill-total"
  summary.innerHTML =
    `<strong>${total - aware}</strong> used hands-on, <strong>${aware}</strong> known of, ` +
    `across <strong>${areas.size}</strong> areas`
  const list = document.createElement("ul")
  list.className = "skill-areas"
  for (const [heading, count] of areas) {
    const li = document.createElement("li")
    const a = document.createElement("a")
    a.href = `#${heading.id}`
    a.dataset.noPopover = "true"
    a.style.setProperty("--share", String(count / most))
    const name = document.createElement("span")
    name.className = "skill-area-name"
    name.textContent = heading.dataset.heading ?? heading.textContent ?? ""
    const num = document.createElement("span")
    num.className = "skill-area-count"
    num.textContent = String(count)
    const bar = document.createElement("span")
    bar.className = "skill-area-bar"
    bar.setAttribute("aria-hidden", "true")
    a.append(name, num, bar)
    li.append(a)
    list.append(li)
  }
  nav.append(summary)

  // the **bold** chips, gathered once (same name twice shows once)
  if (core.length) {
    const box = document.createElement("div")
    box.className = "skill-core"
    const title = document.createElement("p")
    title.className = "skill-label"
    title.textContent = "Core skills"
    const chips = document.createElement("ul")
    chips.className = "skill-chips"
    chips.translate = false
    const seen = new Set<string>()
    for (const chip of core) {
      const name = chip.textContent?.trim() ?? ""
      if (seen.has(name)) continue
      seen.add(name)
      const copy = chip.cloneNode(true) as HTMLLIElement
      copy.querySelectorAll("a").forEach((a) => (a.dataset.noPopover = "true"))
      chips.append(copy)
    }
    box.append(title, chips)
    nav.append(box)
  }

  nav.append(list)
  const legend = document.createElement("p")
  legend.className = "skill-legend"
  legend.innerHTML =
    (core.length ? '<span class="skill-chip is-core">Core skill</span>' : "") +
    '<span class="skill-chip">Used hands-on</span>' +
    (aware ? '<span class="skill-chip is-aware">Know what it is, not used yet</span>' : "")
  nav.append(legend)

  const first = areas.keys().next().value as HTMLHeadingElement
  const anchor = first.parentElement?.classList.contains("el-h2") ? first.parentElement : first
  anchor.before(nav)
})
