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
// the start of [[target]], [[target|text]], ![[embed]] or ](address)
const LINK_START = /!?\[\[|\]\(/g

const strip = (text: string) => text.replace(SELECTOR, "")

// Finds the next `stop` at or after a position. It remembers the last one, as
// positions only grow: a note full of unclosed brackets is still read once,
// not again from each bracket.
function finder(src: string, stop: RegExp) {
  let found = -1
  return (from: number) => {
    if (found < from) {
      stop.lastIndex = from
      found = stop.exec(src)?.index ?? src.length
    }
    return found
  }
}

export function removeColourSelectors(src: string): string {
  const targetEnd = finder(src, /[\]|]/g)
  const textEnd = finder(src, /\]/g)
  const addressEnd = finder(src, /\)/g)
  let out = ""
  let last = 0
  LINK_START.lastIndex = 0
  for (let match = LINK_START.exec(src); match; match = LINK_START.exec(src)) {
    const start = match.index
    const open = match[0]
    const from = start + open.length
    let link: string
    let end: number
    if (open === "](") {
      end = addressEnd(from) + 1
      link = src.slice(start, end)
    } else {
      const bar = targetEnd(from)
      const close = src[bar] === "|" ? textEnd(bar) : bar
      const target = src.slice(from, bar)
      end = src.startsWith("]]", close) ? close + 2 : Infinity
      if (close > bar) {
        link = open + target + strip(src.slice(bar, close)) + "]]"
      } else if (target !== strip(target) && open === "[[") {
        link = open + target + "|" + strip(target.replace(/#.*$/, "")) + "]]"
      } else {
        link = open + target + "]]"
      }
    }
    if (end > src.length) {
      // never closed: not a link
      LINK_START.lastIndex = start + 1
      continue
    }
    out += strip(src.slice(last, start)) + link
    last = end
    LINK_START.lastIndex = end
  }
  return out + strip(src.slice(last))
}

const EmojiText = () => ({
  name: "EmojiText",
  textTransform: (_ctx: unknown, src: string) => removeColourSelectors(src),
})

export default EmojiText
