// last-updated/src/index.tsx
import { jsxs } from "preact/jsx-runtime";
var LastUpdated = (() => {
  const LastUpdated2 = ({ fileData, cfg }) => {
    const frontmatter = fileData.frontmatter ?? {};
    const modified = fileData.dates?.modified;
    const set = frontmatter.modified;
    if (!modified || !set || String(set) === String(frontmatter.created)) return null;
    const date = new Date(modified).toLocaleDateString(cfg.locale ?? "en-US", {
      year: "numeric",
      month: "short",
      day: "2-digit"
    });
    return /* @__PURE__ */ jsxs("p", { class: "last-modified", children: [
      "Last updated: ",
      date
    ] });
  };
  LastUpdated2.css = `
.last-modified {
  color: var(--gray);
  font-size: 0.85em;
  font-style: italic;
  line-height: 1.2;
  margin: 0 0 0.1rem;
}`;
  return LastUpdated2;
});
export {
  LastUpdated
};
