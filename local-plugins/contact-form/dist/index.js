// contact-form/src/contact-form.css
var contact_form_default = '/* Follows the design rules in quartz/styles/custom.scss: fields are controls\n   (1px border, small radius, accent border on focus), spacing from the scale. */\n.contact-form {\n  display: flex;\n  flex-direction: column;\n  gap: var(--space-4, 16px);\n  max-width: none;\n  margin: var(--space-6, 24px) 0 var(--space-8, 32px);\n}\n\n.contact-form-row {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));\n  gap: var(--space-4, 16px);\n}\n\n.contact-form label {\n  display: flex;\n  flex-direction: column;\n  gap: var(--space-2, 8px);\n}\n\n.contact-form label > span {\n  font-family: var(--codeFont);\n  font-size: 0.72rem;\n  font-weight: 600;\n  letter-spacing: 0.12em;\n  text-transform: uppercase;\n  color: var(--gray);\n}\n\n.contact-form input,\n.contact-form textarea {\n  box-sizing: border-box;\n  width: 100%;\n  min-height: var(--control-size, 2.25rem);\n  padding: var(--space-2, 8px) var(--space-3, 12px);\n  border: 1px solid var(--lightgray);\n  border-radius: var(--radius-small, 6px);\n  background-color: color-mix(in srgb, var(--lightgray) 25%, var(--light));\n  color: var(--dark);\n  font-family: var(--bodyFont);\n  font-size: 1rem;\n  transition: border-color 0.2s ease;\n}\n\n.contact-form textarea {\n  resize: vertical;\n  line-height: 1.5;\n}\n\n.contact-form input:hover,\n.contact-form textarea:hover {\n  border-color: color-mix(in srgb, var(--secondary) 50%, var(--lightgray));\n}\n\n.contact-form input:focus-visible,\n.contact-form textarea:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 1px;\n  border-color: var(--secondary);\n}\n\n/* Bots fill this in; people never see it. */\n.contact-form .contact-form-trap {\n  position: absolute;\n  left: -10000px;\n  width: 1px;\n  height: 1px;\n  opacity: 0;\n}\n\n.contact-form-actions {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: var(--space-4, 16px);\n}\n\n.contact-form button {\n  height: var(--control-size, 2.25rem);\n  padding: 0 var(--space-4, 16px);\n  border: 1px solid var(--secondary);\n  border-radius: var(--radius-small, 6px);\n  background-color: var(--secondary);\n  color: var(--light);\n  font-family: var(--bodyFont);\n  font-size: 0.95rem;\n  font-weight: 600;\n  cursor: pointer;\n  transition: background-color 0.2s ease;\n}\n\n.contact-form button:hover:not(:disabled) {\n  background-color: color-mix(in srgb, var(--secondary) 85%, var(--dark));\n}\n\n.contact-form button:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 2px;\n}\n\n.contact-form button:disabled {\n  opacity: 0.55;\n  cursor: default;\n}\n\n.contact-form-status {\n  margin: 0;\n  color: var(--gray);\n  font-size: 0.9rem;\n}\n\n.contact-form-status[data-state="sent"] {\n  color: var(--secondary);\n}\n\n.contact-form-status[data-state="error"] {\n  color: var(--code-ink, #b02a37);\n}\n';

// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\contact-form\src\contact-form.client.ts
var contact_form_client_default = `"use strict";(()=>{var u="Thanks, your message was sent. I'll reply by email.",a="The message couldn't be sent. Please try again in a moment.";function c(t){if(!t||typeof t!="object")return null;let e=t;return e.errors?.find(s=>s.message)?.message??e.error??null}document.addEventListener("nav",()=>{let t=document.querySelector("form.contact-form");if(!t||t.dataset.ready!=="true")return;let e=t.querySelector(".contact-form-status"),r=t.querySelector("button[type=submit]"),s=async o=>{if(o.preventDefault(),!(!e||!r)){r.disabled=!0,t.setAttribute("aria-busy","true"),e.dataset.state="sending",e.textContent="Sending\\u2026";try{let n=await fetch(t.action,{method:"POST",body:new FormData(t),headers:{Accept:"application/json"}}),i=await n.json().catch(()=>null);if(!n.ok)throw new Error(c(i)??a);t.reset(),e.dataset.state="sent",e.textContent=u}catch(n){e.dataset.state="error",e.textContent=n instanceof Error&&n.message?n.message:a}finally{r.disabled=!1,t.removeAttribute("aria-busy")}}};t.addEventListener("submit",s),window.addCleanup(()=>t.removeEventListener("submit",s))});})();
`;

// contact-form/src/index.tsx
import { jsx, jsxs } from "preact/jsx-runtime";
var defaults = {
  action: "",
  pages: ["contact"],
  honeypot: "_gotcha",
  hiddenFields: {}
};
var ContactForm = ((userOpts) => {
  const opts = { ...defaults, ...userOpts };
  const ContactForm2 = ({ fileData }) => {
    if (!opts.pages.includes(String(fileData.slug))) return null;
    const ready = opts.action.startsWith("https://");
    return /* @__PURE__ */ jsxs(
      "form",
      {
        class: "contact-form",
        method: "POST",
        action: ready ? opts.action : void 0,
        "data-ready": ready ? "true" : "false",
        children: [
          Object.entries(opts.hiddenFields).map(([name, value]) => /* @__PURE__ */ jsx("input", { type: "hidden", name, value })),
          /* @__PURE__ */ jsxs("div", { class: "contact-form-row", children: [
            /* @__PURE__ */ jsxs("label", { children: [
              /* @__PURE__ */ jsx("span", { children: "Name" }),
              /* @__PURE__ */ jsx("input", { type: "text", name: "name", autocomplete: "name", required: true, maxLength: 100 })
            ] }),
            /* @__PURE__ */ jsxs("label", { children: [
              /* @__PURE__ */ jsx("span", { children: "Email" }),
              /* @__PURE__ */ jsx("input", { type: "email", name: "email", autocomplete: "email", required: true, maxLength: 200 })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("label", { children: [
            /* @__PURE__ */ jsx("span", { children: "Message" }),
            /* @__PURE__ */ jsx("textarea", { name: "message", rows: 7, required: true, maxLength: 5e3 })
          ] }),
          /* @__PURE__ */ jsx(
            "input",
            {
              class: "contact-form-trap",
              type: "text",
              name: opts.honeypot,
              tabIndex: -1,
              autocomplete: "off",
              "aria-hidden": "true"
            }
          ),
          /* @__PURE__ */ jsxs("div", { class: "contact-form-actions", children: [
            /* @__PURE__ */ jsx("button", { type: "submit", disabled: !ready, children: "Send message" }),
            /* @__PURE__ */ jsx("p", { class: "contact-form-status", role: "status", "aria-live": "polite", children: ready ? "" : "This form isn't connected yet (set its action in quartz.config.yaml)." })
          ] })
        ]
      }
    );
  };
  ContactForm2.css = contact_form_default;
  ContactForm2.afterDOMLoaded = contact_form_client_default;
  return ContactForm2;
});
export {
  ContactForm
};
