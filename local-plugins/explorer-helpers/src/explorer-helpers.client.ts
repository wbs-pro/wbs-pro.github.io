// Two behaviours from the v4 site, added to Quartz's explorer plugin.
//
// 1. A folder opened by clicking its name stays open on the next pages.
//    Quartz opens the folder of the page you're on, but only while you're
//    there, and saves only clicks on the arrow. Clicking a folder's name now
//    also saves the folder as open.
// 2. On small screens (the menu button in the top bar), Esc or a click
//    outside the menu closes it.

// Quartz's explorer keeps folder states here: [{ path, collapsed }].
const STATE_KEY = "fileTree"

type FolderState = { path: string; collapsed: boolean }

function saveOpen(path: string) {
  let states: FolderState[] = []
  try {
    const saved = JSON.parse(localStorage.getItem(STATE_KEY) ?? "[]")
    if (Array.isArray(saved)) states = saved
  } catch {
    // unreadable state: start a new one
  }
  const entry = states.find((state) => state.path === path)
  if (entry) entry.collapsed = false
  else states.push({ path, collapsed: false })
  localStorage.setItem(STATE_KEY, JSON.stringify(states))
}

// Capture phase: runs before the click navigates and the explorer re-renders.
document.addEventListener(
  "click",
  (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return
    const link = (event.target as Element | null)?.closest?.(".explorer a.folder-button")
    const container = link?.closest<HTMLElement>(".folder-container")
    const explorer = link?.closest<HTMLElement>(".explorer")
    const path = container?.dataset.folderpath
    if (!path || explorer?.dataset.savestate === "false") return
    saveOpen(path)
  },
  true,
)

// The menu button is only shown in the small-screen top bar.
function openMenuButton(): HTMLElement | null {
  const button = document.querySelector<HTMLElement>(".explorer:not(.collapsed) .mobile-explorer")
  return button && button.getClientRects().length > 0 ? button : null
}

document.addEventListener("click", (event) => {
  const button = openMenuButton()
  if (button && !(event.target as Element | null)?.closest?.(".explorer")) button.click()
})

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return
  openMenuButton()?.click()
})
