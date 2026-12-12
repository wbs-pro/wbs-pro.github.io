import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"

// An italic "Last updated: <date>" line under the page's date and reading
// time, as on the v4 site. Shown only when the note's frontmatter sets a
// modified date, so git or file dates don't put it on every page.
export const LastUpdated = (() => {
  const LastUpdated: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const frontmatter = (fileData.frontmatter ?? {}) as Record<string, unknown>
    const modified = (fileData.dates as { modified?: Date } | undefined)?.modified
    // Quartz copies lastmod / updated / last-modified into `modified`, and
    // falls back to the created date when the note sets none of them.
    const set = frontmatter.modified
    if (!modified || !set || String(set) === String(frontmatter.created)) return null
    const date = new Date(modified).toLocaleDateString(cfg.locale ?? "en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit",
    })
    return <p class="last-modified">Last updated: {date}</p>
  }

  LastUpdated.css = `
.last-modified {
  color: var(--gray);
  font-size: 0.85em;
  font-style: italic;
  line-height: 1.2;
  margin: 0 0 0.1rem;
}`
  return LastUpdated
}) satisfies QuartzComponentConstructor
