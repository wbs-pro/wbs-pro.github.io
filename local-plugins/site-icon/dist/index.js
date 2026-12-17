// site-icon/src/index.tsx
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { jsx } from "preact/jsx-runtime";
var ICONS = fileURLToPath(new URL("../icons", import.meta.url));
var FILES = [
  ["icon.svg", "icon.svg"],
  // the logo next to the site title in light mode (custom.scss)
  ["icon-light.svg", "icon-light.svg"],
  // the tab icon before the script below runs: follows the system theme
  ["favicon.svg", "favicon.svg"],
  ["favicon.ico", "favicon.ico"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
  ["icon.png", "static/icon.png"]
];
var FOLLOW_THEME = `(() => {
  const update = () => {
    const link = document.querySelector('link[rel="icon"][type="image/svg+xml"]')
    if (!link) return
    const light = document.documentElement.getAttribute("saved-theme") === "light"
    const href = light ? "/icon-light.svg" : "/icon.svg"
    if (link.getAttribute("href") !== href) link.setAttribute("href", href)
  }
  document.addEventListener("themechange", update)
  document.addEventListener("nav", update)
  update()
})()`;
var SiteIcon = () => ({
  name: "SiteIcon",
  externalResources: () => ({
    css: [],
    // the tab icon follows the site's light/dark setting, not only the system's
    js: [
      { loadTime: "afterDOMReady", contentType: "inline", script: FOLLOW_THEME }
    ],
    additionalHead: [
      /* @__PURE__ */ jsx("link", { rel: "icon", href: "/favicon.ico", sizes: "32x32" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }),
      /* @__PURE__ */ jsx("link", { rel: "apple-touch-icon", href: "/apple-touch-icon.png" })
    ]
  }),
  async *emit(ctx) {
    for (const [from, to] of FILES) {
      const file = path.join(ctx.argv.output, to);
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.copyFile(path.join(ICONS, from), file);
      yield file;
    }
  }
});
var index_default = SiteIcon;
export {
  index_default as default
};
