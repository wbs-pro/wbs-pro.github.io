// emoji-text/src/index.tsx
var SELECTOR = /️(?!⃣)/g;
var LINK = /(!?\[\[)([^\]|]*)(\|[^\]]*)?(\]\])|\]\([^)]*\)/g;
var strip = (text) => text.replace(SELECTOR, "");
function removeColourSelectors(src) {
  let out = "";
  let last = 0;
  for (const match of src.matchAll(LINK)) {
    const [whole, open, target, text, close] = match;
    out += strip(src.slice(last, match.index));
    if (open === void 0) {
      out += whole;
    } else if (text !== void 0) {
      out += open + target + strip(text) + close;
    } else if (target !== strip(target) && open === "[[") {
      out += open + target + "|" + strip(target.replace(/#.*$/, "")) + close;
    } else {
      out += whole;
    }
    last = match.index + whole.length;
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
