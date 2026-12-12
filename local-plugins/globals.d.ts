// Types for things the editor can't see on its own.

declare module "*.css" {
  const css: string
  export default css
}

// An "inline:" import is replaced at build time by the bundled script's text.
declare module "inline:*" {
  const script: string
  export default script
}

// Helpers Quartz puts on window in the browser.
interface Window {
  addCleanup(fn: () => void): void
}

// Quartz's SPA router events.
interface DocumentEventMap {
  nav: CustomEvent
  prenav: CustomEvent
}
