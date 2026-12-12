// profile/src/profile.css
var profile_default = "/* Mono label under the site title (see the design rules in custom.scss) */\n.site-tagline {\n  margin: 0;\n  font-family: var(--codeFont);\n  font-size: 0.75rem;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  color: var(--gray);\n}\n\n@media all and (max-width: 800px) {\n  .site-tagline {\n    display: none;\n  }\n}\n";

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
