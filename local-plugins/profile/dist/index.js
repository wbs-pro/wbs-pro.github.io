// profile/src/profile.css
var profile_default = "/* Mono label under the site title (see the design rules in custom.scss) */\n.site-tagline {\n  margin: 0;\n  font-family: var(--codeFont);\n  font-size: 0.75rem;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  color: var(--gray);\n}\n\n@media all and (max-width: 800px) {\n  .site-tagline {\n    display: none;\n  }\n}\n\n/* Profile card under the search box (larger screens; phones have the home\n   page's own links). Sizes, corners and focus rings follow the design rules\n   at the top of quartz/styles/custom.scss. */\n.profile-card {\n  display: flex;\n  flex-direction: column;\n  gap: var(--space-2, 8px);\n  padding: var(--space-4, 16px);\n  border: 1px solid var(--lightgray);\n  border-radius: var(--radius, 10px);\n  background: var(--light);\n}\n\n.profile-card p {\n  margin: 0;\n}\n\n.profile-card-status {\n  display: flex;\n  align-items: baseline;\n  gap: var(--space-2, 8px);\n  font-family: var(--codeFont);\n  font-size: 0.72rem;\n  letter-spacing: 0.04em;\n  text-transform: uppercase;\n  line-height: 1.4;\n  color: var(--darkgray);\n}\n\n.profile-card-dot {\n  flex-shrink: 0;\n  width: 8px;\n  height: 8px;\n  border-radius: 50%;\n  background: var(--status-ok, #1f883d);\n  /* on the first line of the text */\n  transform: translateY(-1px);\n}\n\n.profile-card-name {\n  margin-top: var(--space-1, 4px) !important;\n  font-family: var(--headerFont);\n  font-size: 1.05rem;\n  font-weight: 700;\n  color: var(--dark);\n  line-height: 1.3;\n}\n\n.profile-card-role {\n  font-size: 0.9rem;\n  color: var(--darkgray);\n  line-height: 1.4;\n}\n\n.profile-card-facts {\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n  font-size: 0.85rem;\n  color: var(--gray);\n}\n\n.profile-card-facts li {\n  margin: 0;\n}\n\n.profile-card-links {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: var(--space-2, 8px);\n  margin-top: var(--space-2, 8px) !important;\n}\n\n.profile-card-links a {\n  box-sizing: border-box;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.4em;\n  min-width: 0;\n  height: var(--control-size, 2.25rem);\n  padding: 0 var(--space-2, 8px);\n  border: 1px solid var(--lightgray);\n  border-radius: var(--radius-small, 6px);\n  background: var(--light);\n  color: var(--darkgray);\n  font-size: 0.85rem;\n  font-weight: 600;\n  text-decoration: none;\n  white-space: nowrap;\n}\n\n.profile-card-links a:hover {\n  border-color: var(--secondary);\n  color: var(--secondary);\n}\n\n.profile-card-links a:first-child {\n  grid-column: 1 / -1;\n  border-color: var(--secondary);\n  background: var(--secondary);\n  color: var(--light);\n}\n\n/* a last button that would sit alone in half a row */\n.profile-card-links a:nth-child(even):last-child {\n  grid-column: 1 / -1;\n}\n\n.profile-card-links a:first-child:hover {\n  filter: brightness(1.1);\n}\n\n.profile-card-links a:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 2px;\n}\n\n@media all and (max-width: 800px) {\n  .profile-card {\n    display: none;\n  }\n}\n";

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
var Profile = (userOpts) => {
  const opts = { ...defaults, ...userOpts };
  const card = opts.card && {
    status: opts.card.status ?? "",
    facts: opts.card.facts ?? [],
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
  return Component;
};
export {
  Profile
};
