// security-txt/src/index.tsx
import fs from "node:fs/promises";
import path from "node:path";
var SecurityTxt = (userOpts) => {
  const opts = {
    contact: [],
    preferredLanguages: "en",
    policy: "",
    validDays: 180,
    ...userOpts
  };
  return {
    name: "SecurityTxt",
    async *emit(ctx) {
      if (opts.contact.length === 0) return;
      const expires = new Date(Date.now() + opts.validDays * 864e5);
      expires.setUTCHours(0, 0, 0, 0);
      const base = ctx.cfg.configuration.baseUrl;
      const lines = [
        ...opts.contact.map((c) => `Contact: ${c}`),
        `Expires: ${expires.toISOString().replace(".000", "")}`,
        `Preferred-Languages: ${opts.preferredLanguages}`,
        ...base ? [`Canonical: https://${base}/.well-known/security.txt`] : [],
        ...opts.policy ? [`Policy: ${opts.policy}`] : []
      ];
      const file = path.join(ctx.argv.output, ".well-known", "security.txt");
      await fs.mkdir(path.dirname(file), { recursive: true });
      await fs.writeFile(file, lines.join("\n") + "\n");
      yield file;
    }
  };
};
var index_default = SecurityTxt;
export {
  index_default as default
};
