// Builds every plugin in this folder: <plugin>/src/index.tsx -> <plugin>/dist/.
// Run `npm run build` here after changing anything in a src/ folder, then
// commit dist/ too: Quartz uses dist/ as-is and GitHub Actions never rebuilds it.
//
// Files ending in .client.ts are browser scripts. A component imports one as
// "inline:./name.client.ts"; the build bundles it (with anything it imports,
// e.g. intro.js) into a single string that the component hands to Quartz as
// its afterDOMLoaded script. .css files are imported as text.
import * as esbuild from "esbuild"
import fs from "node:fs"
import path from "node:path"

const inlineClientScripts = {
  name: "inline-client-scripts",
  setup(build) {
    build.onResolve({ filter: /^inline:/ }, (args) => ({
      path: path.resolve(args.resolveDir, args.path.slice("inline:".length)),
      namespace: "client-script",
    }))
    build.onLoad({ filter: /.*/, namespace: "client-script" }, async (args) => {
      const result = await esbuild.build({
        entryPoints: [args.path],
        bundle: true,
        write: false,
        format: "iife",
        platform: "browser",
        target: "es2020",
        minify: true,
      })
      return { contents: result.outputFiles[0].text, loader: "text" }
    })
  },
}

// A plugin is any folder here whose package.json has a "quartz" manifest.
const plugins = fs
  .readdirSync(".", { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(entry.name, "package.json")))
  .map((entry) => entry.name)
  .filter((dir) => JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).quartz)

for (const dir of plugins) {
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8")).quartz
  fs.rmSync(path.join(dir, "dist"), { recursive: true, force: true })

  await esbuild.build({
    entryPoints: [path.join(dir, "src", "index.tsx")],
    outfile: path.join(dir, "dist", "index.js"),
    bundle: true,
    format: "esm",
    platform: "neutral",
    target: "es2022",
    jsx: "automatic",
    jsxImportSource: "preact",
    external: ["preact", "preact/*", "node:*", "sharp"],
    loader: { ".css": "text" },
    plugins: [inlineClientScripts],
  })

  // Quartz reads these type declarations when it lists installed plugins.
  const names = Object.keys(manifest.components ?? {})
  fs.writeFileSync(
    path.join(dir, "dist", "index.d.ts"),
    `import type { QuartzComponentConstructor } from "@quartz-community/types"\n` +
      names.map((name) => `export declare const ${name}: QuartzComponentConstructor\n`).join("") +
      (manifest.category !== "component"
        ? "declare const plugin: () => unknown\nexport default plugin\n"
        : ""),
  )

  const size = fs.statSync(path.join(dir, "dist", "index.js")).size
  console.log(`built ${dir} (${(size / 1024).toFixed(1)} KB)`)
}
