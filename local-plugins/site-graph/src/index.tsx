// The graph view: a copy of @quartz-community/graph 1.0.11 (MIT, Quartz
// Community; see LICENSE), plus the fixes of 1.1.1 and 1.1.2, with changes that make it usable for navigating:
//
// - note titles show from the start (upstream shows them only after zooming in),
// - the view zooms to fit the notes once they are laid out (double-click
//   refits), and a gentle pull keeps separate groups of notes together,
// - nodes are bigger and spaced so their titles don't overlap,
// - hovering a note dims the titles of unrelated notes,
// - clicking a note opens it without reloading the page,
// - the full graph is larger and says how to use it,
// - Quartz's "all tags" page is left out (it showed as an empty "#" node).
//
// The changes are marked "site:" in graph.client.ts. To compare with a newer
// upstream version: https://github.com/quartz-community/graph
import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"
import style from "./graph.css"
import script from "inline:./graph.client.ts"
import type { GraphConfig } from "./graphConfig"

export interface GraphOptions {
  localGraph?: Partial<GraphConfig>
  globalGraph?: Partial<GraphConfig>
}

const defaultOptions: Required<GraphOptions> = {
  localGraph: {
    drag: true,
    zoom: true,
    depth: 1,
    scale: 1,
    repelForce: 1,
    centerForce: 0.4,
    linkDistance: 55,
    fontSize: 0.7,
    opacityScale: 4.75,
    showTags: true,
    removeTags: [],
    focusOnHover: true,
    enableRadial: false,
    nodeSize: 1.4,
    gravity: 0.08,
    fit: true,
    maxFitZoom: 1.3,
  },
  globalGraph: {
    drag: true,
    zoom: true,
    depth: -1,
    scale: 1,
    repelForce: 1.2,
    centerForce: 0.2,
    linkDistance: 70,
    fontSize: 0.85,
    opacityScale: 4.75,
    showTags: true,
    removeTags: [],
    focusOnHover: true,
    enableRadial: false,
    nodeSize: 1.8,
    gravity: 0.06,
    fit: true,
    maxFitZoom: 1.6,
  },
}

export const Graph = ((userOpts?: Partial<GraphOptions>) => {
  const Component: QuartzComponent = ({ displayClass }: QuartzComponentProps) => {
    const localGraph = { ...defaultOptions.localGraph, ...userOpts?.localGraph }
    const globalGraph = { ...defaultOptions.globalGraph, ...userOpts?.globalGraph }
    const classes = ["graph", displayClass].filter(Boolean).join(" ")

    return (
      <div class={classes}>
        <h3>Graph View</h3>
        <div class="graph-outer">
          <div class="graph-container" data-cfg={JSON.stringify(localGraph)}></div>
          <button
            class="global-graph-icon"
            type="button"
            aria-label="Open the full graph"
            title="Open the full graph (Ctrl+G)"
          >
            <svg viewBox="0 0 55 55" fill="currentColor" aria-hidden="true">
              <path d="M49,0c-3.309,0-6,2.691-6,6c0,1.035,0.263,2.009,0.726,2.86l-9.829,9.829C32.542,17.634,30.846,17,29,17s-3.542,0.634-4.898,1.688l-7.669-7.669C16.785,10.424,17,9.74,17,9c0-2.206-1.794-4-4-4S9,6.794,9,9s1.794,4,4,4c0.74,0,1.424-0.215,2.019-0.567l7.669,7.669C21.634,21.458,21,23.154,21,25s0.634,3.542,1.688,4.897L10.024,42.562C8.958,41.595,7.549,41,6,41c-3.309,0-6,2.691-6,6s2.691,6,6,6s6-2.691,6-6c0-1.035-0.263-2.009-0.726-2.86l12.829-12.829c1.106,0.86,2.44,1.436,3.898,1.619v10.16c-2.833,0.478-5,2.942-5,5.91c0,3.309,2.691,6,6,6s6-2.691,6-6c0-2.967-2.167-5.431-5-5.91v-10.16c1.458-0.183,2.792-0.759,3.898-1.619l7.669,7.669C41.215,39.576,41,40.26,41,41c0,2.206,1.794,4,4,4s4-1.794,4-4s-1.794-4-4-4c-0.74,0-1.424,0.215-2.019,0.567l-7.669-7.669C36.366,28.542,37,26.846,37,25s-0.634-3.542-1.688-4.897l9.665-9.665C46.042,11.405,47.451,12,49,12c3.309,0,6-2.691,6-6S52.309,0,49,0z M11,9c0-1.103,0.897-2,2-2s2,0.897,2,2s-0.897,2-2,2S11,10.103,11,9z M6,51c-2.206,0-4-1.794-4-4s1.794-4,4-4s4,1.794,4,4S8.206,51,6,51z M33,49c0,2.206-1.794,4-4,4s-4-1.794-4-4s1.794-4,4-4S33,46.794,33,49z M29,31c-3.309,0-6-2.691-6-6s2.691-6,6-6s6,2.691,6,6S32.309,31,29,31z M47,41c0,1.103-0.897,2-2,2s-2-0.897-2-2s0.897-2,2-2S47,39.897,47,41z M49,10c-2.206,0-4-1.794-4-4s1.794-4,4-4s4,1.794,4,4S51.206,10,49,10z" />
            </svg>
          </button>
        </div>
        <div class="global-graph-outer">
          <div
            class="global-graph-container"
            role="dialog"
            aria-label="Graph of all notes"
            data-cfg={JSON.stringify(globalGraph)}
          ></div>
          <p class="global-graph-hint">
            Click a note to open it · drag to move · scroll to zoom · double-click to fit · Esc to
            close
          </p>
        </div>
      </div>
    )
  }

  Component.css = style
  Component.afterDOMLoaded = script
  return Component
}) satisfies QuartzComponentConstructor<Partial<GraphOptions> | undefined>
