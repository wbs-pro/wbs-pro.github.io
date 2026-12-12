// Emojis on the site use Noto Emoji, a one-colour font (local-plugins/
// site-fonts). Some emojis in notes carry an invisible U+FE0F after them
// ("show this as a colour emoji"), and browsers then skip that font for the
// system's colour emoji. This removes U+FE0F from each note as it is built
// (titles included), so all emojis look alike. The notes themselves don't
// change. Kept where it is part of a keycap emoji (1️⃣), which needs it.
const SELECTOR = /\uFE0F(?!\u20E3)/g

const EmojiText = () => ({
  name: "EmojiText",
  textTransform: (_ctx: unknown, src: string) => src.replace(SELECTOR, ""),
})

export default EmojiText
