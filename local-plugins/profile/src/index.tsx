// The tagline under the site title (all pages, larger screens), a profile card
// under the search box (all pages, larger screens: who the site belongs to,
// what they are looking for, and links to the resume, profiles and contact
// page), and on the home page a schema.org ProfilePage that tells search
// engines who the site belongs to: name, role, and the profiles that are the
// same person (sameAs).
// https://developers.google.com/search/docs/appearance/structured-data/profile-page
import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types"
import style from "./profile.css"
import script from "inline:./profile.client.ts"

interface CardLink {
  label: string
  // a full address, or a path from the site's root ("/contact")
  href: string
}

interface ResumeLink extends CardLink {
  // the resume's language, as browsers name it: "en", "fr"
  lang: string
}

interface Card {
  // shown with a green dot, e.g. "Looking for a cybersecurity apprenticeship"
  status: string
  // short lines under the role, e.g. "📍 France"
  facts: string[]
  // the filled button: the resume in the browser's language, or, for any
  // other language, a "📄 Resume" button split into one part per language
  resume: ResumeLink[]
  // the other buttons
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

// The browser's language ("fr-FR" -> "fr") picks the matching resume link;
// for any other language both stay, as the parts of one button.
const PICK = `(function(box){var l=((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase().split("-")[0],a=box.querySelector('a[data-lang="'+l+'"]');box.classList.toggle("is-picked",!!a);box.querySelectorAll("a").forEach(function(x){x.classList.toggle("is-chosen",x===a)})})(document.currentScript.parentElement)`

// "fr" -> "français", in that language, for screen readers
const languageName = (lang: string) => {
  try {
    return new Intl.DisplayNames([lang], { type: "language" }).of(lang) ?? lang
  } catch {
    return lang
  }
}

export const Profile = (userOpts?: Partial<Options>) => {
  const opts = { ...defaults, ...userOpts }
  const card: Card | undefined = opts.card && {
    status: opts.card.status ?? "",
    facts: opts.card.facts ?? [],
    resume: opts.card.resume ?? [],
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
          // the same person as the author in the seo plugin's data
          "@id": `${url}#person`,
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
            {card.resume.length > 0 && (
              <div class="profile-card-resume">
                <span class="profile-card-resume-label" aria-hidden="true">
                  {card.resume[0].label}
                </span>
                {card.resume.map((link) => (
                  <a
                    href={link.href}
                    // a PDF: in a new tab, so the page being read stays open
                    target="_blank"
                    rel="noopener"
                    hreflang={link.lang}
                    lang={link.lang}
                    data-lang={link.lang}
                    aria-label={`${link.label.replace(/^\P{L}+/u, "")}, ${languageName(link.lang)}`}
                  >
                    <span class="profile-card-resume-full">{link.label}</span>
                    <span class="profile-card-resume-short">{link.lang.toUpperCase()}</span>
                  </a>
                ))}
                {/* picks the language before the card is first drawn (later
                    pages: profile.client.ts) */}
                <script dangerouslySetInnerHTML={{ __html: PICK }} />
              </div>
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
  Component.afterDOMLoaded = script
  return Component
}
