// emoji-text/src/index.tsx
var SELECTOR = /️(?!⃣)/g;
var LINK_START = /!?\[\[|\]\(/g;
var strip = (text) => text.replace(SELECTOR, "");
function finder(src, stop) {
  let found = -1;
  return (from) => {
    if (found < from) {
      stop.lastIndex = from;
      found = stop.exec(src)?.index ?? src.length;
    }
    return found;
  };
}
function removeColourSelectors(src) {
  const targetEnd = finder(src, /[\]|]/g);
  const textEnd = finder(src, /\]/g);
  const addressEnd = finder(src, /\)/g);
  let out = "";
  let last = 0;
  LINK_START.lastIndex = 0;
  for (let match = LINK_START.exec(src); match; match = LINK_START.exec(src)) {
    const start = match.index;
    const open = match[0];
    const from = start + open.length;
    let link;
    let end;
    if (open === "](") {
      end = addressEnd(from) + 1;
      link = src.slice(start, end);
    } else {
      const bar = targetEnd(from);
      const close = src[bar] === "|" ? textEnd(bar) : bar;
      const target = src.slice(from, bar);
      end = src.startsWith("]]", close) ? close + 2 : Infinity;
      if (close > bar) {
        link = open + target + strip(src.slice(bar, close)) + "]]";
      } else if (target !== strip(target) && open === "[[") {
        link = open + target + "|" + strip(target.replace(/#.*$/, "")) + "]]";
      } else {
        link = open + target + "]]";
      }
    }
    if (end > src.length) {
      LINK_START.lastIndex = start + 1;
      continue;
    }
    out += strip(src.slice(last, start)) + link;
    last = end;
    LINK_START.lastIndex = end;
  }
  return out + strip(src.slice(last));
}
var EmojiText = () => ({
  name: "EmojiText",
  textTransform: (_ctx, src) => removeColourSelectors(src)
});
var index_default = EmojiText;
export {
  index_default as default,
  removeColourSelectors
};
