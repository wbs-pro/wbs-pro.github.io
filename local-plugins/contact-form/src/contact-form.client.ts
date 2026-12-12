// Sends the contact form without leaving the page. Without this script the
// form still works: the browser posts it and the service shows its own
// confirmation page.

const SENT = "Thanks, your message was sent. I'll reply by email."
const FAILED = "The message couldn't be sent. Please try again in a moment."

// Form services answer errors in different shapes; show theirs when there is one.
function errorText(body: unknown): string | null {
  if (!body || typeof body !== "object") return null
  const data = body as { errors?: { message?: string }[]; message?: string; error?: string }
  const first = data.errors?.find((e) => e.message)?.message
  return first ?? data.error ?? null
}

document.addEventListener("nav", () => {
  const form = document.querySelector<HTMLFormElement>("form.contact-form")
  if (!form || form.dataset.ready !== "true") return
  const status = form.querySelector<HTMLElement>(".contact-form-status")
  const button = form.querySelector<HTMLButtonElement>("button[type=submit]")

  const onSubmit = async (event: SubmitEvent) => {
    event.preventDefault()
    if (!status || !button) return
    button.disabled = true
    form.setAttribute("aria-busy", "true")
    status.dataset.state = "sending"
    status.textContent = "Sending…"
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) throw new Error(errorText(body) ?? FAILED)
      form.reset()
      status.dataset.state = "sent"
      status.textContent = SENT
    } catch (error) {
      status.dataset.state = "error"
      status.textContent = error instanceof Error && error.message ? error.message : FAILED
    } finally {
      button.disabled = false
      form.removeAttribute("aria-busy")
    }
  }

  form.addEventListener("submit", onSubmit)
  window.addCleanup(() => form.removeEventListener("submit", onSubmit))
})
