import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"
import css from "./contact-form.css"
import script from "inline:./contact-form.client.ts"

// A contact form drawn by the site itself, shown under the text of the pages
// listed in `pages`. It sends to `action`, the address a form service gives
// you; nothing else here depends on the service, so changing service means
// changing `action` (and `hiddenFields` / `honeypot` if the new one needs
// them) in quartz.config.yaml.
//
//   Formspree:  action: https://formspree.io/f/<form id>   honeypot: _gotcha
//   Web3Forms:  action: https://api.web3forms.com/submit   honeypot: botcheck
//               hiddenFields: { access_key: <your access key> }
//
// Both keys above are public by design: they only allow sending a message.
export interface ContactFormOptions {
  /** Where the form is sent (the form service's endpoint). Empty = not set up yet. */
  action: string
  /** Page slugs the form appears on. */
  pages: string[]
  /** Name of the hidden trap field bots fill in and people don't. */
  honeypot: string
  /** Extra hidden fields some services need (e.g. an access key). */
  hiddenFields: Record<string, string>
}

const defaults: ContactFormOptions = {
  action: "",
  pages: ["contact"],
  honeypot: "_gotcha",
  hiddenFields: {},
}

export const ContactForm = ((userOpts?: Partial<ContactFormOptions>) => {
  const opts = { ...defaults, ...userOpts }

  const ContactForm: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    if (!opts.pages.includes(String(fileData.slug))) return null
    const ready = opts.action.startsWith("https://")

    return (
      <form
        class="contact-form"
        method="POST"
        action={ready ? opts.action : undefined}
        data-ready={ready ? "true" : "false"}
      >
        {Object.entries(opts.hiddenFields).map(([name, value]) => (
          <input type="hidden" name={name} value={value} />
        ))}
        <div class="contact-form-row">
          <label>
            <span>Name</span>
            <input type="text" name="name" autocomplete="name" required maxLength={100} />
          </label>
          <label>
            <span>Email</span>
            <input type="email" name="email" autocomplete="email" required maxLength={200} />
          </label>
        </div>
        <label>
          <span>Message</span>
          <textarea name="message" rows={7} required maxLength={5000} />
        </label>
        {/* Trap for bots: hidden from people and screen readers. */}
        <input
          class="contact-form-trap"
          type="text"
          name={opts.honeypot}
          tabIndex={-1}
          autocomplete="off"
          aria-hidden="true"
        />
        <div class="contact-form-actions">
          <button type="submit" disabled={!ready}>
            Send message
          </button>
          <p class="contact-form-status" role="status" aria-live="polite">
            {ready ? "" : "This form isn't connected yet (set its action in quartz.config.yaml)."}
          </p>
        </div>
      </form>
    )
  }

  ContactForm.css = css
  ContactForm.afterDOMLoaded = script
  return ContactForm
}) satisfies QuartzComponentConstructor<Partial<ContactFormOptions>>
