// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\resume\src\resume.client.ts
var resume_client_default = '"use strict";(()=>{async function c(){let e=document.querySelector(".resume-file"),n=e?.dataset.pdf;if(!e||!n)return;let t=!1;try{let s=await fetch(n,{method:"HEAD",cache:"no-store"});t=s.ok&&(s.headers.get("content-type")??"").includes("pdf")}catch{t=!1}e.classList.toggle("resume-missing",!t)}document.addEventListener("nav",()=>{c()});})();\n';

// resume/src/index.tsx
import { Fragment, jsx, jsxs } from "preact/jsx-runtime";
var defaults = {
  pages: ["resume"],
  pdf: "/resume.pdf",
  profileUrl: ""
};
var Resume = ((userOpts) => {
  const opts = { ...defaults, ...userOpts };
  const Resume2 = ({ fileData }) => {
    if (!opts.pages.includes(String(fileData.slug))) return null;
    return /* @__PURE__ */ jsxs("section", { class: "resume-file", "aria-label": "Resume file", "data-pdf": opts.pdf, children: [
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
      /* @__PURE__ */ jsx(
        "object",
        {
          class: "resume-viewer",
          data: `${opts.pdf}#view=FitH`,
          type: "application/pdf",
          "aria-label": "Resume (PDF)",
          children: /* @__PURE__ */ jsxs("p", { children: [
            "This browser doesn't show PDFs inside a page: use ",
            /* @__PURE__ */ jsx("a", { href: opts.pdf, children: "Download PDF" }),
            "or",
            " ",
            /* @__PURE__ */ jsx("a", { href: opts.pdf, target: "_blank", rel: "noopener", children: "open it in a new tab" }),
            "."
          ] })
        }
      ),
      /* @__PURE__ */ jsxs("p", { class: "resume-missing-note", children: [
        "The PDF isn't available here. The site copies it from Reactive Resume each time it is published, so a local preview doesn't have it.",
        opts.profileUrl && /* @__PURE__ */ jsxs(Fragment, { children: [
          " ",
          "Read the",
          " ",
          /* @__PURE__ */ jsx("a", { href: opts.profileUrl, target: "_blank", rel: "noopener", children: "online version" }),
          "."
        ] })
      ] })
    ] });
  };
  Resume2.afterDOMLoaded = resume_client_default;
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

.resume-missing-note {
  display: none;
  margin: 0;
  padding: var(--space-3, 12px) var(--space-4, 16px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  color: var(--gray);
}

.resume-missing .resume-missing-note {
  display: block;
}

.resume-missing .resume-viewer,
.resume-missing .resume-actions a[data-router-ignore] {
  display: none;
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
