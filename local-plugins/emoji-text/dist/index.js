// emoji-text/src/index.tsx
var SELECTOR = /\uFE0F(?!\u20E3)/g;
var EmojiText = () => ({
  name: "EmojiText",
  textTransform: (_ctx, src) => src.replace(SELECTOR, "")
});
var index_default = EmojiText;
export {
  index_default as default
};
