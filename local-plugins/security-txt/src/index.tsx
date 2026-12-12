// Writes /.well-known/security.txt (RFC 9116, https://securitytxt.org): where
// to report a security problem with this site. "Expires" is set to the build
// date plus validDays, so every build renews it; the deploy workflow also
// rebuilds the site weekly. GitHub Pages serves the file only because the
// workflow uploads hidden folders (include-hidden-files).
import fs from "node:fs/promises"
import path from "node:path"

interface Options {
  /** "https://…", "mailto:…": one Contact line each, in order of preference */
  contact: string[]
  preferredLanguages: string
  /** optional page describing how reports are handled */
  policy: string
  validDays: number
}

type Ctx = { argv: { output: string }; cfg: { configuration: { baseUrl?: string } } }

const SecurityTxt = (userOpts?: Partial<Options>) => {
  const opts: Options = {
    contact: [],
    preferredLanguages: "en",
    policy: "",
    validDays: 180,
    ...userOpts,
  }

  return {
    name: "SecurityTxt",
    async *emit(ctx: Ctx) {
      if (opts.contact.length === 0) return
      const expires = new Date(Date.now() + opts.validDays * 86_400_000)
      expires.setUTCHours(0, 0, 0, 0)
      const base = ctx.cfg.configuration.baseUrl
      const lines = [
        ...opts.contact.map((c) => `Contact: ${c}`),
        `Expires: ${expires.toISOString().replace(".000", "")}`,
        `Preferred-Languages: ${opts.preferredLanguages}`,
        ...(base ? [`Canonical: https://${base}/.well-known/security.txt`] : []),
        ...(opts.policy ? [`Policy: ${opts.policy}`] : []),
      ]
      const file = path.join(ctx.argv.output, ".well-known", "security.txt")
      await fs.mkdir(path.dirname(file), { recursive: true })
      await fs.writeFile(file, lines.join("\n") + "\n")
      yield file
    },
  }
}

export default SecurityTxt
