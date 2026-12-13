import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"

// An italic "Last updated: <date>" line under the page's date and reading
// time, as on the v4 site. Shown only when the note itself sets
// `last-modified`. Not `modified`: Quartz Syncer (with "Include all
// frontmatter" on) writes `modified` into every note it publishes, using the
// vault file's date when the note has none, which would date old posts to
// the day they were published.
export const LastUpdated = (() => {
  const LastUpdated: QuartzComponent = ({ fileData, cfg }: QuartzComponentProps) => {
    const frontmatter = (fileData.frontmatter ?? {}) as Record<string, unknown>
    const set = frontmatter["last-modified"]
    if (!set) return null
    const modified = new Date(set as string | number | Date)
    if (Number.isNaN(modified.getTime())) return null
    const date = modified.toLocaleDateString(cfg.locale ?? "en-US", {
      timeZone: "UTC", // a bare date ("2026-12-13") is midnight UTC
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
