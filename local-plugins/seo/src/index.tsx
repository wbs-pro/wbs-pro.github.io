// Helps search engines and AI tools find and understand the site.
//
// Files it writes:
// - /robots.txt: every crawler is welcome, search engines and AI tools alike,
//   and where the sitemap is (Quartz writes /sitemap.xml).
// - /llms.txt (https://llmstxt.org): a short, plain list of the site's pages
//   with their descriptions, for AI tools; /llms-full.txt: the same pages
//   with their whole text.
//
// In every page's <head>:
// - a link to the RSS feed, the author, and search engine verification codes;
// - "noindex" on unlisted pages and the 404 page, "noindex, follow" on tag
//   pages (lists without a description: search engines follow their links
//   but don't list them); elsewhere, permission to show large image previews;
// - schema.org data (JSON-LD): the WebSite on the home page (the profile
//   plugin adds the ProfilePage there), a BlogPosting for each blog post, a
//   WebPage for the other pages, and the page's breadcrumb trail.
//   https://developers.google.com/search/docs/appearance/structured-data/article
import fs from "node:fs/promises"
import path from "node:path"

interface FileLink {
  title: string
  // a path from the site's root ("/resume.pdf") or a full address
  href: string
  description?: string
}

interface Options {
  // the person the site belongs to (the profile plugin's Person)
  author: string
  // a paragraph for llms.txt, under the site's description
  summary: string
  // other files listed in llms.txt, such as the resume PDFs
  files: FileLink[]
  // codes from Google Search Console and Bing Webmaster Tools
  verification: { google?: string; bing?: string }
}

type Cfg = { configuration: { baseUrl?: string; pageTitle?: string; locale?: string } }
type Ctx = {
  argv: { output: string }
  cfg: Cfg
  contentIndex?: Map<string, Entry>
}
type Entry = { slug: string; title: string; description?: string; content?: string; date?: Date }
type Content = [unknown, { data: PageData }][]
type PageData = {
  slug?: string
  unlisted?: boolean
  description?: string
  frontmatter?: { title?: string; tags?: string[]; [key: string]: unknown }
  dates?: { created?: Date; modified?: Date }
  fallbackDates?: string[]
}

// "❤️ What I Support" -> "What I Support"
const plainTitle = (title = "") =>
  title.replace(/^[\p{Extended_Pictographic}\u{FE0F}\u{200D}\s]+/u, "").trim()

// a blog post: under blog/, not the folder page, and showing its date (the
// Knowledge Base, "show-date: false", is a page)
const isPost = (slug: string, frontmatter?: Record<string, unknown>) =>
  slug.startsWith("blog/") && !slug.endsWith("index") && frontmatter?.["show-date"] !== false
// the content index keeps page text HTML-escaped
const unescape = (text = "") =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&")

const isListed = (slug: string) => !slug.startsWith("tags/") && slug !== "404"

