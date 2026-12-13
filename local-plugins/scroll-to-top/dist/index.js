// scroll-to-top/src/scroll-to-top.css
var scroll_to_top_default = "/* A bordered square like the site's other icon buttons (theme, help).\n   Sizes and radius come from the design rules in quartz/styles/custom.scss,\n   with fallbacks so the plugin also works on its own. */\n.scroll-to-top {\n  position: fixed;\n  bottom: 1.5rem;\n  right: 1.5rem;\n  z-index: 900;\n  width: var(--control-size, 2.25rem);\n  height: var(--control-size, 2.25rem);\n  box-sizing: border-box;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0;\n  border: 1px solid var(--lightgray);\n  border-radius: var(--radius-small, 6px);\n  background-color: var(--light);\n  color: var(--darkgray);\n  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12);\n  cursor: pointer;\n  /* hidden (and not clickable or focusable) until the reader scrolls down */\n  opacity: 0;\n  visibility: hidden;\n  transform: translateY(6px);\n  transition:\n    opacity 0.2s ease,\n    visibility 0.2s ease,\n    transform 0.2s ease,\n    border-color 0.2s ease,\n    color 0.2s ease;\n}\n\n.scroll-to-top.visible {\n  opacity: 1;\n  visibility: visible;\n  transform: none;\n}\n\n.scroll-to-top.visible:hover {\n  border-color: var(--secondary);\n  color: var(--secondary);\n}\n\n.scroll-to-top:focus-visible {\n  outline: 2px solid var(--secondary);\n  outline-offset: 2px;\n}\n\n.scroll-to-top svg {\n  width: 18px;\n  height: 18px;\n}\n\n@media (max-width: 800px) {\n  .scroll-to-top {\n    bottom: 1rem;\n    right: 1rem;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .scroll-to-top {\n    transition: none;\n    transform: none;\n  }\n}\n";

// client-script:C:\Users\$ROOT\Documents\GitHub\quartz\local-plugins\scroll-to-top\src\scroll-to-top.client.ts
var scroll_to_top_client_default = '"use strict";(()=>{document.addEventListener("nav",()=>{let e=document.querySelector(".scroll-to-top");if(!e)return;let o=()=>e.classList.toggle("visible",window.scrollY>300),t=()=>{let n=window.matchMedia("(prefers-reduced-motion: reduce)").matches;window.scrollTo({top:0,behavior:n?"auto":"smooth"})};o(),window.addEventListener("scroll",o,{passive:!0}),e.addEventListener("click",t),window.addCleanup(()=>{window.removeEventListener("scroll",o),e.removeEventListener("click",t)})});})();\n';

// scroll-to-top/src/index.tsx
import { jsx } from "preact/jsx-runtime";
var ScrollToTop = (() => {
  const ScrollToTop2 = () => /* @__PURE__ */ jsx("button", { type: "button", class: "scroll-to-top", "aria-label": "Scroll to top", children: /* @__PURE__ */ jsx(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
      children: /* @__PURE__ */ jsx("path", { d: "M12 19V5M5 12l7-7 7 7" })
    }
  ) });
  ScrollToTop2.css = scroll_to_top_default;
  ScrollToTop2.afterDOMLoaded = scroll_to_top_client_default;
  return ScrollToTop2;
});
export {
  ScrollToTop
};
