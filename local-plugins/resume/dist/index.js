// resume/src/index.tsx
import { jsx, jsxs } from "preact/jsx-runtime";
var defaults = {
  pages: ["resume"],
  pdf: "/resume.pdf",
  profileUrl: ""
};
var Resume = ((userOpts) => {
  const opts = { ...defaults, ...userOpts };
  const Resume2 = ({ fileData }) => {
    if (!opts.pages.includes(String(fileData.slug))) return null;
    return /* @__PURE__ */ jsxs("section", { class: "resume-file", "aria-label": "Resume file", children: [
      /* @__PURE__ */ jsxs("div", { class: "resume-actions", children: [
        /* @__PURE__ */ jsx("a", { class: "resume-button primary", href: opts.pdf, download: true, "data-router-ignore": true, children: "Download PDF" }),
        /* @__PURE__ */ jsx(
          "a",
          {
            class: "resume-button",
            href: opts.pdf,
            target: "_blank",
            rel: "noopener",
            "data-router-ignore": true,
            children: "Open in a new tab"
          }
        ),
        opts.profileUrl && /* @__PURE__ */ jsx("a", { class: "resume-button", href: opts.profileUrl, target: "_blank", rel: "noopener", children: "Online version \u2197" })
      ] }),
      /* @__PURE__ */ jsx("object", { class: "resume-viewer", data: `${opts.pdf}#view=FitH`, type: "application/pdf", children: /* @__PURE__ */ jsxs("p", { children: [
        "Your browser can't show the PDF here: use ",
        /* @__PURE__ */ jsx("a", { href: opts.pdf, children: "Download PDF" }),
        "."
      ] }) })
    ] });
  };
  Resume2.css = `
.resume-file {
  margin: var(--space-6, 24px) 0 var(--space-8, 32px);
}

.resume-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2, 8px);
  margin-bottom: var(--space-4, 16px);
}

.resume-button {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  height: var(--control-size, 2.25rem);
  padding: 0 var(--space-4, 16px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius-small, 6px);
  background-color: transparent;
  color: var(--darkgray);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.resume-button:hover {
  border-color: var(--secondary);
  background-color: var(--highlight);
  color: var(--dark);
}

.resume-button.primary {
  border-color: var(--secondary);
  background-color: var(--secondary);
  color: var(--light);
}

.resume-button.primary:hover {
  background-color: color-mix(in srgb, var(--secondary) 85%, var(--dark));
  color: var(--light);
}

.resume-viewer {
  display: block;
  width: 100%;
  height: min(80vh, 1100px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  background-color: var(--light);
}

/* Phones open PDFs in their own viewer: the buttons are enough there. */
@media (max-width: 800px) {
  .resume-viewer {
    display: none;
  }
}
`;
  return Resume2;
});
export {
  Resume
};
