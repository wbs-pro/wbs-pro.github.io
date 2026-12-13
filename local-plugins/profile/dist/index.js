// profile/src/profile.css
var profile_default = `/* Mono label under the site title (see the design rules in custom.scss) */
.site-tagline {
  margin: 0;
  font-family: var(--codeFont);
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--gray);
}

@media all and (max-width: 800px) {
  .site-tagline {
    display: none;
  }
}

/* Profile card under the search box (larger screens; phones have the home
   page's own links). Sizes, corners and focus rings follow the design rules
   at the top of quartz/styles/custom.scss. */
.profile-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2, 8px);
  padding: var(--space-4, 16px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  background: var(--light);
}

.profile-card p {
  margin: 0;
}

.profile-card-status {
  display: flex;
  align-items: baseline;
  gap: var(--space-2, 8px);
  font-family: var(--codeFont);
  font-size: 0.72rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  line-height: 1.4;
  color: var(--darkgray);
}

.profile-card-dot {
  flex-shrink: 0;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--status-ok, #1f883d);
  /* on the first line of the text */
  transform: translateY(-1px);
}

.profile-card-name {
  margin-top: var(--space-1, 4px) !important;
  font-family: var(--headerFont);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--dark);
  line-height: 1.3;
}

.profile-card-role {
  font-size: 0.9rem;
  color: var(--darkgray);
  line-height: 1.4;
}

.profile-card-facts {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.85rem;
  color: var(--gray);
}

.profile-card-facts li {
  margin: 0;
}

.profile-card-links {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2, 8px);
}

/* The resume button, filled. Browsers in one of the resume's languages get
   that one (.is-picked, set by the script in index.tsx); others, and pages
   without scripts, get "\u{1F4C4} Resume" with one part per language: EN | FR. */
.profile-card-resume {
  display: flex;
  height: var(--control-size, 2.25rem);
  margin-top: var(--space-2, 8px);
  border-radius: var(--radius-small, 6px);
  background: var(--secondary);
  color: var(--light);
  font-size: 0.85rem;
  font-weight: 600;
}

.profile-card-resume-label,
.profile-card-resume a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  white-space: nowrap;
}

.profile-card-resume-label {
  flex: 1;
  min-width: 0;
  padding: 0 var(--space-2, 8px);
}

.profile-card-resume a {
  min-width: 2.75rem;
  border-left: 1px solid color-mix(in srgb, var(--light) 35%, transparent);
  color: inherit;
  font-family: var(--codeFont);
  font-size: 0.8rem;
  text-decoration: none;
}

.profile-card-resume a:last-of-type {
  border-radius: 0 var(--radius-small, 6px) var(--radius-small, 6px) 0;
}

.profile-card-resume a:hover {
  background: color-mix(in srgb, var(--light) 18%, transparent);
}

.profile-card-resume a:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

.profile-card-resume-full {
  display: none;
}

.profile-card-resume.is-picked > .profile-card-resume-label,
.profile-card-resume.is-picked > a:not(.is-chosen) {
  display: none;
}

.profile-card-resume.is-picked > a.is-chosen {
  flex: 1;
  border: 0;
  border-radius: inherit;
  font-family: inherit;
  font-size: inherit;
}

.profile-card-resume.is-picked .profile-card-resume-full {
  display: inline;
}

.profile-card-resume.is-picked .profile-card-resume-short {
  display: none;
}

.profile-card-links a {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  min-width: 0;
  height: var(--control-size, 2.25rem);
  padding: 0 var(--space-2, 8px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius-small, 6px);
  background: var(--light);
  color: var(--darkgray);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.profile-card-links a:hover {
  border-color: var(--secondary);
  color: var(--secondary);
}

/* a last button that would sit alone in half a row */
.profile-card-links a:nth-child(odd):last-child {
  grid-column: 1 / -1;
}

.profile-card-links a:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

@media all and (max-width: 800px) {
  .profile-card {
    display: none;
  }
}
`;

// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\profile\src\profile.client.ts
var profile_client_default = '"use strict";(()=>{document.addEventListener("nav",()=>{let l=(navigator.languages?.[0]??navigator.language??"").toLowerCase().split("-")[0];document.querySelectorAll(".profile-card-resume").forEach(e=>{let t=e.querySelector(`a[data-lang="${l}"]`);e.classList.toggle("is-picked",t!==null),e.querySelectorAll("a").forEach(a=>a.classList.toggle("is-chosen",a===t))})});})();\n';

