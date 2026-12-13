import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types"
import { resolveRelative } from "@quartz-community/utils"
import style from "./site-nav.css"
import script from "inline:./site-nav.client.ts"

// A row of links to the site's main pages above every page (Quartz's "header"
// slot, at the top of the middle column), for visitors who don't think in
// folders. The links come from the options in quartz.config.yaml:
//
//   links:
//     - { label: Home, icon: "🏠", slug: index }
//     - { label: Certifications & Training, short: Certifications, icon: "📜", slug: certifications }
//
// slug is the page's address without the leading "/" ("index" for the home
// page, "blog/index" for the blog folder). "short" is the label when the bar
// is narrow (smaller windows), "phone" the label on phones (default: short).
// The link to a folder ("…/index") is also highlighted on that folder's pages,
// unless another link points at the page itself.

interface NavLink {
  label: string
  short?: string
  phone?: string
  icon?: string
  slug: string
}

interface Options {
  links: NavLink[]
}

const folderOf = (slug: string) => (slug.endsWith("/index") ? slug.slice(0, -"index".length) : null)

export const SiteNav = (userOpts?: Partial<Options>) => {
  const links = userOpts?.links ?? []

  const Component: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    const here = fileData.slug ?? ""
    const exact = links.find((l) => l.slug === here)
    const current =
      exact ?? links.find((l) => folderOf(l.slug) !== null && here.startsWith(folderOf(l.slug)!))
    return (
      <nav class="site-nav" aria-label="Main">
        <ul>
          {links.map((link) => {
            const phone = link.phone ?? link.short
            return (
              <li>
                <a
                  href={resolveRelative(here as never, link.slug as never)}
                  aria-current={link === current ? "page" : undefined}
                >
                  {link.icon && (
                    <span class="site-nav-icon" aria-hidden="true">
                      {link.icon}
                    </span>
                  )}
                  <span class="site-nav-label">{link.label}</span>
                  {link.short && (
                    <span class="site-nav-short" aria-hidden="true">
                      {link.short}
                    </span>
                  )}
                  {phone && (
                    <span class="site-nav-phone" aria-hidden="true">
                      {phone}
                    </span>
                  )}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    )
  }

  Component.css = style
  Component.afterDOMLoaded = script
  return Component
}
