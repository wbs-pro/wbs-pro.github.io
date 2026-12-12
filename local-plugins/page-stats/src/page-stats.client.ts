// Time when the reader clicked a link inside the site; 0 on the first load.
let navigationStart = 0

function formatTime(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.max(1, Math.round(ms))}ms`
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / 1024 / 1024).toFixed(1)}MB`
}

function loadTime(): number {
  if (navigationStart > 0) return performance.now() - navigationStart
  const [entry] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[]
  return entry && entry.domContentLoadedEventEnd > 0
    ? entry.domContentLoadedEventEnd - entry.startTime
    : performance.now()
}

document.addEventListener("prenav", () => {
  navigationStart = performance.now()
})

document.addEventListener("nav", () => {
  const line = document.querySelector("footer > p")
  if (!line) return
  let stats = line.querySelector(".page-stats")
  if (!stats) {
    // Wrap the footer's own text so the line has two parts: text left, stats right.
    const text = document.createElement("span")
    text.append(...line.childNodes)
    stats = document.createElement("span")
    stats.className = "page-stats"
    line.append(text, stats)
  }
  const time = loadTime()
  // Size of the page as rendered (HTML only, not images).
  const size = new Blob([document.documentElement.outerHTML]).size
  stats.textContent = `${formatBytes(size)} · ${formatTime(time)}`
})