// profile/src/index.tsx
import { Fragment, jsx, jsxs } from "preact/jsx-runtime";
var defaults = {
  tagline: "",
  name: "",
  jobTitle: "",
  description: "",
  sameAs: [],
  knowsLanguage: []
};
var PICK = `(function(box){var l=((navigator.languages&&navigator.languages[0])||navigator.language||"").toLowerCase().split("-")[0],a=box.querySelector('a[data-lang="'+l+'"]');box.classList.toggle("is-picked",!!a);box.querySelectorAll("a").forEach(function(x){x.classList.toggle("is-chosen",x===a)})})(document.currentScript.parentElement)`;
var languageName = (lang) => {
  try {
    return new Intl.DisplayNames([lang], { type: "language" }).of(lang) ?? lang;
  } catch {
    return lang;
  }
};
var Profile = (userOpts) => {
  const opts = { ...defaults, ...userOpts };
  const card = opts.card && {
    status: opts.card.status ?? "",
    facts: opts.card.facts ?? [],
    resume: opts.card.resume ?? [],
    links: opts.card.links ?? []
  };
  const Component = ({ cfg, fileData }) => {
    const isHome = fileData.slug === "index";
    const url = `https://${cfg.baseUrl}/`;
    const data = isHome && opts.name && {
      "@context": "https://schema.org",
      "@type": "ProfilePage",
      url,
      mainEntity: {
        "@type": "Person",
        // the same person as the author in the seo plugin's data
        "@id": `${url}#person`,
        name: opts.name,
        url,
        ...opts.jobTitle && { jobTitle: opts.jobTitle },
        ...opts.description && { description: opts.description },
        ...opts.sameAs.length > 0 && { sameAs: opts.sameAs },
        ...opts.knowsLanguage.length > 0 && { knowsLanguage: opts.knowsLanguage }
      }
    };
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      opts.tagline && /* @__PURE__ */ jsx("p", { class: "site-tagline", children: opts.tagline }),
      card && /* @__PURE__ */ jsxs("section", { class: "profile-card", "aria-label": "About the author", children: [
        card.status && /* @__PURE__ */ jsxs("p", { class: "profile-card-status", children: [
          /* @__PURE__ */ jsx("span", { class: "profile-card-dot", "aria-hidden": "true" }),
          card.status
        ] }),
        opts.name && /* @__PURE__ */ jsx("p", { class: "profile-card-name", children: opts.name }),
        opts.jobTitle && /* @__PURE__ */ jsx("p", { class: "profile-card-role", children: opts.jobTitle }),
        card.facts.length > 0 && /* @__PURE__ */ jsx("ul", { class: "profile-card-facts", children: card.facts.map((fact) => /* @__PURE__ */ jsx("li", { children: fact })) }),
        card.resume.length > 0 && /* @__PURE__ */ jsxs("div", { class: "profile-card-resume", children: [
          /* @__PURE__ */ jsx("span", { class: "profile-card-resume-label", "aria-hidden": "true", children: card.resume[0].label }),
          card.resume.map((link) => /* @__PURE__ */ jsxs(
            "a",
            {
              href: link.href,
              target: "_blank",
              rel: "noopener",
              hreflang: link.lang,
              lang: link.lang,
              "data-lang": link.lang,
              "aria-label": `${link.label.replace(/^\P{L}+/u, "")}, ${languageName(link.lang)}`,
              children: [
                /* @__PURE__ */ jsx("span", { class: "profile-card-resume-full", children: link.label }),
                /* @__PURE__ */ jsx("span", { class: "profile-card-resume-short", children: link.lang.toUpperCase() })
              ]
            }
          )),
          /* @__PURE__ */ jsx("script", { dangerouslySetInnerHTML: { __html: PICK } })
        ] }),
        card.links.length > 0 && /* @__PURE__ */ jsx("p", { class: "profile-card-links", children: card.links.map((link) => /* @__PURE__ */ jsx("a", { href: link.href, children: link.label })) })
      ] }),
      data && /* @__PURE__ */ jsx(
        "script",
        {
          type: "application/ld+json",
          dangerouslySetInnerHTML: { __html: JSON.stringify(data).replace(/</g, "\\u003c") }
        }
      )
    ] });
  };
  Component.css = profile_default;
  Component.afterDOMLoaded = profile_client_default;
  return Component;
};
export {
  Profile
};
