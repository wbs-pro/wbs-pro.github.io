// The tagline under the site title (all pages, larger screens), a profile card
// under the search box (all pages, larger screens: who the site belongs to,
// what they are looking for, and links to the resume, profiles and contact
// page), and on the home page a schema.org ProfilePage that tells search
// engines who the site belongs to: name, role, and the profiles that are the
// same person (sameAs).
// https://developers.google.com/search/docs/appearance/structured-data/profile-page
import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types"
import style from "./profile.css"

interface CardLink {
  label: string
  // a full address, or a path from the site's root ("/contact")
  href: string
}

interface Card {
  // shown with a green dot, e.g. "Looking for a cybersecurity apprenticeship"
  status: string
  // short lines under the role, e.g. "📍 France"
  facts: string[]
  // buttons; the first one is filled
  links: CardLink[]
}

interface Options {
  tagline: string
  name: string
  jobTitle: string
  description: string
  sameAs: string[]
  knowsLanguage: string[]
  card?: Partial<Card>
}

const defaults: Options = {
  tagline: "",
  name: "",
  jobTitle: "",
  description: "",
  sameAs: [],
  knowsLanguage: [],
}

export const Profile = (userOpts?: Partial<Options>) => {
  const opts = { ...defaults, ...userOpts }
  const card: Card | undefined = opts.card && {
    status: opts.card.status ?? "",
    facts: opts.card.facts ?? [],
    links: opts.card.links ?? [],
  }

  const Component: QuartzComponent = ({ cfg, fileData }: QuartzComponentProps) => {
    const isHome = fileData.slug === "index"
    const url = `https://${cfg.baseUrl}/`
    const data = isHome &&
      opts.name && {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url,
        mainEntity: {
          "@type": "Person",
          name: opts.name,
          url,
          ...(opts.jobTitle && { jobTitle: opts.jobTitle }),
          ...(opts.description && { description: opts.description }),
          ...(opts.sameAs.length > 0 && { sameAs: opts.sameAs }),
          ...(opts.knowsLanguage.length > 0 && { knowsLanguage: opts.knowsLanguage }),
        },
      }
    return (
      <>
        {opts.tagline && <p class="site-tagline">{opts.tagline}</p>}
        {card && (
          <section class="profile-card" aria-label="About the author">
            {card.status && (
              <p class="profile-card-status">
                <span class="profile-card-dot" aria-hidden="true"></span>
                {card.status}
              </p>
            )}
            {opts.name && <p class="profile-card-name">{opts.name}</p>}
            {opts.jobTitle && <p class="profile-card-role">{opts.jobTitle}</p>}
            {card.facts.length > 0 && (
              <ul class="profile-card-facts">
                {card.facts.map((fact) => (
                  <li>{fact}</li>
                ))}
              </ul>
            )}
            {card.links.length > 0 && (
              <p class="profile-card-links">
                {card.links.map((link) => (
                  <a href={link.href}>{link.label}</a>
                ))}
              </p>
            )}
          </section>
        )}
        {data && (
          <script
            type="application/ld+json"
            // "<" escaped so the text can never close the script element
            dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
          />
        )}
      </>
    )
  }

  Component.css = style
  return Component
}