const Seo = (userOpts?: Partial<Options>) => {
  const opts: Options = { author: "", summary: "", files: [], verification: {}, ...userOpts }

  const site = (cfg: Cfg) => `https://${cfg.configuration.baseUrl ?? ""}`
  // "index" -> https://site/, "blog/index" -> https://site/blog/
  const pageUrl = (cfg: Cfg, slug: string) =>
    `${site(cfg)}/${encodeURI(slug.replace(/(^|\/)index$/, "$1"))}`
  const absolute = (cfg: Cfg, href: string) => (href.startsWith("/") ? site(cfg) + href : href)

  const realDate = (data: PageData, type: "created" | "modified") => {
    const date = data.dates?.[type]
    if (!(date instanceof Date) || isNaN(date.getTime())) return undefined
    return data.fallbackDates?.includes(type) ? undefined : date.toISOString()
  }

  const structuredData = (cfg: Cfg, data: PageData) => {
    const slug = data.slug ?? "index"
    const base = site(cfg)
    const url = pageUrl(cfg, slug)
    const person = {
      "@type": "Person",
      "@id": `${base}/#person`,
      name: opts.author,
      url: `${base}/`,
    }
    const website = {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: cfg.configuration.pageTitle,
      inLanguage: cfg.configuration.locale,
      ...(opts.author && { author: person, publisher: person }),
    }
    if (slug === "index") return { "@context": "https://schema.org", ...website }

    const name = plainTitle(data.frontmatter?.title) || slug
    const parts = slug.replace(/\/index$/, "").split("/")
    const crumbs = [
      { name: "Home", item: `${base}/` },
      ...parts.slice(0, -1).map((part, i) => ({
        name: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " "),
        item: pageUrl(cfg, parts.slice(0, i + 1).join("/") + "/index"),
      })),
      { name, item: url },
    ]
    const created = realDate(data, "created")
    const modified = realDate(data, "modified")
    const post = isPost(slug, data.frontmatter)
    const page = {
      "@type": post ? "BlogPosting" : "WebPage",
      "@id": url,
      url,
      [post ? "headline" : "name"]: name,
      ...(data.description && { description: data.description }),
      inLanguage: cfg.configuration.locale,
      isPartOf: { "@id": `${base}/#website` },
      ...(opts.author && { author: person }),
      ...(created && { datePublished: created }),
      ...(modified && { dateModified: modified }),
      ...(post && { image: `${base}/${encodeURI(slug)}-og-image.webp` }),
      ...(data.frontmatter?.tags?.length && { keywords: data.frontmatter.tags.join(", ") }),
    }
    const breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c })),
    }
    return { "@context": "https://schema.org", "@graph": [website, page, breadcrumb] }
  }

  const llmsTxt = (ctx: Ctx, entries: Entry[], posts: Set<string>, full: boolean) => {
    const cfg = ctx.cfg
    const home = entries.find((e) => e.slug === "index")
    const line = (e: Entry) =>
      `- [${plainTitle(e.title) || e.slug}](${pageUrl(cfg, e.slug)})` +
      (e.description ? `: ${unescape(e.description)}` : "")
    // the home page first, then by title; posts newest first
    const pages = entries
      .filter((e) => isListed(e.slug) && !posts.has(e.slug))
      .sort((a, b) =>
        a.slug === "index"
          ? -1
          : b.slug === "index"
            ? 1
            : plainTitle(a.title).localeCompare(plainTitle(b.title)),
      )
    const blog = entries
      .filter((e) => posts.has(e.slug))
      .sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0))
    const head = [
      `# ${cfg.configuration.pageTitle}${opts.author ? ` — ${opts.author}` : ""}`,
      "",
      ...(home?.description ? [`> ${home.description}`, ""] : []),
      ...(opts.summary ? [opts.summary, ""] : []),
    ]
    if (full) {
      const body = [...pages, ...blog].map((e) =>
        [
          `## ${plainTitle(e.title) || e.slug}`,
          "",
          pageUrl(cfg, e.slug),
          "",
          unescape(e.content),
        ].join("\n"),
      )
      return [...head, ...body].join("\n").trim() + "\n"
    }
    return (
      [
        ...head,
        "## Pages",
        "",
        ...pages.map(line),
        "",
        "## Blog",
        "",
        ...blog.map(line),
        ...(opts.files.length
          ? [
              "",
              "## Files",
              "",
              ...opts.files.map(
                (f) =>
                  `- [${f.title}](${absolute(cfg, f.href)})` +
                  (f.description ? `: ${f.description}` : ""),
              ),
            ]
          : []),
        "",
        "## Optional",
        "",
        `- [Full text of every page](${site(cfg)}/llms-full.txt)`,
        `- [RSS feed](${site(cfg)}/index.xml)`,
        `- [Sitemap](${site(cfg)}/sitemap.xml)`,
      ].join("\n") + "\n"
    )
  }

  return {
    name: "Seo",
    externalResources: (ctx: Ctx) => {
      const cfg = ctx.cfg
      const { google, bing } = opts.verification
      return {
        css: [],
        js: [],
        additionalHead: [
          <link
            rel="alternate"
            type="application/rss+xml"
            title={cfg.configuration.pageTitle}
            href={`${site(cfg)}/index.xml`}
          />,
          ...(opts.author ? [<meta name="author" content={opts.author} />] : []),
          ...(google ? [<meta name="google-site-verification" content={google} />] : []),
          ...(bing ? [<meta name="msvalidate.01" content={bing} />] : []),
          (data: PageData) => (
            <meta
              name="robots"
              content={
                data.unlisted || data.slug === "404"
                  ? "noindex"
                  : data.slug?.startsWith("tags/")
                    ? "noindex, follow"
                    : "max-image-preview:large"
              }
            />
          ),
          (data: PageData) =>
            data.unlisted || data.slug === "404" ? null : (
              <script
                type="application/ld+json"
                // "<" escaped so the text can never close the script element
                dangerouslySetInnerHTML={{
                  __html: JSON.stringify(structuredData(cfg, data)).replace(/</g, "\\u003c"),
                }}
              />
            ),
        ],
      }
    },
    async *emit(ctx: Ctx, content: Content) {
      const write = async (name: string, text: string) => {
        const file = path.join(ctx.argv.output, name)
        await fs.writeFile(file, text)
        return file
      }
      yield await write(
        "robots.txt",
        [
          "# Everything on this site is public: search engines and AI tools are welcome.",
          `# A summary for AI tools: ${site(ctx.cfg)}/llms.txt`,
          "User-agent: *",
          "Allow: /",
          "",
          `Sitemap: ${site(ctx.cfg)}/sitemap.xml`,
          "",
        ].join("\n"),
      )
      // the content index Quartz prepares before the emitters (unlisted pages left out)
      const entries = [...(ctx.contentIndex?.values() ?? [])]
      if (entries.length === 0) return
      const posts = new Set(
        content
          .map(([, file]) => file.data)
          .filter((data) => data.slug && isPost(data.slug, data.frontmatter))
          .map((data) => data.slug as string),
      )
      yield await write("llms.txt", llmsTxt(ctx, entries, posts, false))
      yield await write("llms-full.txt", llmsTxt(ctx, entries, posts, true))
    },
  }
}

export default Seo
