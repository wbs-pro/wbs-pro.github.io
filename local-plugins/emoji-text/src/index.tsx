// Emojis on the site are drawn by one-colour fonts (local-plugins/
// site-fonts). Some emojis in notes carry an invisible U+FE0F after them
// ("show this as a colour emoji"), and browsers then skip those fonts for the
// system's colour emoji. This removes U+FE0F from each note as it is built
// (titles included), so all emojis look alike. The notes themselves don't
// change. Kept where it is part of a keycap emoji (1️⃣), which needs it.
//
// Link targets keep it: a note's address comes from its file name, so
// [[🏗️ Building This Website]] must still name "🏗️ Building This Website".
// Such a link gets the cleaned name as its text, and a markdown link's
// address is left as written.
const SELECTOR = /️(?!⃣)/g
// [[target]], [[target|text]], ![[embed]] and ](address)
const LINK = /(!?\[\[)([^\]|]*)(\|[^\]]*)?(\]\])|\]\([^)]*\)/g

const strip = (text: string) => text.replace(SELECTOR, "")

export function removeColourSelectors(src: string): string {
  let out = ""
  let last = 0
  for (const match of src.matchAll(LINK)) {
    const [whole, open, target, text, close] = match
    out += strip(src.slice(last, match.index))
    if (open === undefined) {
      out += whole
    } else if (text !== undefined) {
      out += open + target + strip(text) + close
    } else if (target !== strip(target) && open === "[[") {
      out += open + target + "|" + strip(target.replace(/#.*$/, "")) + close
    } else {
      out += whole
    }
    last = match.index + whole.length
  }
  return out + strip(src.slice(last))
}

const EmojiText = () => ({
  name: "EmojiText",
  textTransform: (_ctx: unknown, src: string) => removeColourSelectors(src),
})

export default EmojiText
