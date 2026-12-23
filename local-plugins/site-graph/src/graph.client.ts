// @ts-nocheck
import { removeAllChildren, simplifySlug, resolveBasePath } from "@quartz-community/utils"
import { getCurrentGraphSlug } from "./currentSlug"
import { buildGraphData, contentBySlug } from "./graphData"
import { readGraphConfig } from "./graphConfig"
import { cssColorToRgb } from "./cssColor"

;(function () {
  function getSlugFromUrl() {
    return getCurrentGraphSlug()
  }

  function loadScript(src, integrity) {
    var existing = document.querySelector('script[src="' + src + '"]')
    if (existing) return Promise.resolve()
    return new Promise(function (resolve, reject) {
      var script = document.createElement("script")
      script.src = src
      script.integrity = integrity
      script.crossOrigin = "anonymous"
      script.onload = resolve
      script.onerror = reject
      document.head.appendChild(script)
    })
  }

  // d3 and PixiJS load when a graph is first drawn (a local graph scrolled into
  // view, or the global graph opened), not on every page load: on phones the
  // local graph sits below the article.
  var librariesPromise = null
  function loadLibraries() {
    if (!librariesPromise) {
      librariesPromise = Promise.all([
        // Exact versions (with their hashes), and PixiJS's minified build: the
        // unminified one is 2.5 MB of script to parse.
        loadScript(
          "https://cdn.jsdelivr.net/npm/d3@7.9.2/dist/d3.min.js",
          "sha384-LxfWGZyh6PaLjBRPf7NWiEYs9Mn0UQ6ZmqbLLZhxlOBBNWF2a2K0Pfc5efkrNnhQ",
        ),
        loadScript(
          "https://cdn.jsdelivr.net/npm/pixi.js@8.23.0/dist/pixi.min.js",
          "sha384-IGfYrdVH+mWT/lAfomOiw9gRIY0pOGCN3enQE3TBB6FWluTVVh4hlXDzNotZYUcv",
        ),
      ]).catch(function (err) {
        // Try again on the next render.
        librariesPromise = null
        throw err
      })
    }
    return librariesPromise
  }

  function showLoadError(container, message) {
    container.textContent = message || "Graph could not load. Check your network connection."
    container.style.display = "flex"
    container.style.alignItems = "center"
    container.style.justifyContent = "center"
    container.style.color = "var(--gray)"
    container.style.fontSize = "0.9rem"
  }

  initGraph()

  function initGraph() {
    // Set by renderGraph once the libraries have loaded.
    var d3
    var PIXI

    var localStorageKey = "graph-visited"

    function getVisited() {
      return new Set(JSON.parse(localStorage.getItem(localStorageKey) || "[]"))
    }

    function addToVisited(slug) {
      var visited = getVisited()
      visited.add(slug)
      localStorage.setItem(localStorageKey, JSON.stringify(Array.from(visited)))
    }

    // Resolves CSS color values containing calc()/var() that PixiJS cannot parse:
    // the browser's CSS engine evaluates the expression (see cssColor.ts).
    function resolveColor(value, fallback) {
      var resolved = cssColorToRgb(value)
      return resolved ? resolved.color : fallback
    }

    // Obsidian's graph takes its colours from hidden `.graph-view.color-*`
    // elements, styled by `--graph-node`, `--graph-line`… or by a theme's rules
    // on those classes. Read them the same way, so Obsidian themes (e.g. via
    // @quartz-themes/core) colour this graph as they colour Obsidian's. Without
    // such a theme, graph.scss gives these classes Quartz's palette.
    var GRAPH_COLOR_CLASSES = {
      node: "color-fill",
      focused: "color-fill-focused",
      tag: "color-fill-tag",
      line: "color-line",
      lineHighlight: "color-line-highlight",
      text: "color-text",
    }

    // Computed colours can be oklch(), color(srgb …) or color-mix() results, which
    // PixiJS can't parse: convert them to rgb() (see cssColor.ts).
    function parseRgb(value) {
      return cssColorToRgb(value)
    }

    function readGraphColors(container) {
      var holder = document.createElement("div")
      holder.setAttribute("aria-hidden", "true")
      holder.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden"
      var els = {}
      for (var key in GRAPH_COLOR_CLASSES) {
        var el = document.createElement("div")
        el.className = "graph-view " + GRAPH_COLOR_CLASSES[key]
        holder.appendChild(el)
        els[key] = el
      }
      container.appendChild(holder)
      var out = {}
      for (var key in els) {
        var cs = getComputedStyle(els[key])
        var c = parseRgb(cs.color)
        if (c) {
          var opacity = parseFloat(cs.opacity)
          if (!isNaN(opacity)) c.alpha *= opacity
        }
        out[key] = c
      }
      holder.remove()
      return out
    }

    async function renderGraph(graph, fullSlug, renderGeneration) {
      var slug = simplifySlug(fullSlug)
      if (slug === "") slug = "index"
      var visited = getVisited()
      removeAllChildren(graph)

      if (renderGeneration !== undefined && renderGeneration !== currentRenderGeneration) {
        console.log("[Graph] Stale render, skipping")
        return function () {}
      }

      try {
        await loadLibraries()
      } catch (err) {
        console.error("[Graph] Failed to load libraries:", err)
        showLoadError(graph)
        return function () {}
      }
      d3 = window.d3
      PIXI = window.PIXI
      // A navigation while the libraries loaded makes this render stale.
      if (renderGeneration !== undefined && renderGeneration !== currentRenderGeneration) {
        return function () {}
      }

      var config = readGraphConfig(JSON.parse(graph.dataset["cfg"] || "{}"))
      var enableDrag = config.drag
      var enableZoom = config.zoom
      var depth = config.depth
      var scale = config.scale
      var repelForce = config.repelForce
      var centerForce = config.centerForce
      var linkDistance = config.linkDistance
      var fontSize = config.fontSize
      var opacityScale = config.opacityScale
      var removeTags = config.removeTags
      var showTags = config.showTags
      var focusOnHover = config.focusOnHover
      var enableRadial = config.enableRadial
      // site: added options (see graphConfig.ts)
      var nodeSize = config.nodeSize
      var gravity = config.gravity
      var fitView = config.fit && config.zoom
      var maxFitZoom = config.maxFitZoom
      var isGlobal = !!graph.closest(".global-graph-outer")

      var data
      try {
        data = contentBySlug(await fetchData)
      } catch (err) {
        console.error("[Graph] Error loading data:", err)
        return function () {}
      }

      var width = graph.offsetWidth
      var height = Math.max(graph.offsetHeight, 250)

      var graphData = buildGraphData(data, slug, {
        depth: depth,
        showTags: showTags,
        removeTags: removeTags,
      })

      var nodes = []
      var nodeMap = new Map()
      graphData.nodes.forEach(function (n) {
        var node = {
          id: n.id,
          text: n.text,
          tags: n.tags,
          x: Math.random() * width - width / 2,
          y: Math.random() * height - height / 2,
          vx: 0,
          vy: 0,
        }
        nodes.push(node)
        nodeMap.set(n.id, node)
      })

      var graphLinks = graphData.links.map(function (link) {
        return { source: nodeMap.get(link.source), target: nodeMap.get(link.target) }
      })

      var degree = graphData.degree
      function nodeRadius(d) {
        // site: scaled by nodeSize, so nodes are easier to see and to hit
        return (2 + Math.sqrt(degree.get(d.id) || 0)) * nodeSize
      }

      var bodyFont =
        getComputedStyle(document.documentElement).getPropertyValue("--bodyFont").trim() ||
        "inherit"
      var light, nodeFill, focusedFill, tagStroke, lineColor, lineHighlight, labelColor, visitedFill
      // site: read again on a theme change, which recolours the graph in place (upstream drew
      // it again from scratch, so the layout jumped)
      function readColors() {
        var styles = getComputedStyle(document.documentElement)
        var secondary = resolveColor(styles.getPropertyValue("--secondary").trim(), "#c792ea")
        var tertiary = resolveColor(styles.getPropertyValue("--tertiary").trim(), "#82aaff")
        var gray = resolveColor(styles.getPropertyValue("--gray").trim(), "#6c6c6c")
        var lightgray = resolveColor(styles.getPropertyValue("--lightgray").trim(), "#d4d4d4")
        var dark = resolveColor(styles.getPropertyValue("--dark").trim(), "#1a1a1a")
        light = resolveColor(styles.getPropertyValue("--light").trim(), "#f5f5f5")

        var themed = readGraphColors(graph)
        var pick = function (key, fallback) {
          return themed[key] || { color: fallback, alpha: 1 }
        }
        nodeFill = pick("node", gray)
        focusedFill = pick("focused", secondary)
        tagStroke = pick("tag", tertiary)
        lineColor = pick("line", lightgray)
        lineHighlight = pick("lineHighlight", gray)
        labelColor = pick("text", dark)
        visitedFill = { color: tertiary, alpha: 1 }
      }
      readColors()

      var app = new PIXI.Application()
      try {
        await app.init({
          width: width,
          height: height,
          antialias: true,
          backgroundAlpha: 0,
          resolution: window.devicePixelRatio || 1,
          autoDensity: true,
          eventMode: "static",
          // Rendered on demand (see requestRender), not on every frame: a graph at
          // rest costs nothing.
          autoStart: false,
        })
      } catch (err) {
        // from upstream 1.1.2: a message rather than an empty box (e.g. no WebGL)
        console.error("[Graph] Could not start the renderer:", err)
        showLoadError(graph, "This browser can't draw the graph.")
        return function () {}
      }
      app.ticker.stop()
      // PixiJS's system ticker (pointer-over checks, the renderer's scheduled GC tasks) would
      // otherwise keep a requestAnimationFrame loop running for as long as a graph exists, idle
      // or not. It is advanced on the frames this graph renders instead (renderFrame).
      PIXI.Ticker.system.autoStart = false
      PIXI.Ticker.system.stop()

      graph.appendChild(app.canvas)

      var stage = new PIXI.Container()
      app.stage.addChild(stage)

      var simulation = d3
        .forceSimulation(nodes)
        .force("charge", d3.forceManyBody().strength(-100 * repelForce))
        .force("center", d3.forceCenter().strength(centerForce))
        .force("link", d3.forceLink(graphLinks).distance(linkDistance))
        // site: room around each node for its title (a circle, so only part of a long title's
        // width counts, or long titles would push everything far apart)
        .force(
          "collide",
          d3
            .forceCollide()
            .radius(function (d) {
              var fontPx = (fontSize * 15) / scale
              var halfTitle = (d.text || "").length * fontPx * 0.28
              return Math.max(nodeRadius(d) + fontPx, Math.min(halfTitle * 0.75, 110))
            })
            .iterations(3),
        )

      // site: a gentle pull to the centre, so groups of notes that don't link to each other
      // stay in view instead of drifting apart (forceCenter only moves their average)
      if (gravity > 0) {
        simulation.force("x", d3.forceX(0).strength(gravity))
        simulation.force("y", d3.forceY(0).strength(gravity))
      }

      if (enableRadial) {
        var radius = (Math.min(width, height) / 2) * 0.8
        simulation.force("radial", d3.forceRadial(radius).strength(0.2))
      }

      // All links are drawn as one path per state (two Graphics objects), not one
      // Graphics object per link, so a large graph is a couple of draw batches.
      var linkGfx = new PIXI.Graphics()
      var activeLinkGfx = new PIXI.Graphics()
      linkGfx.eventMode = "none"
      activeLinkGfx.eventMode = "none"
      var nodesContainer = new PIXI.Container()
      var labelsContainer = new PIXI.Container()
      labelsContainer.eventMode = "none"
      stage.addChild(linkGfx)
      stage.addChild(activeLinkGfx)
      stage.addChild(nodesContainer)
      stage.addChild(labelsContainer)

      var nodeRenderData = []
      var hoveredNodeId = null
      var hoveredNeighbours = new Set()
      var dragStartTime = 0
      var dragging = false
      var currentTransform = d3.zoomIdentity
      // Labels fade in when zoomed in (and show for the hovered node).
      // site: computed for the starting zoom too; upstream started at 0, so no title showed
      // until the reader zoomed.
      function labelOpacityAt(k) {
        return Math.min(Math.max((k * opacityScale - 1) / 3.75, 0), 1)
      }
      var zoomLabelOpacity = labelOpacityAt(1)
      // site: the view follows the layout (fit) until the reader zooms, pans or drags.
      var userMovedView = false

      function nodeColor(d) {
        var isCurrent = d.id === slug
        if (isCurrent) {
          return focusedFill
        } else if (d.id.startsWith("tags/")) {
          return tagStroke
        } else if (visited.has(d.id)) {
          return visitedFill
        } else {
          return nodeFill
        }
      }

      function paintNode(gfx, node) {
        var color = nodeColor(node)
        gfx.clear()
        gfx.circle(0, 0, nodeRadius(node))
        if (node.id.startsWith("tags/")) {
          gfx.fill({ color: light })
          gfx.stroke({ width: 2, color: color.color, alpha: color.alpha })
        } else {
          gfx.fill({ color: color.color, alpha: color.alpha })
        }
      }

      function recolor() {
        readColors()
        for (var i = 0; i < nodeRenderData.length; i++) {
          var n = nodeRenderData[i]
          paintNode(n.gfx, n.simulationData)
          if (n.label) n.label.style.fill = labelColor.color
        }
        requestRender()
      }

      // site: which title wins when two would overlap: the hovered note, then its neighbours,
      // then the current page, then the notes with the most links
      function labelPriority(d) {
        if (d.id === hoveredNodeId) return 3e6
        if (hoveredNodeId !== null && hoveredNeighbours.has(d.id))
          return 2e6 + (degree.get(d.id) || 0)
        if (d.id === slug) return 1e6
        return degree.get(d.id) || 0
      }

      var renderQueued = false
      var stopAnimation = false
      var resizeObserver = null
      var dispose = function () {
        stopAnimation = true
        if (resizeObserver) resizeObserver.disconnect()
        simulation.stop()
        try {
          app.destroy(true)
        } catch (_) {
          // PixiJS may throw if WebGL context was already lost.
        }
      }

      function requestRender() {
        if (renderQueued || stopAnimation) return
        // removed from the page (e.g. its content replaced) without a cleanup: stop for good
        if (!app.canvas.isConnected) {
          dispose()
          return
        }
        renderQueued = true
        requestAnimationFrame(renderFrame)
      }

      function updateHoverInfo(newHoveredId) {
        hoveredNodeId = newHoveredId
        hoveredNeighbours = new Set()
        if (newHoveredId !== null) {
          hoveredNeighbours.add(newHoveredId)
          for (var i = 0; i < graphLinks.length; i++) {
            var l = graphLinks[i]
            if (l.source.id === newHoveredId || l.target.id === newHoveredId) {
              hoveredNeighbours.add(l.source.id)
              hoveredNeighbours.add(l.target.id)
            }
          }
        }
        requestRender()
      }

      // Text is rasterised into its own texture, so labels are created only when
      // first shown, instead of one per node up front.
      function ensureLabel(nodeData) {
        if (nodeData.label) return nodeData.label
        var label = new PIXI.Text({
          text: nodeData.simulationData.text,
          style: {
            fontSize: fontSize * 15,
            fill: labelColor.color,
            fontFamily: bodyFont,
          },
          resolution: window.devicePixelRatio * 4,
        })
        label.anchor.set(0.5, 1.2)
        label.eventMode = "none"
        labelsContainer.addChild(label)
        nodeData.label = label
        return label
      }

      function drawLinks() {
        linkGfx.clear()
        activeLinkGfx.clear()
        var cx = width / 2
        var cy = height / 2
        var anyActive = false
        for (var i = 0; i < graphLinks.length; i++) {
          var l = graphLinks[i]
          var active =
            hoveredNodeId !== null &&
            (l.source.id === hoveredNodeId || l.target.id === hoveredNodeId)
          var g = active ? activeLinkGfx : linkGfx
          if (active) anyActive = true
          g.moveTo(l.source.x + cx, l.source.y + cy)
          g.lineTo(l.target.x + cx, l.target.y + cy)
        }
        var dim = hoveredNodeId !== null ? 0.2 : 1
        if (graphLinks.length > 0) {
          linkGfx.stroke({ width: 1, color: lineColor.color, alpha: dim * lineColor.alpha })
        }
        if (anyActive) {
          activeLinkGfx.stroke({
            width: 1,
            color: lineHighlight.color,
            alpha: lineHighlight.alpha,
          })
        }
      }

      function renderFrame(now) {
        renderQueued = false
        if (stopAnimation) return
        PIXI.Ticker.system.update(now)
        var cx = width / 2
        var cy = height / 2
        var k = currentTransform.k
        // Visible area, in graph coordinates, for culling labels.
        var minX = -currentTransform.x / k
        var minY = -currentTransform.y / k
        var maxX = minX + width / k
        var maxY = minY + height / k
        var defaultScale = 1 / scale
        var shown = []

        for (var i = 0; i < nodeRenderData.length; i++) {
          var n = nodeRenderData[i]
          var d = n.simulationData
          var x = d.x + cx
          var y = d.y + cy
          n.gfx.position.set(x, y)
          n.gfx.alpha =
            hoveredNodeId !== null && focusOnHover && !hoveredNeighbours.has(d.id) ? 0.2 : 1

          var isHovered = d.id === hoveredNodeId
          var labelAlpha = isHovered ? 1 : zoomLabelOpacity
          // site: while a note is hovered, its neighbours' titles show in full and the
          // others fade, so a crowded group can be read
          if (hoveredNodeId !== null && focusOnHover && !isHovered) {
            labelAlpha = hoveredNeighbours.has(d.id) ? 1 : Math.min(labelAlpha, 0.15)
          }
          var onScreen = x >= minX - 50 && x <= maxX + 50 && y >= minY - 20 && y <= maxY + 20
          if (labelAlpha > 0 && onScreen) {
            var label = ensureLabel(n)
            label.alpha = labelAlpha
            label.position.set(x, y)
            label.scale.set(isHovered ? defaultScale * 1.1 : defaultScale)
            shown.push({ n: n, priority: labelPriority(d) })
          } else if (n.label) {
            n.label.visible = false
          }
        }

        // site: titles never overlap. In priority order, a title shows only if its box is
        // clear of the ones already placed (a few pixels apart on screen).
        shown.sort(function (a, b) {
          return b.priority - a.priority
        })
        var placed = []
        var gap = 3 / k
        for (var j = 0; j < shown.length; j++) {
          var lbl = shown[j].n.label
          var w = lbl.width
          var h = lbl.height
          // anchor (0.5, 1.2): centred on the node, its bottom a fifth of its height above it
          var box = {
            l: lbl.x - w / 2 - gap,
            r: lbl.x + w / 2 + gap,
            t: lbl.y - h * 1.2 - gap,
            b: lbl.y - h * 0.2 + gap,
          }
          var clear = true
          for (var m = 0; m < placed.length && clear; m++) {
            var o = placed[m]
            if (box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t) clear = false
          }
          lbl.visible = clear
          if (clear) placed.push(box)
        }
        drawLinks()
        app.render()
      }

      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i]
        var gfx = new PIXI.Graphics()
        paintNode(gfx, node)

        gfx.eventMode = "static"
        gfx.cursor = "pointer"
        gfx.label = node.id

        ;(function (n) {
          gfx.on("pointerover", function () {
            if (!dragging) updateHoverInfo(n.id)
          })
          gfx.on("pointerleave", function () {
            if (!dragging) updateHoverInfo(null)
          })
        })(node)

        nodesContainer.addChild(gfx)
        nodeRenderData.push({ simulationData: node, gfx: gfx, label: null })
      }

      if (enableDrag) {
        var dragSubject = function (event) {
          var mouseX = (event.x - currentTransform.x) / currentTransform.k
          var mouseY = (event.y - currentTransform.y) / currentTransform.k

          for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i]
            var dx = mouseX - n.x - width / 2
            var dy = mouseY - n.y - height / 2
            var rad = nodeRadius(n) + 5
            if (dx * dx + dy * dy < rad * rad) {
              return n
            }
          }
          return null
        }

        var dragStarted = function (event) {
          if (!event.active) simulation.alphaTarget(1).restart()
          event.subject.fx = event.subject.x
          event.subject.fy = event.subject.y
          var mouseSimX = (event.x - currentTransform.x) / currentTransform.k - width / 2
          var mouseSimY = (event.y - currentTransform.y) / currentTransform.k - height / 2
          event.subject.__dragOffset = {
            x: mouseSimX - event.subject.x,
            y: mouseSimY - event.subject.y,
          }
          dragStartTime = Date.now()
          dragging = true
          // site: moving a node reheats the layout; don't reframe under the reader's pointer
          userMovedView = true
          updateHoverInfo(event.subject.id)
        }

        var dragDragged = function (event) {
          var mouseSimX = (event.x - currentTransform.x) / currentTransform.k - width / 2
          var mouseSimY = (event.y - currentTransform.y) / currentTransform.k - height / 2
          event.subject.fx = mouseSimX - event.subject.__dragOffset.x
          event.subject.fy = mouseSimY - event.subject.__dragOffset.y
        }

        var dragEnded = function (event) {
          if (!event.active) simulation.alphaTarget(0)
          event.subject.fx = null
          event.subject.fy = null
          dragging = false
          updateHoverInfo(null)

          if (Date.now() - dragStartTime < 500) {
            openNote(event.subject.id)
          }
        }

        var drag = d3
          .drag()
          .container(app.canvas)
          .subject(dragSubject)
          .on("start", dragStarted)
          .on("drag", dragDragged)
          .on("end", dragEnded)

        d3.select(app.canvas).call(drag)
      } else {
        for (var i = 0; i < nodeRenderData.length; i++) {
          ;(function (nodeData) {
            nodeData.gfx.on("click", function () {
              openNote(nodeData.simulationData.id)
            })
          })(nodeRenderData[i])
        }
      }

      var zoom = null
      if (enableZoom) {
        var zoomed = function (event) {
          // site: once the reader zooms or pans, the view stops following the layout
          if (event.sourceEvent) userMovedView = true
          currentTransform = event.transform
          stage.scale.set(currentTransform.k, currentTransform.k)
          stage.position.set(currentTransform.x, currentTransform.y)
          zoomLabelOpacity = labelOpacityAt(currentTransform.k)
          requestRender()
        }

        zoom = d3
          .zoom()
          .extent([
            [0, 0],
            [width, height],
          ])
          .scaleExtent([0.25, 4])
          .on("zoom", zoomed)

        d3.select(app.canvas).call(zoom)

        // site: double-click fits the whole graph again (instead of zooming in)
        if (fitView) {
          d3.select(app.canvas).on("dblclick.zoom", null)
          app.canvas.addEventListener("dblclick", function () {
            userMovedView = false
            fitToView(true)
          })
        }
      }

      // site: the zoom and position that show every node with its title, centred. Titles are
      // estimated (their width from their length), which is close enough for framing.
      function fitTransform() {
        if (nodes.length === 0) return null
        var fontPx = (fontSize * 15) / scale
        var minX = Infinity
        var minY = Infinity
        var maxX = -Infinity
        var maxY = -Infinity
        for (var i = 0; i < nodes.length; i++) {
          var n = nodes[i]
          var r = nodeRadius(n)
          var halfWidth = Math.max(r, (n.text || "").length * fontPx * 0.28)
          var x = n.x + width / 2
          var y = n.y + height / 2
          minX = Math.min(minX, x - halfWidth)
          maxX = Math.max(maxX, x + halfWidth)
          minY = Math.min(minY, y - r - fontPx * 1.5)
          maxY = Math.max(maxY, y + r)
        }
        var pad = 16
        var k = Math.min(
          (width - 2 * pad) / Math.max(maxX - minX, 1),
          (height - 2 * pad) / Math.max(maxY - minY, 1),
          maxFitZoom,
        )
        // Below this, titles are too small to read: show part of the graph instead.
        k = Math.max(k, 0.6)
        var midX = (minX + maxX) / 2
        var midY = (minY + maxY) / 2
        return d3.zoomIdentity.translate(width / 2 - k * midX, height / 2 - k * midY).scale(k)
      }

      function fitToView(animate) {
        if (!fitView || !zoom) return
        var transform = fitTransform()
        if (!transform) return
        var canvas = d3.select(app.canvas)
        if (animate) {
          canvas.transition().duration(400).call(zoom.transform, transform)
        } else {
          canvas.call(zoom.transform, transform)
        }
      }

      // site: open a note through Quartz's router (no page reload), closing the full graph
      function openNote(id) {
        var target = resolveBasePath(id)
        setTimeout(function () {
          if (isGlobal) hideGlobalGraph()
          if (typeof window.spaNavigate === "function") {
            window.spaNavigate(new URL(target, window.location.toString()))
          } else {
            window.location.href = target
          }
        }, 0)
      }

      // The simulation's timer runs until the layout settles (and again while a node is
      // dragged); a frame is rendered per tick, and on zoom or hover. At rest nothing runs.
      simulation.on("tick", function () {
        // site: keep the graph framed while it lays itself out
        if (!userMovedView) fitToView(false)
        requestRender()
      })
      simulation.restart()
      requestRender()

      // from upstream 1.1.1: the canvas follows its container's size, so resizing the window (or
      // turning a tablet) doesn't leave the graph at its first width
      resizeObserver = new ResizeObserver(function () {
        var newWidth = graph.offsetWidth
        var newHeight = Math.max(graph.offsetHeight, 250)
        if (newWidth === 0 || (newWidth === width && newHeight === height)) return
        width = newWidth
        height = newHeight
        app.renderer.resize(width, height)
        if (zoom) {
          zoom.extent([
            [0, 0],
            [width, height],
          ])
        }
        if (enableRadial) simulation.force("radial").radius((Math.min(width, height) / 2) * 0.8)
        // site: frame the graph again, unless the reader has moved it
        if (!userMovedView) fitToView(false)
        requestRender()
      })
      resizeObserver.observe(graph)
      dispose.recolor = recolor
      return dispose
    }

    var localCleanups = []
    var globalCleanups = []
    var currentRenderGeneration = 0

    function cleanupLocal() {
      for (var i = 0; i < localCleanups.length; i++) {
        localCleanups[i]()
      }
      localCleanups = []
    }

    function cleanupGlobal() {
      for (var i = 0; i < globalCleanups.length; i++) {
        globalCleanups[i]()
      }
      globalCleanups = []
    }

    var globalContainers = []
    var globalIcons = []
    var documentClickHandler = null
    var documentKeydownHandler = null
    var iconClickHandler = null

    function hideGlobalGraph() {
      cleanupGlobal()
      for (var i = 0; i < globalContainers.length; i++) {
        globalContainers[i].classList.remove("active")
        var sidebar = globalContainers[i].closest(".sidebar")
        if (sidebar) {
          sidebar.style.zIndex = ""
        }
      }
    }

    function anyGlobalGraphActive() {
      for (var i = 0; i < globalContainers.length; i++) {
        if (globalContainers[i].classList.contains("active")) {
          return true
        }
      }
      return false
    }

    function showGlobalGraph() {
      cleanupGlobal()
      var currentSlug = getSlugFromUrl()
      for (var i = 0; i < globalContainers.length; i++) {
        var container = globalContainers[i]
        container.classList.add("active")
        var sidebar = container.closest(".sidebar")
        if (sidebar) {
          sidebar.style.zIndex = "1"
        }

        var graphContainer = container.querySelector(".global-graph-container")
        if (graphContainer) {
          ;(function (gc) {
            renderGraph(gc, currentSlug, undefined)
              .then(function (cleanup) {
                globalCleanups.push(cleanup)
              })
              .catch(function (err) {
                console.error("[Graph] Global render error:", err)
              })
          })(graphContainer)
        }
      }
    }

    function toggleGlobalGraph() {
      if (anyGlobalGraphActive()) {
        hideGlobalGraph()
      } else {
        showGlobalGraph()
      }
    }

    function renderLocal() {
      cleanupLocal()
      var thisGeneration = ++currentRenderGeneration
      var slug = getSlugFromUrl()
      addToVisited(slug)

      function render(container) {
        renderGraph(container, slug, thisGeneration)
          .then(function (cleanup) {
            if (thisGeneration === currentRenderGeneration) {
              localCleanups.push(cleanup)
            } else {
              cleanup()
            }
          })
          .catch(function (err) {
            console.error("[Graph] Local render error:", err)
          })
      }

      // Drawn when about to scroll into view; a hidden graph (e.g. a sidebar a
      // layout hides) is never drawn.
      var observer = new IntersectionObserver(
        function (entries) {
          for (var i = 0; i < entries.length; i++) {
            if (!entries[i].isIntersecting) continue
            observer.unobserve(entries[i].target)
            render(entries[i].target)
          }
        },
        { rootMargin: "200px" },
      )
      localCleanups.push(function () {
        observer.disconnect()
      })
      var localContainers = document.querySelectorAll(".graph-container")
      for (var i = 0; i < localContainers.length; i++) {
        observer.observe(localContainers[i])
      }
    }

    function handleNav(e) {
      var slug = e.detail ? e.detail.url : getSlugFromUrl()
      addToVisited(simplifySlug(slug))

      renderLocal()

      globalContainers = Array.from(document.querySelectorAll(".global-graph-outer"))

      if (iconClickHandler) {
        for (var i = 0; i < globalIcons.length; i++) {
          globalIcons[i].removeEventListener("click", iconClickHandler)
        }
      }

      globalIcons = Array.from(document.querySelectorAll(".global-graph-icon"))
      iconClickHandler = function () {
        toggleGlobalGraph()
      }
      for (var i = 0; i < globalIcons.length; i++) {
        globalIcons[i].addEventListener("click", iconClickHandler)
      }

      if (documentClickHandler) {
        document.removeEventListener("click", documentClickHandler)
      }
      documentClickHandler = function (e) {
        if (anyGlobalGraphActive()) {
          var inContainer = e.target.closest(".global-graph-container")
          var inIcon = e.target.closest(".global-graph-icon")
          if (!inContainer && !inIcon) {
            hideGlobalGraph()
          }
        }
      }
      document.addEventListener("click", documentClickHandler)

      if (documentKeydownHandler) {
        document.removeEventListener("keydown", documentKeydownHandler)
      }
      documentKeydownHandler = function (e) {
        if (e.key === "Escape") {
          if (anyGlobalGraphActive()) {
            hideGlobalGraph()
          }
          return
        }

        if (e.key === "g" && (e.ctrlKey || e.metaKey) && !e.shiftKey) {
          e.preventDefault()
          toggleGlobalGraph()
        }
      }
      document.addEventListener("keydown", documentKeydownHandler)

      if (anyGlobalGraphActive()) {
        showGlobalGraph()
      }
    }

    // Draw once per page. This script draws the page it loads on itself, and Quartz then fires
    // `nav` for that same page (after every script registered its listener), which drew the
    // local graph a second time. Every navigation fires `prenav` first, which allows the next
    // draw; `render` (a page's content replaced in place, e.g. an encrypted page unlocked)
    // always redraws.
    var drawnForPage = false
    function handleNavOnce(e) {
      if (drawnForPage) return
      drawnForPage = true
      handleNav(e)
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () {
        handleNavOnce({ detail: { url: getSlugFromUrl() } })
      })
    } else {
      handleNavOnce({ detail: { url: getSlugFromUrl() } })
    }
    document.addEventListener("prenav", function () {
      drawnForPage = false
      cleanupLocal()
      cleanupGlobal()
    })
    document.addEventListener("nav", handleNavOnce)
    document.addEventListener("render", handleNav)

    // site: recolour the graphs already drawn instead of drawing them again
    function handleThemeChange() {
      var all = localCleanups.concat(globalCleanups)
      for (var i = 0; i < all.length; i++) {
        if (all[i].recolor) all[i].recolor()
      }
    }
    document.addEventListener("themechange", handleThemeChange)
  }
})()
