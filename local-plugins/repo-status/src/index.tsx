// Adds a status to each row of a `> [!projects]` callout: the GitHub
// project's latest release and whether it is still maintained. In a note:
//
//   > [!projects] Projects
//   > - ![[logo.webp|Logo|40]] [Name](https://project.example)
//   >   - What it is.
//   >   - [GitHub](https://github.com/owner/name)
//
// The project is the row's first link to a GitHub repository (the title's own
// link counts). The date that matters is the latest release or the latest
// commit on the main branch, whichever is newer:
//   green   updated in the last `quietAfterMonths`
//   orange  nothing since then
//   red     archived, listed in `deprecated`, gone from GitHub, or nothing for
//           `inactiveAfterMonths`
//
// GitHub is asked while the site is built, never by the reader's browser, so
// the line is as fresh as the last build (every Monday at the latest). Answers
// are kept for 12 hours in node_modules/.cache, because without a GITHUB_TOKEN
// GitHub allows only 60 requests an hour (3 per project). If GitHub can't be
// reached, the last known answer is used, or the row has no status.
// The look (colours, small logos) is in custom.scss, after the cards' styles.
import fs from "node:fs/promises"
import path from "node:path"
import type { Element, ElementContent, Root } from "hast"
import { visit } from "unist-util-visit"

type Options = {
  quietAfterMonths: number
  inactiveAfterMonths: number
  // "owner/name" of projects whose authors gave them up without archiving them
  deprecated: string[]
}
type Repo = {
  checked: number
  gone?: boolean
  archived?: boolean
  release?: { version: string; date: string }
  commit?: string
}

const CACHE = path.join("node_modules", ".cache", "repo-status.json")
const CACHE_HOURS = 12
const REPO_LINK = /^https?:\/\/(?:www\.)?github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?(?:[?#].*)?$/i

// null: GitHub has no such thing (404)
async function ask(address: string): Promise<any> {
  const token = process.env.GITHUB_TOKEN
  const response = await fetch(`https://api.github.com/repos/${address}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    signal: AbortSignal.timeout(15_000),
  })
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  return response.json()
}

async function fetchRepo(name: string): Promise<Repo> {
  const checked = Date.now()
  const [repo, release, commits] = await Promise.all([
    ask(name),
    ask(`${name}/releases/latest`),
    ask(`${name}/commits?per_page=1`),
  ])
  if (!repo) return { checked, gone: true }
  return {
    checked,
    archived: repo.archived,
    commit: commits?.[0]?.commit.committer.date,
    ...(release && {
      release: {
        // "v1.2.0", "some-package-1.2.0" -> "1.2.0"
        version: /\d+(?:\.\d+)+\S*$/.exec(release.tag_name)?.[0] ?? release.tag_name,
        date: release.published_at,
      },
    }),
  }
}

let cache: Promise<Record<string, Repo>> | undefined
const loadCache = () =>
  (cache ??= fs
    .readFile(CACHE, "utf8")
    .then(JSON.parse)
    .catch(() => ({})))

async function getRepo(name: string): Promise<Repo | undefined> {
  const known = await loadCache()
  const key = name.toLowerCase()
  if (known[key] && Date.now() - known[key].checked < CACHE_HOURS * 3600_000) return known[key]
  try {
    known[key] = await fetchRepo(name)
  } catch (error) {
    const fallback = known[key] ? "using the last known status" : "its row has no status"
    console.warn(`repo-status: ${name}: ${(error as Error).message}; ${fallback}`)
  }
  return known[key]
}

async function saveCache() {
  try {
    await fs.mkdir(path.dirname(CACHE), { recursive: true })
    await fs.writeFile(CACHE, JSON.stringify(await loadCache(), null, 2))
  } catch {
    // only a cache: the next build asks again
  }
}

function monthsAgo(months: number): number {
  const date = new Date()
  date.setMonth(date.getMonth() - months)
  return date.getTime()
}

const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Date(date).toLocaleDateString("en-GB", { timeZone: "UTC", ...options })

type State = "maintained" | "quiet" | "inactive"

export function judge(name: string, repo: Repo, options: Options): { state: State; label: string } {
  if (repo.gone) return { state: "inactive", label: "No longer on GitHub" }
  if (repo.archived) return { state: "inactive", label: "Archived" }
  if (options.deprecated.some((other) => other.toLowerCase() === name.toLowerCase()))
    return { state: "inactive", label: "Deprecated" }
  const dates = [repo.release?.date, repo.commit].filter((date) => date !== undefined)
  const latest = dates.sort((a, b) => Date.parse(b) - Date.parse(a))[0]
  if (!latest) return { state: "quiet", label: "No updates yet" }
  const since = format(latest, { month: "short", year: "numeric" })
  if (Date.parse(latest) < monthsAgo(options.inactiveAfterMonths))
    return { state: "inactive", label: `Inactive since ${since}` }
  if (Date.parse(latest) < monthsAgo(options.quietAfterMonths))
    return { state: "quiet", label: `Quiet since ${since}` }
  return { state: "maintained", label: "Maintained" }
}

const el = (
  tagName: string,
  properties: Element["properties"],
  ...children: (ElementContent | string)[]
): Element => ({
  type: "element",
  tagName,
  properties,
  children: children.map((child) =>
    typeof child === "string" ? { type: "text", value: child } : child,
  ),
})

const day = (date: string) =>
  el(
    "time",
    { dateTime: date.slice(0, 10) },
    format(date, { day: "numeric", month: "short", year: "numeric" }),
  )

function statusLine(name: string, repo: Repo, options: Options): Element {
  const { state, label } = judge(name, repo, options)
  const details: (ElementContent | string)[] = []
  if (repo.release) details.push(`Release ${repo.release.version} · `, day(repo.release.date))
  else if (!repo.gone) details.push("No releases")
  // the commit, where the release alone doesn't explain the colour
  const oldRelease =
    !repo.release || Date.parse(repo.release.date) < monthsAgo(options.quietAfterMonths)
  if (repo.commit && oldRelease) details.push(" · last commit ", day(repo.commit))
  return el(
    "p",
    { className: ["repo-status"], dataState: state },
    el("span", { className: ["repo-state"] }, label),
    ...(details.length ? [" ", el("span", { className: ["repo-details"] }, ...details)] : []),
  )
}

function projectRows(tree: Root): { row: Element; name: string }[] {
  const rows: { row: Element; name: string }[] = []
  visit(tree, "element", (callout: Element) => {
    if ((callout.properties["data-callout"] ?? callout.properties.dataCallout) !== "projects")
      return
    visit(callout, "element", (item: Element) => {
      if (item.tagName !== "li") return
      let name: string | undefined
      visit(item, "element", (link: Element) => {
        if (link.tagName === "a") name ??= REPO_LINK.exec(String(link.properties.href))?.[1]
      })
      if (name) rows.push({ row: item, name })
      return "skip" // the description's own list items aren't projects
    })
    return "skip"
  })
  return rows
}

const RepoStatus = (userOptions?: Partial<Options>) => {
  const options: Options = {
    quietAfterMonths: 6,
    inactiveAfterMonths: 12,
    deprecated: [],
    ...userOptions,
  }
  return {
    name: "RepoStatus",
    htmlPlugins: () => [
      () => async (tree: Root) => {
        const rows = projectRows(tree)
        if (rows.length === 0) return
        await Promise.all(
          rows.map(async ({ row, name }) => {
            const repo = await getRepo(name)
            if (repo) row.children.push(statusLine(name, repo, options))
          }),
        )
        await saveCache()
      },
    ],
  }
}

export default RepoStatus
