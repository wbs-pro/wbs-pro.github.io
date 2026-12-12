// The tagline under the site title (all pages, larger screens), and on the
// home page a schema.org ProfilePage that tells search engines who the site
// belongs to: name, role, and the profiles that are the same person (sameAs).
// https://developers.google.com/search/docs/appearance/structured-data/profile-page
import type { QuartzComponent, QuartzComponentProps } from "@quartz-community/types"
import style from "./profile.css"

interface Options {
  tagline: string
  name: string
  jobTitle: string
  description: string
  sameAs: string[]
  knowsLanguage: string[]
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
