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
  ["favicon.ico", "favicon.ico"],
  ["apple-touch-icon.png", "apple-touch-icon.png"],
  ["icon.png", "static/icon.png"]
];
var SiteIcon = () => ({
  name: "SiteIcon",
  externalResources: () => ({
    css: [],
    js: [],
    additionalHead: [
      /* @__PURE__ */ jsx("link", { rel: "icon", href: "/favicon.ico", sizes: "32x32" }),
      /* @__PURE__ */ jsx("link", { rel: "icon", href: "/icon.svg", type: "image/svg+xml" }),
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
