import { followHoverOnScroll } from "./hover-scroll"

// After every page change:
// - Links to other websites open in a new tab, so the visitor keeps this site
//   open: every link on the page, including those the notes don't produce
//   (footer, profile card, buttons). Links in the notes already get it at
//   build time (configuration.links.openLinksInNewTab). A link that sets its
//   own target keeps it.
// - The "#" next to a heading (custom.scss draws it) says what it is: a link
//   to that section, to copy and share.
document.addEventListener("nav", () => {
  for (const a of document.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    if (a.target || !/^https?:$/.test(a.protocol) || a.origin === location.origin) continue
    a.target = "_blank"
    a.relList.add("noopener")
  }
  for (const a of document.querySelectorAll<HTMLAnchorElement>('article a[role="anchor"]')) {
    a.title = "Link to this section"
  }
})

followHoverOnScroll()
