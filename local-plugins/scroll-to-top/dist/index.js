// scroll-to-top/src/scroll-to-top.css
var scroll_to_top_default = ".scroll-to-top {\n  position: fixed;\n  bottom: 30px;\n  right: 30px;\n  z-index: 900;\n  width: 50px;\n  height: 50px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0;\n  border: none;\n  border-radius: 50%;\n  background-color: var(--secondary);\n  color: var(--light);\n  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);\n  cursor: pointer;\n  /* hidden (and not clickable or focusable) until the reader scrolls down */\n  opacity: 0;\n  visibility: hidden;\n  transition:\n    opacity 0.3s ease,\n    visibility 0.3s ease,\n    transform 0.2s ease,\n    background-color 0.2s ease;\n}\n\n.scroll-to-top.visible {\n  opacity: 0.8;\n  visibility: visible;\n}\n\n.scroll-to-top.visible:hover {\n  opacity: 1;\n  background-color: var(--tertiary);\n  transform: translateY(-3px);\n}\n\n.scroll-to-top:focus-visible {\n  outline: none;\n  box-shadow: 0 0 0 3px var(--tertiary);\n}\n\n.scroll-to-top svg {\n  width: 24px;\n  height: 24px;\n}\n\n@media (max-width: 800px) {\n  .scroll-to-top {\n    bottom: 20px;\n    right: 20px;\n    width: 40px;\n    height: 40px;\n  }\n\n  .scroll-to-top svg {\n    width: 20px;\n    height: 20px;\n  }\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .scroll-to-top,\n  .scroll-to-top.visible:hover {\n    transition: none;\n    transform: none;\n  }\n}\n";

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
      children: /* @__PURE__ */ jsx("polyline", { points: "18 15 12 9 6 15" })
    }
  ) });
  ScrollToTop2.css = scroll_to_top_default;
  ScrollToTop2.afterDOMLoaded = scroll_to_top_client_default;
  return ScrollToTop2;
});
export {
  ScrollToTop
};
