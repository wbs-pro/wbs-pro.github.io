// seo/src/index.tsx
import fs from "node:fs/promises";
import path from "node:path";
import { jsx } from "preact/jsx-runtime";
var plainTitle = (title = "") => title.replace(/^[\p{Extended_Pictographic}\u{FE0F}\u{200D}\s]+/u, "").trim();
var isPost = (slug, frontmatter) => slug.startsWith("blog/") && !slug.endsWith("index") && frontmatter?.["show-date"] !== false;
var unescape = (text = "") => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&amp;/g, "&");
var isListed = (slug) => !slug.startsWith("tags/") && slug !== "404";
var Seo = (userOpts) => {
  const opts = { author: "", summary: "", files: [], verification: {}, ...userOpts };
  const site = (cfg) => `https://${cfg.configuration.baseUrl ?? ""}`;
  const pageUrl = (cfg, slug) => `${site(cfg)}/${encodeURI(slug.replace(/(^|\/)index$/, "$1"))}`;
  const absolute = (cfg, href) => href.startsWith("/") ? site(cfg) + href : href;
  const realDate = (data, type) => {
    const date = data.dates?.[type];
    if (!(date instanceof Date) || isNaN(date.getTime())) return void 0;
    return data.fallbackDates?.includes(type) ? void 0 : date.toISOString();
  };
  const structuredData = (cfg, data) => {
    const slug = data.slug ?? "index";
    const base = site(cfg);
    const url = pageUrl(cfg, slug);
    const person = {
      "@type": "Person",
      "@id": `${base}/#person`,
      name: opts.author,
      url: `${base}/`
    };
    const website = {
      "@type": "WebSite",
      "@id": `${base}/#website`,
      url: `${base}/`,
      name: cfg.configuration.pageTitle,
      inLanguage: cfg.configuration.locale,
      ...opts.author && { author: person, publisher: person }
    };
    if (slug === "index") return { "@context": "https://schema.org", ...website };
    const name = plainTitle(data.frontmatter?.title) || slug;
    const parts = slug.replace(/\/index$/, "").split("/");
    const crumbs = [
      { name: "Home", item: `${base}/` },
      ...parts.slice(0, -1).map((part, i) => ({
        name: part.charAt(0).toUpperCase() + part.slice(1).replace(/-/g, " "),
        item: pageUrl(cfg, parts.slice(0, i + 1).join("/") + "/index")
      })),
      { name, item: url }
    ];
    const created = realDate(data, "created");
    const modified = realDate(data, "modified");
    const post = isPost(slug, data.frontmatter);
    const page = {
      "@type": post ? "BlogPosting" : "WebPage",
      "@id": url,
      url,
      [post ? "headline" : "name"]: name,
      ...data.description && { description: data.description },
      inLanguage: cfg.configuration.locale,
      isPartOf: { "@id": `${base}/#website` },
      ...opts.author && { author: person },
      ...created && { datePublished: created },
      ...modified && { dateModified: modified },
      ...post && { image: `${base}/${encodeURI(slug)}-og-image.webp` },
      ...data.frontmatter?.tags?.length && { keywords: data.frontmatter.tags.join(", ") }
    };
    const breadcrumb = {
      "@type": "BreadcrumbList",
      itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, ...c }))
    };
    return { "@context": "https://schema.org", "@graph": [website, page, breadcrumb] };
  };
  const llmsTxt = (ctx, entries, posts, full) => {
    const cfg = ctx.cfg;
    const home = entries.find((e) => e.slug === "index");
    const line = (e) => `- [${plainTitle(e.title) || e.slug}](${pageUrl(cfg, e.slug)})` + (e.description ? `: ${unescape(e.description)}` : "");
    const pages = entries.filter((e) => isListed(e.slug) && !posts.has(e.slug)).sort(
      (a, b) => a.slug === "index" ? -1 : b.slug === "index" ? 1 : plainTitle(a.title).localeCompare(plainTitle(b.title))
    );
    const blog = entries.filter((e) => posts.has(e.slug)).sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
    const head = [
      `# ${cfg.configuration.pageTitle}${opts.author ? ` \u2014 ${opts.author}` : ""}`,
      "",
      ...home?.description ? [`> ${home.description}`, ""] : [],
      ...opts.summary ? [opts.summary, ""] : []
    ];
    if (full) {
      const body = [...pages, ...blog].map(
        (e) => [
          `## ${plainTitle(e.title) || e.slug}`,
          "",
          pageUrl(cfg, e.slug),
          "",
          unescape(e.content)
        ].join("\n")
      );
      return [...head, ...body].join("\n").trim() + "\n";
    }
    return [
      ...head,
      "## Pages",
      "",
      ...pages.map(line),
      "",
      "## Blog",
      "",
      ...blog.map(line),
      ...opts.files.length ? [
        "",
        "## Files",
        "",
        ...opts.files.map(
          (f) => `- [${f.title}](${absolute(cfg, f.href)})` + (f.description ? `: ${f.description}` : "")
        )
      ] : [],
      "",
      "## Optional",
      "",
      `- [Full text of every page](${site(cfg)}/llms-full.txt)`,
      `- [RSS feed](${site(cfg)}/index.xml)`,
      `- [Sitemap](${site(cfg)}/sitemap.xml)`
    ].join("\n") + "\n";
  };
  return {
    name: "Seo",
    externalResources: (ctx) => {
      const cfg = ctx.cfg;
      const { google, bing } = opts.verification;
      return {
        css: [],
        js: [],
        additionalHead: [
          /* @__PURE__ */ jsx(
            "link",
            {
              rel: "alternate",
              type: "application/rss+xml",
              title: cfg.configuration.pageTitle,
              href: `${site(cfg)}/index.xml`
            }
          ),
          ...opts.author ? [/* @__PURE__ */ jsx("meta", { name: "author", content: opts.author })] : [],
          ...google ? [/* @__PURE__ */ jsx("meta", { name: "google-site-verification", content: google })] : [],
          ...bing ? [/* @__PURE__ */ jsx("meta", { name: "msvalidate.01", content: bing })] : [],
          (data) => /* @__PURE__ */ jsx(
            "meta",
            {
              name: "robots",
              content: data.unlisted || data.slug === "404" ? "noindex" : data.slug?.startsWith("tags/") ? "noindex, follow" : "max-image-preview:large"
            }
          ),
          (data) => data.unlisted || data.slug === "404" ? null : /* @__PURE__ */ jsx(
            "script",
            {
              type: "application/ld+json",
              dangerouslySetInnerHTML: {
                __html: JSON.stringify(structuredData(cfg, data)).replace(/</g, "\\u003c")
              }
            }
          )
        ]
      };
    },
    async *emit(ctx, content) {
      const write = async (name, text) => {
        const file = path.join(ctx.argv.output, name);
        await fs.writeFile(file, text);
        return file;
      };
      yield await write(
        "robots.txt",
        [
          "# Everything on this site is public: search engines and AI tools are welcome.",
          `# A summary for AI tools: ${site(ctx.cfg)}/llms.txt`,
          "User-agent: *",
          "Allow: /",
          "",
          `Sitemap: ${site(ctx.cfg)}/sitemap.xml`,
          ""
        ].join("\n")
      );
      const entries = [...ctx.contentIndex?.values() ?? []];
      if (entries.length === 0) return;
      const posts = new Set(
        content.map(([, file]) => file.data).filter((data) => data.slug && isPost(data.slug, data.frontmatter)).map((data) => data.slug)
      );
      yield await write("llms.txt", llmsTxt(ctx, entries, posts, false));
      yield await write("llms-full.txt", llmsTxt(ctx, entries, posts, true));
    }
  };
};
var index_default = Seo;
export {
  index_default as default
};
