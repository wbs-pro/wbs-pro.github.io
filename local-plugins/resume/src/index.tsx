import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"
import script from "inline:./resume.client.ts"

// On the resume page (under the note's text): a download button, a link to
// the online version, and the PDF shown inline on wide screens.
//
// The resume is edited on Reactive Resume. The PDF itself is not in the
// repository: the deploy workflow (.github/workflows/deploy-site.yaml) copies
// the public PDF from Reactive Resume into the site at each build, as `pdf`.
// So it is missing in a local preview: resume.client.ts then hides the viewer
// and the PDF buttons and shows a note pointing to the online version.
export interface ResumeOptions {
  /** Page slugs this appears on. */
  pages: string[]
  /** Where the PDF is served on the site. */
  pdf: string
  /** The public online version (Reactive Resume link); empty = no button. */
  profileUrl: string
}

const defaults: ResumeOptions = {
  pages: ["resume"],
  pdf: "/resume.pdf",
  profileUrl: "",
}

export const Resume = ((userOpts?: Partial<ResumeOptions>) => {
  const opts = { ...defaults, ...userOpts }

  const Resume: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
    if (!opts.pages.includes(String(fileData.slug))) return null
    return (
      <section class="resume-file" aria-label="Resume file" data-pdf={opts.pdf}>
        <div class="resume-actions">
          <a class="resume-button primary" href={opts.pdf} download data-router-ignore>
            Download PDF
          </a>
          <a
            class="resume-button"
            href={opts.pdf}
            target="_blank"
            rel="noopener"
            data-router-ignore
          >
            Open in a new tab
          </a>
          {opts.profileUrl && (
            <a class="resume-button" href={opts.profileUrl} target="_blank" rel="noopener">
              Online version ↗
            </a>
          )}
        </div>
        <object
          class="resume-viewer"
          data={`${opts.pdf}#view=FitH`}
          type="application/pdf"
          aria-label="Resume (PDF)"
        >
          <p>
            This browser doesn't show PDFs inside a page: use <a href={opts.pdf}>Download PDF</a>
            or{" "}
            <a href={opts.pdf} target="_blank" rel="noopener">
              open it in a new tab
            </a>
            .
          </p>
        </object>
        <p class="resume-missing-note">
          The PDF isn't available here. The site copies it from Reactive Resume each time it is
          published, so a local preview doesn't have it.
          {opts.profileUrl && (
            <>
              {" "}
              Read the{" "}
              <a href={opts.profileUrl} target="_blank" rel="noopener">
                online version
              </a>
              .
            </>
          )}
        </p>
      </section>
    )
  }

  Resume.afterDOMLoaded = script
  Resume.css = `
.resume-file {
  margin: var(--space-6, 24px) 0 var(--space-8, 32px);
}

.resume-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2, 8px);
  margin-bottom: var(--space-4, 16px);
}

.resume-button {
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  height: var(--control-size, 2.25rem);
  padding: 0 var(--space-4, 16px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius-small, 6px);
  background-color: transparent;
  color: var(--darkgray);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.resume-button:hover {
  border-color: var(--secondary);
  background-color: var(--highlight);
  color: var(--dark);
}

.resume-button.primary {
  border-color: var(--secondary);
  background-color: var(--secondary);
  color: var(--light);
}

.resume-button.primary:hover {
  background-color: color-mix(in srgb, var(--secondary) 85%, var(--dark));
  color: var(--light);
}

.resume-viewer {
  display: block;
  width: 100%;
  height: min(80vh, 1100px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  background-color: var(--light);
}

.resume-missing-note {
  display: none;
  margin: 0;
  padding: var(--space-3, 12px) var(--space-4, 16px);
  border: 1px solid var(--lightgray);
  border-radius: var(--radius, 10px);
  color: var(--gray);
}

.resume-missing .resume-missing-note {
  display: block;
}

.resume-missing .resume-viewer,
.resume-missing .resume-actions a[data-router-ignore] {
  display: none;
}

/* Phones open PDFs in their own viewer: the buttons are enough there. */
@media (max-width: 800px) {
  .resume-viewer {
    display: none;
  }
}
`
  return Resume
}) satisfies QuartzComponentConstructor<Partial<ResumeOptions>>
