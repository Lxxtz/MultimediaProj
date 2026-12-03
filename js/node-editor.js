(function (global) {
  "use strict";

  var Compiler = global.PageCraftNodeCompiler;
  var Media = global.PageCraftMedia;

  var dom = {};
  var initialized = false;
  var activeOp = null; // { mode: "node" | "pan" | "wire", ... }
  var pendingSocket = null; // { nodeId, portIdx, socketType } for click-to-wire
  var selectedNodeId = null;
  var livePreviewVisible = true;
  var livePreviewViewport = "desktop";
  var livePreviewZoomMode = "fit";
  var livePreviewWide = false;
  var livePreviewBehaviorCleanup = null;
  var livePreviewInteractiveCleanup = null;

  function getApp() {
    return global.PageCraftApp;
  }

  function getGraph() {
    var app = getApp();
    var st = app ? app.getState() : null;
    if (!st) return { nodes: [], links: [], panX: 40, panY: 40, zoom: 1 };
    if (!st.nodeGraph) {
      st.nodeGraph = { nodes: [], links: [], panX: 40, panY: 40, zoom: 1 };
    }
    return st.nodeGraph;
  }

  function generateId(prefix) {
    return (prefix || "n") + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function notifyGraphChanged(recordUndo, preSnapshot, onlyCssUpdate) {
    var app = getApp();
    if (!app) return;
    if (typeof app.applyCompiledNodeGraph === "function") {
      app.applyCompiledNodeGraph();
    }
    if (recordUndo) {
      app.pushHistory(preSnapshot);
    } else if (typeof app.saveOnly === "function") {
      app.saveOnly();
    }
    updateStatusBadge();
    renderLivePreview(Boolean(onlyCssUpdate));
  }

  function updateStatusBadge() {
    var app = getApp();
    if (!app || !dom.statusBadge) return;
    var compiled = Compiler.compileNodeGraph(getGraph(), app.getState().elements, { mode: "editor" });
    var nodesCount = getGraph().nodes.length;
    var linksCount = getGraph().links.length;
    dom.statusBadge.textContent =
      nodesCount + " nodes • " + linksCount + " wires • " +
      compiled.stats.cssRules + " CSS FX • " + compiled.stats.jsBehaviors + " JS triggers";
    if (dom.emptyHint) {
      dom.emptyHint.classList.toggle("hidden", nodesCount > 0);
    }
  }

  /* =========================================================================
     Palette & Quick Recipes
     ========================================================================= */
  function renderPalette(queryText) {
    if (!dom.paletteList) return;
    var query = String(queryText || "").trim().toLowerCase();
    dom.paletteList.innerHTML = "";

    var matchedRecipes = 0;
    if (dom.view) {
      dom.view.querySelectorAll("[data-node-recipe]").forEach(function (btn) {
        var text = (btn.textContent || "").toLowerCase();
        var key = (btn.dataset.nodeRecipe || "").toLowerCase();
        var hit = !query || text.indexOf(query) !== -1 || key.indexOf(query) !== -1;
        btn.classList.toggle("hidden", !hit);
        if (hit) matchedRecipes += 1;
      });
      var recBox = dom.view.querySelector(".ne-recipes-box");
      if (recBox) recBox.classList.toggle("hidden", matchedRecipes === 0);
    }

    var totalMatchedNodes = 0;
    var categories = ["target", "css", "trigger", "action"];
    categories.forEach(function (cat) {
      var meta = Compiler.CATEGORY_META[cat];
      var defs = Object.keys(Compiler.NODE_DEFINITIONS)
        .map(function (k) { return Compiler.NODE_DEFINITIONS[k]; })
        .filter(function (def) {
          if (def.category !== cat) return false;
          if (!query) return true;
          return (
            def.title.toLowerCase().indexOf(query) !== -1 ||
            def.desc.toLowerCase().indexOf(query) !== -1 ||
            def.type.toLowerCase().indexOf(query) !== -1 ||
            meta.label.toLowerCase().indexOf(query) !== -1
          );
        });

      if (!defs.length) return;
      totalMatchedNodes += defs.length;

      var sec = document.createElement("div");
      sec.className = "ne-cat-section";

      var title = document.createElement("div");
      title.className = "ne-cat-title";
      title.innerHTML =
        '<span class="ne-cat-dot" style="background:' + meta.color + ';"></span>' +
        '<span>' + Media.escapeHtml(meta.label) + "</span>";
      sec.appendChild(title);

      var itemsGrid = document.createElement("div");
      itemsGrid.className = "ne-palette-items";

      defs.forEach(function (def) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ne-palette-item";
        btn.draggable = true;
        btn.dataset.nodeType = def.type;
        btn.title = def.desc;
        btn.innerHTML =
          '<span class="ne-item-bar" style="background:' + meta.color + ';"></span>' +
          '<div class="ne-item-text">' +
            '<strong>' + Media.escapeHtml(def.title) + "</strong>" +
            '<small>' + Media.escapeHtml(def.desc) + "</small>" +
          "</div>";

        btn.addEventListener("click", function () {
          addNodeCentered(def.type);
        });
        btn.addEventListener("dragstart", function (e) {
          if (e.dataTransfer) {
            e.dataTransfer.setData("application/x-pagecraft-node", def.type);
            e.dataTransfer.effectAllowed = "copy";
          }
        });
        itemsGrid.appendChild(btn);
      });

      sec.appendChild(itemsGrid);
      dom.paletteList.appendChild(sec);
    });

    if (totalMatchedNodes === 0 && matchedRecipes === 0) {
      var emptyMsg = document.createElement("div");
      emptyMsg.className = "ne-search-empty";
      emptyMsg.textContent = "No nodes or recipes match \"" + queryText + "\"";
      dom.paletteList.appendChild(emptyMsg);
    }
  }

  function createNodeObject(type, x, y, paramOverrides) {
    var def = Compiler.NODE_DEFINITIONS[type];
    if (!def) return null;
    var params = Object.assign({}, def.defaults || {}, paramOverrides || {});

    // Auto-select first matching canvas element if creating an Element Target
    if (type === "target_element" && !params.elementId) {
      var elems = getApp() ? getApp().getState().elements : [];
      if (elems.length) params.elementId = elems[0].id;
    }

    return {
      id: generateId("node"),
      type: type,
      x: Math.round(x),
      y: Math.round(y),
      bypassed: false,
      params: params
    };
  }

  function findOrCreateDefaultTarget(refNode) {
    var g = getGraph();
    var target = g.nodes.find(function (n) { return n.type === "target_element" || n.type === "target_tag"; });
    if (target) return target;

    var app = getApp();
    var st = app ? app.getState() : null;
    var selectedId = st && st.selectedId;
    var tx = (refNode ? refNode.x : 100) + 330;
    var ty = refNode ? refNode.y : 90;

    if (selectedId) {
      target = createNodeObject("target_element", tx, ty, { elementId: selectedId });
    } else {
      target = createNodeObject("target_tag", tx, ty, { tagGroup: "*" });
    }
    if (target) g.nodes.push(target);
    return target;
  }

  function addNodeAt(type, x, y, paramOverrides) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var node = createNodeObject(type, x, y, paramOverrides);
    if (!node) return null;
    var g = getGraph();
    g.nodes.push(node);

    // Smart auto-wire so adding any CSS FX, Action, or Trigger gives instant feedback
    var def = Compiler.NODE_DEFINITIONS[type];
    var hasElems = app && app.getState().elements.length > 0;
    if (def && def.category === "css" && hasElems) {
      var tgt = findOrCreateDefaultTarget(node);
      if (tgt) {
        g.links.push({ id: generateId("lnk"), fromNode: node.id, fromPort: 0, toNode: tgt.id, toPort: 0 });
        app.showToast("Auto-wired " + def.title + " → Target");
      }
    } else if (def && def.category === "action" && hasElems) {
      var existingTrigger = null;
      for (var ti = g.nodes.length - 1; ti >= 0; ti--) {
        var tDef = Compiler.NODE_DEFINITIONS[g.nodes[ti].type];
        if (tDef && tDef.category === "trigger") {
          existingTrigger = g.nodes[ti];
          break;
        }
      }
      if (!existingTrigger) {
        existingTrigger = createNodeObject("js_on_click", node.x - 275, node.y, { preventDefault: true });
        g.nodes.push(existingTrigger);
      }
      g.links.push({ id: generateId("lnk"), fromNode: existingTrigger.id, fromPort: 0, toNode: node.id, toPort: 0 });
      var actTgt = findOrCreateDefaultTarget(node);
      if (actTgt) {
        g.links.push({ id: generateId("lnk"), fromNode: node.id, fromPort: 0, toNode: actTgt.id, toPort: 1 });
      }
      app.showToast("Auto-wired " + def.title + " with Trigger → Target");
    } else if (def && def.category === "trigger") {
      var unwiredAct = g.nodes.find(function (n) {
        var nd = Compiler.NODE_DEFINITIONS[n.type];
        return nd && nd.category === "action" && !g.links.some(function (l) { return l.toNode === n.id; });
      });
      if (unwiredAct) {
        g.links.push({ id: generateId("lnk"), fromNode: node.id, fromPort: 0, toNode: unwiredAct.id, toPort: 0 });
        app.showToast("Auto-wired Trigger → " + Compiler.NODE_DEFINITIONS[unwiredAct.type].title);
      }
    }

    selectedNodeId = node.id;
    renderGraph();
    notifyGraphChanged(true, pre);
    return node;
  }

  function addNodeCentered(type, paramOverrides) {
    var g = getGraph();
    var rect = dom.stage ? dom.stage.getBoundingClientRect() : { width: 800, height: 600 };
    var cx = (rect.width / 2 - g.panX) / g.zoom - 118;
    var cy = (rect.height / 2 - g.panY) / g.zoom - 80;
    var offset = (g.nodes.length % 5) * 28;
    return addNodeAt(type, cx + offset - 30, cy + offset - 30, paramOverrides);
  }

  function loadRecipe(recipeKey) {
    var app = getApp();
    if (!app) return;
    var pre = app.snapshotState();
    var g = getGraph();
    var elems = app.getState().elements || [];
    var firstBtn = elems.find(function (e) { return e.type === "button"; });
    var firstMedia = elems.find(function (e) { return e.type === "audio" || e.type === "video"; });
    var firstNav = elems.find(function (e) { return e.type === "navbar"; });
    var baseY = g.nodes.length ? 360 : 70;

    function linkNodes(fromNode, fromPort, toNode, toPort) {
      g.links.push({
        id: generateId("lnk"),
        fromNode: fromNode.id,
        fromPort: fromPort,
        toNode: toNode.id,
        toPort: toPort
      });
    }

    if (recipeKey === "glass_cards") {
      var glassFx = createNodeObject("css_glass_fx", 60, baseY, { tintColor: "#ffffff", alpha: 0.16, blur: 16, borderAlpha: 0.3, radius: 18 });
      var glassHover = createNodeObject("css_hover", 60, baseY + 280, { liftY: -6, scale: 1.03, glow: true, glowColor: "#38bdf8" });
      var glassTgt = createNodeObject("target_tag", 410, baseY + 130, { tagGroup: "shape" });
      g.nodes.push(glassFx, glassHover, glassTgt);
      linkNodes(glassFx, 0, glassTgt, 0);
      linkNodes(glassHover, 0, glassTgt, 0);
      app.showToast("Added Frosted Glass Cards recipe");
    } else if (recipeKey === "neon_cta") {
      var btnGrad = createNodeObject("css_gradient", 40, baseY, { color1: "#6366f1", color2: "#ec4899", angle: 120, applyTo: "background" });
      var btnClick = createNodeObject("js_on_click", 40, baseY + 240, { preventDefault: true });
      var btnBurst = createNodeObject("js_confetti_burst", 330, baseY + 240, { color: "#38bdf8", count: 16, spread: 90 });
      var ctaTgt = firstBtn
        ? createNodeObject("target_element", 650, baseY + 110, { elementId: firstBtn.id })
        : createNodeObject("target_tag", 650, baseY + 110, { tagGroup: "button" });
      g.nodes.push(btnGrad, btnClick, btnBurst, ctaTgt);
      linkNodes(btnGrad, 0, ctaTgt, 0);
      linkNodes(btnClick, 0, btnBurst, 0);
      linkNodes(btnBurst, 0, ctaTgt, 1);
      app.showToast("Added Gradient + Sparkle CTA recipe");
    } else if (recipeKey === "scroll_reveal") {
      var scrollTrig = createNodeObject("js_on_scroll_view", 40, baseY, { once: true });
      var burstAct = createNodeObject("js_animate_burst", 330, baseY, { effect: "bounce", duration: 600 });
      var counterAct = createNodeObject("js_counter_anim", 330, baseY + 200, { targetVal: 250, prefix: "$", suffix: "M", duration: 1000 });
      var revTgt = createNodeObject("target_tag", 660, baseY + 90, { tagGroup: "heading" });
      g.nodes.push(scrollTrig, burstAct, counterAct, revTgt);
      linkNodes(scrollTrig, 0, burstAct, 0);
      linkNodes(scrollTrig, 0, counterAct, 0);
      linkNodes(burstAct, 0, revTgt, 1);
      linkNodes(counterAct, 0, revTgt, 1);
      app.showToast("Added Scroll Reveal + Counter recipe");
    } else if (recipeKey === "clip_gallery") {
      var mask = createNodeObject("css_clip_mask", 60, baseY, { shape: "hexagon" });
      var clipHover = createNodeObject("css_hover", 60, baseY + 180, { scale: 1.05, liftY: -4, glow: true, glowColor: "#6366f1" });
      var clipTgt = createNodeObject("target_tag", 410, baseY + 80, { tagGroup: "image" });
      g.nodes.push(mask, clipHover, clipTgt);
      linkNodes(mask, 0, clipTgt, 0);
      linkNodes(clipHover, 0, clipTgt, 0);
      app.showToast("Added Geometric Masked Photos recipe");
    } else if (recipeKey === "elevated_cards") {
      var surf = createNodeObject("css_surface", 60, baseY, { bgColor: "#ffffff", elevation: "medium", radius: 6 });
      var hover = createNodeObject("css_hover", 60, baseY + 250, { liftY: -6, scale: 1.03, glow: false });
      var target = createNodeObject("target_tag", 410, baseY + 110, { tagGroup: "shape" });
      g.nodes.push(surf, hover, target);
      linkNodes(surf, 0, target, 0);
      linkNodes(hover, 0, target, 0);
      app.showToast("Added Elevated Cards + Hover recipe");
    } else if (recipeKey === "navbar_fx") {
      var navSurf = createNodeObject("css_surface", 40, baseY, { bgColor: "#141414", elevation: "medium", borderColor: "#333333", radius: 4, overrideText: true, textColor: "#f5f5f5" });
      var navClick = createNodeObject("js_on_click", 40, baseY + 280, { preventDefault: false });
      var navSub = createNodeObject("js_toggle_submenu", 320, baseY + 280, { mode: "toggle" });
      var navTgt = firstNav
        ? createNodeObject("target_element", 640, baseY + 120, { elementId: firstNav.id })
        : createNodeObject("target_tag", 640, baseY + 120, { tagGroup: "navbar" });
      g.nodes.push(navSurf, navClick, navSub, navTgt);
      linkNodes(navSurf, 0, navTgt, 0);
      linkNodes(navClick, 0, navSub, 0);
      linkNodes(navSub, 0, navTgt, 1);
      app.showToast("Added Navbar Submenu + Surface recipe");
    } else if (recipeKey === "hero_motion") {
      var heroGrad = createNodeObject("css_gradient", 40, baseY, { color1: "#141414", color2: "#737373", angle: 120, applyTo: "text" });
      var heroAnim = createNodeObject("css_keyframe_anim", 40, baseY + 220, { preset: "slideUp", duration: 0.9, infinite: false });
      var heroTgt = createNodeObject("target_tag", 390, baseY + 100, { tagGroup: "heading" });
      g.nodes.push(heroGrad, heroAnim, heroTgt);
      linkNodes(heroGrad, 0, heroTgt, 0);
      linkNodes(heroAnim, 0, heroTgt, 0);
      app.showToast("Added Hero Gradient + Entrance FX recipe");
    } else if (recipeKey === "theme_toggle") {
      var clickTrig = createNodeObject("js_on_click", 40, baseY, { preventDefault: true });
      var flipAct = createNodeObject("js_toggle_theme", 320, baseY, {
        darkBg: "#141414",
        darkText: "#f5f5f5",
        affectId: elems.find(function (e) { return e.type === "shape"; }) ? elems.find(function (e) { return e.type === "shape"; }).id : ""
      });
      var themeTgt = firstBtn
        ? createNodeObject("target_element", 640, baseY + 30, { elementId: firstBtn.id })
        : createNodeObject("target_tag", 640, baseY + 30, { tagGroup: "button" });
      g.nodes.push(clickTrig, flipAct, themeTgt);
      linkNodes(clickTrig, 0, flipAct, 0);
      linkNodes(flipAct, 0, themeTgt, 1);
      app.showToast("Added Click Button Flips Card Theme recipe");
    } else if (recipeKey === "btn_audio") {
      var click = createNodeObject("js_on_click", 40, baseY);
      var play = createNodeObject("js_media_toggle", 320, baseY, {
        mode: "toggle",
        affectId: firstMedia ? firstMedia.id : ""
      });
      var toast = createNodeObject("js_toast", 320, baseY + 185, {
        message: "Toggled media playback!",
        accent: "#262626"
      });
      var tgt = firstBtn
        ? createNodeObject("target_element", 640, baseY + 60, { elementId: firstBtn.id })
        : createNodeObject("target_tag", 640, baseY + 60, { tagGroup: "button" });
      g.nodes.push(click, play, toast, tgt);
      linkNodes(click, 0, play, 0);
      linkNodes(play, 1, toast, 0);
      linkNodes(play, 0, tgt, 1);
      linkNodes(toast, 0, tgt, 1);
      app.showToast("Added Button Plays Media + Toast recipe");
    } else if (recipeKey === "image_frame") {
      var frame = createNodeObject("css_border", 60, baseY, { width: 2, color: "#cccccc", radius: 6 });
      var shadow = createNodeObject("css_glow", 60, baseY + 210, { color: "#0a0a0a", spread: 24, intensity: 0.25 });
      var hoverImg = createNodeObject("css_hover", 60, baseY + 410, { scale: 1.03, glow: true, glowColor: "#525252" });
      var imgTarget = createNodeObject("target_tag", 410, baseY + 140, { tagGroup: "image" });
      g.nodes.push(frame, shadow, hoverImg, imgTarget);
      linkNodes(frame, 0, imgTarget, 0);
      linkNodes(shadow, 0, imgTarget, 0);
      linkNodes(hoverImg, 0, imgTarget, 0);
      app.showToast("Added Crisp Frame & Shadow Images recipe");
    }

    fitGraphToView();
    renderGraph();
    notifyGraphChanged(true, pre);
  }

  /* =========================================================================
     Transform, Render Nodes & Render Bezier Wires
     ========================================================================= */
  function applyWorldTransform() {
    var g = getGraph();
    if (!dom.world || !dom.stage) return;
    dom.world.style.transform = "translate(" + g.panX + "px, " + g.panY + "px) scale(" + g.zoom + ")";
    var minor = 24 * g.zoom;
    var major = 120 * g.zoom;
    dom.stage.style.backgroundPosition = g.panX + "px " + g.panY + "px";
    dom.stage.style.backgroundSize = minor + "px " + minor + "px, " + minor + "px " + minor + "px, " + major + "px " + major + "px, " + major + "px " + major + "px";
    if (dom.zoomLabel) {
      dom.zoomLabel.textContent = Math.round(g.zoom * 100) + "%";
    }
  }

  function fitGraphToView() {
    var g = getGraph();
    if (!g.nodes.length || !dom.stage) {
      g.panX = 40;
      g.panY = 40;
      g.zoom = 1;
      applyWorldTransform();
      return;
    }
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    g.nodes.forEach(function (n) {
      minX = Math.min(minX, n.x);
      minY = Math.min(minY, n.y);
      maxX = Math.max(maxX, n.x + 250);
      maxY = Math.max(maxY, n.y + 220);
    });
    var sw = dom.stage.clientWidth || 800;
    var sh = dom.stage.clientHeight || 600;
    var gw = Math.max(200, maxX - minX);
    var gh = Math.max(200, maxY - minY);
    g.zoom = clamp(Math.min((sw - 80) / gw, (sh - 80) / gh, 1.05), 0.45, 1.15);
    g.panX = Math.round((sw - gw * g.zoom) / 2 - minX * g.zoom);
    g.panY = Math.round((sh - gh * g.zoom) / 2 - minY * g.zoom);
    applyWorldTransform();
  }

  function buildElementPickerOptions(widget, currentId) {
    var elems = getApp() ? getApp().getState().elements : [];
    var filtered = widget.filterTypes
      ? elems.filter(function (e) { return widget.filterTypes.indexOf(e.type) !== -1; })
      : elems;
    var html = "";
    if (widget.allowSelf) {
      html += '<option value=""' + (!currentId ? " selected" : "") + ">Same Target (Triggered)</option>";
    } else if (!filtered.length) {
      html += '<option value="">(Add elements on Design Canvas first)</option>';
    }
    filtered.forEach(function (el, idx) {
      var label = (el.name || el.type) + " #" + (idx + 1);
      if (el.text) label += ": " + el.text.slice(0, 16);
      else if (el.title) label += ": " + el.title.slice(0, 16);
      else if (el.alt) label += ": " + el.alt.slice(0, 16);
      html += '<option value="' + Media.escapeAttr(el.id) + '"' + (currentId === el.id ? " selected" : "") + ">" + Media.escapeHtml(label) + "</option>";
    });
    return html;
  }

  function createWidgetControl(node, widget) {
    var nodeDef = Compiler.NODE_DEFINITIONS[node.type];
    var val = node.params[widget.key];
    var row = document.createElement("div");
    row.className = "ne-widget-row";

    if (widget.kind === "range") {
      var head = document.createElement("div");
      head.className = "ne-widget-head";
      var lbl = document.createElement("span");
      lbl.textContent = widget.label;
      var readout = document.createElement("span");
      readout.className = "ne-widget-val";
      readout.textContent = val + (widget.unit || "");
      head.appendChild(lbl);
      head.appendChild(readout);

      var input = document.createElement("input");
      input.type = "range";
      input.className = "ne-range";
      input.min = widget.min;
      input.max = widget.max;
      input.step = widget.step;
      input.value = val;

      var preSnap = null;
      input.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
        preSnap = getApp() ? getApp().snapshotState() : null;
      });
      input.addEventListener("input", function () {
        var num = Number(input.value);
        node.params[widget.key] = num;
        readout.textContent = num + (widget.unit || "");
        var cssOnly = Boolean(nodeDef && nodeDef.category === "css");
        notifyGraphChanged(false, null, cssOnly);
      });
      input.addEventListener("change", function () {
        notifyGraphChanged(true, preSnap);
        preSnap = null;
      });
      row.appendChild(head);
      row.appendChild(input);
    } else if (widget.kind === "color") {
      row.className = "ne-widget-inline";
      var clbl = document.createElement("span");
      clbl.textContent = widget.label;
      var cwrap = document.createElement("div");
      cwrap.className = "ne-color-wrap";
      var cinput = document.createElement("input");
      cinput.type = "color";
      cinput.value = /^#[0-9a-f]{6}$/i.test(val || "") ? val : "#525252";
      var chex = document.createElement("span");
      chex.className = "ne-widget-val";
      chex.textContent = cinput.value;

      var cPre = null;
      cinput.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
        cPre = getApp() ? getApp().snapshotState() : null;
      });
      cinput.addEventListener("input", function () {
        node.params[widget.key] = cinput.value;
        chex.textContent = cinput.value;
        var cssOnly = Boolean(nodeDef && nodeDef.category === "css");
        notifyGraphChanged(false, null, cssOnly);
      });
      cinput.addEventListener("change", function () {
        notifyGraphChanged(true, cPre);
        cPre = null;
      });
      cwrap.appendChild(cinput);
      cwrap.appendChild(chex);
      row.appendChild(clbl);
      row.appendChild(cwrap);
    } else if (widget.kind === "toggle") {
      row.className = "ne-widget-inline";
      var tlbl = document.createElement("label");
      tlbl.className = "ne-toggle-label";
      var chk = document.createElement("input");
      chk.type = "checkbox";
      chk.checked = Boolean(val);
      chk.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      chk.addEventListener("change", function () {
        var pre = getApp() ? getApp().snapshotState() : null;
        node.params[widget.key] = chk.checked;
        notifyGraphChanged(true, pre);
      });
      var tspan = document.createElement("span");
      tspan.textContent = widget.label;
      tlbl.appendChild(chk);
      tlbl.appendChild(tspan);
      row.appendChild(tlbl);
    } else if (widget.kind === "select" || widget.kind === "elementPicker") {
      var slbl = document.createElement("span");
      slbl.className = "ne-widget-label";
      slbl.textContent = widget.label;
      var sel = document.createElement("select");
      sel.className = "ne-select";
      if (widget.kind === "elementPicker") {
        sel.innerHTML = buildElementPickerOptions(widget, val);
      } else {
        (widget.options || []).forEach(function (opt) {
          var o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label;
          if (val === opt.value) o.selected = true;
          sel.appendChild(o);
        });
      }
      sel.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      sel.addEventListener("change", function () {
        var pre = getApp() ? getApp().snapshotState() : null;
        node.params[widget.key] = sel.value;
        if (nodeDef && nodeDef.category === "target") {
          renderGraph();
        }
        notifyGraphChanged(true, pre);
      });
      row.appendChild(slbl);
      row.appendChild(sel);
    } else if (widget.kind === "text") {
      var txtLbl = document.createElement("span");
      txtLbl.className = "ne-widget-label";
      txtLbl.textContent = widget.label;
      var txtInput = document.createElement("input");
      txtInput.type = "text";
      txtInput.className = "ne-text-input";
      txtInput.value = val || "";
      var tPre = null;
      txtInput.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
        tPre = getApp() ? getApp().snapshotState() : null;
      });
      txtInput.addEventListener("input", function () {
        node.params[widget.key] = txtInput.value;
        notifyGraphChanged(false, null, false);
      });
      txtInput.addEventListener("change", function () {
        node.params[widget.key] = txtInput.value;
        notifyGraphChanged(true, tPre);
        tPre = null;
      });
      row.appendChild(txtLbl);
      row.appendChild(txtInput);
    }

    return row;
  }

  function createNodeCardDom(node) {
    var def = Compiler.NODE_DEFINITIONS[node.type];
    if (!def) return null;
    var meta = Compiler.CATEGORY_META[def.category];

    var card = document.createElement("div");
    card.className = "ne-node-card" + (node.id === selectedNodeId ? " selected" : "") + (node.bypassed ? " bypassed" : "");
    card.dataset.nodeId = node.id;
    card.style.left = node.x + "px";
    card.style.top = node.y + "px";

    var header = document.createElement("div");
    header.className = "ne-node-header";
    header.style.borderTopColor = meta.color;
    header.innerHTML =
      '<div class="ne-node-title-wrap">' +
        '<span class="ne-node-dot" style="background:' + meta.color + ';"></span>' +
        '<span class="ne-node-title">' + Media.escapeHtml(def.title) + "</span>" +
        (node.bypassed ? '<span class="ne-muted-pill">Muted</span>' : "") +
      "</div>" +
      '<div class="ne-node-head-btns">' +
        '<button type="button" class="ne-head-btn" data-node-act="bypass" title="Bypass / Mute node">' + (node.bypassed ? "▶" : "⏸") + "</button>" +
        '<button type="button" class="ne-head-btn" data-node-act="del" title="Delete node">✕</button>' +
      "</div>";

    header.addEventListener("pointerdown", function (e) {
      var actBtn = e.target.closest("[data-node-act]");
      if (actBtn) {
        e.stopPropagation();
        var act = actBtn.dataset.nodeAct;
        if (act === "del") deleteNode(node.id);
        else if (act === "bypass") toggleBypassNode(node.id);
        return;
      }
      if (e.button !== 0) return;
      e.stopPropagation();
      closeGraphMenu();
      selectNode(node.id);
      activeOp = {
        mode: "node",
        nodeId: node.id,
        card: card,
        startX: node.x,
        startY: node.y,
        pointerX: e.clientX,
        pointerY: e.clientY,
        moved: false,
        preSnapshot: getApp() ? getApp().snapshotState() : null
      };
    });

    header.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      e.stopPropagation();
      selectNode(node.id);
      openNodeContextMenu(node, e.clientX, e.clientY);
    });

    card.appendChild(header);

    // Ports Area
    var portsWrap = document.createElement("div");
    portsWrap.className = "ne-ports-wrap";

    var inputsCol = document.createElement("div");
    inputsCol.className = "ne-ports-col inputs";
    (def.inputs || []).forEach(function (inp, idx) {
      var col = Compiler.SOCKET_COLORS[inp.type] || "#a3a3a3";
      var row = document.createElement("div");
      row.className = "ne-port-row input";
      row.innerHTML =
        '<span class="ne-socket" data-socket-dir="in" data-node-id="' + node.id + '" data-port-idx="' + idx + '" data-socket-type="' + inp.type + '" style="--sock-color:' + col + ';" title="Input: ' + Media.escapeAttr(inp.name) + ' (click to disconnect)"></span>' +
        '<span class="ne-port-label">' + Media.escapeHtml(inp.name) + "</span>";
      inputsCol.appendChild(row);
    });

    var outputsCol = document.createElement("div");
    outputsCol.className = "ne-ports-col outputs";
    (def.outputs || []).forEach(function (outp, idx) {
      var col = Compiler.SOCKET_COLORS[outp.type] || "#a3a3a3";
      var row = document.createElement("div");
      row.className = "ne-port-row output";
      row.innerHTML =
        '<span class="ne-port-label">' + Media.escapeHtml(outp.name) + "</span>" +
        '<span class="ne-socket" data-socket-dir="out" data-node-id="' + node.id + '" data-port-idx="' + idx + '" data-socket-type="' + outp.type + '" style="--sock-color:' + col + ';" title="Drag to connect ' + Media.escapeAttr(outp.name) + '"></span>';
      outputsCol.appendChild(row);
    });

    portsWrap.appendChild(inputsCol);
    portsWrap.appendChild(outputsCol);
    card.appendChild(portsWrap);

    // Inline Widgets + Target Match Pill & Quick Wire Buttons
    var g = getGraph();
    var isUnwiredFx = (def.category === "css" || def.category === "action") && !g.links.some(function (l) {
      return l.fromNode === node.id;
    });
    var hasWidgets = (def.widgets && def.widgets.length) || def.category === "target" || isUnwiredFx;
    if (hasWidgets) {
      var widgetsWrap = document.createElement("div");
      widgetsWrap.className = "ne-widgets-wrap";
      if (def.category === "target") {
        var matchCount = countMatchingElements(node);
        var pill = document.createElement("div");
        pill.className = "ne-match-pill" + (matchCount === 0 ? " empty" : "");
        pill.textContent = matchCount > 0
          ? ("✓ Matches " + matchCount + (matchCount === 1 ? " element" : " elements"))
          : "⚠ No matching elements on page";
        widgetsWrap.appendChild(pill);
      }
      (def.widgets || []).forEach(function (w) {
        widgetsWrap.appendChild(createWidgetControl(node, w));
      });
      if (isUnwiredFx) {
        var unwiredBar = document.createElement("div");
        unwiredBar.className = "ne-unwired-bar";
        var uTxt = document.createElement("span");
        uTxt.textContent = "Not wired to page yet";
        var uBtn = document.createElement("button");
        uBtn.type = "button";
        uBtn.className = "ne-wire-now-btn";
        uBtn.textContent = "Wire → Target";
        uBtn.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
        uBtn.addEventListener("click", function () {
          var app = getApp();
          var pre = app ? app.snapshotState() : null;
          var tgt = findOrCreateDefaultTarget(node);
          if (tgt) {
            var toPort = def.category === "css" ? 0 : 1;
            getGraph().links.push({ id: generateId("lnk"), fromNode: node.id, fromPort: 0, toNode: tgt.id, toPort: toPort });
            renderGraph();
            notifyGraphChanged(true, pre);
          }
        });
        unwiredBar.appendChild(uTxt);
        unwiredBar.appendChild(uBtn);
        widgetsWrap.appendChild(unwiredBar);
      }
      if (def.category === "target") {
        var qRow = document.createElement("div");
        qRow.className = "ne-target-quick-btns";
        var qCss = document.createElement("button");
        qCss.type = "button";
        qCss.className = "ne-target-quick-btn";
        qCss.textContent = "+ Add CSS FX";
        qCss.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
        qCss.addEventListener("click", function () { quickWireCssToTarget(node); });

        var qJs = document.createElement("button");
        qJs.type = "button";
        qJs.className = "ne-target-quick-btn";
        qJs.textContent = "+ Add JS Action";
        qJs.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
        qJs.addEventListener("click", function () { quickWireJsToTarget(node); });

        qRow.appendChild(qCss);
        qRow.appendChild(qJs);
        widgetsWrap.appendChild(qRow);
      }
      card.appendChild(widgetsWrap);
    }

    return card;
  }

  function countMatchingElements(targetNode) {
    var elems = getApp() ? getApp().getState().elements : [];
    if (targetNode.type === "target_element") {
      var id = targetNode.params && targetNode.params.elementId;
      return elems.filter(function (e) { return e.id === id; }).length;
    }
    if (targetNode.type === "target_tag") {
      var grp = (targetNode.params && targetNode.params.tagGroup) || "*";
      if (grp === "*") return elems.length;
      if (grp === "typography") {
        return elems.filter(function (e) { return e.type === "heading" || e.type === "text" || e.type === "quote"; }).length;
      }
      if (grp === "interactive") {
        return elems.filter(function (e) {
          return e.type === "navbar" || e.type === "dropdown" || e.type === "tabs" || e.type === "accordion" || e.type === "button";
        }).length;
      }
      return elems.filter(function (e) { return e.type === grp; }).length;
    }
    return 0;
  }

  function quickWireCssToTarget(targetNode) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var g = getGraph();
    var cssNode = createNodeObject("css_surface", targetNode.x - 280, targetNode.y - 30);
    g.nodes.push(cssNode);
    g.links.push({
      id: generateId("lnk"),
      fromNode: cssNode.id,
      fromPort: 0,
      toNode: targetNode.id,
      toPort: 0
    });
    selectedNodeId = cssNode.id;
    renderGraph();
    notifyGraphChanged(true, pre);
  }

  function quickWireJsToTarget(targetNode) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var g = getGraph();
    var trig = createNodeObject("js_on_click", targetNode.x - 540, targetNode.y + 80);
    var act = createNodeObject("js_animate_burst", targetNode.x - 280, targetNode.y + 80);
    g.nodes.push(trig, act);
    g.links.push(
      { id: generateId("lnk"), fromNode: trig.id, fromPort: 0, toNode: act.id, toPort: 0 },
      { id: generateId("lnk"), fromNode: act.id, fromPort: 0, toNode: targetNode.id, toPort: 1 }
    );
    selectedNodeId = act.id;
    renderGraph();
    notifyGraphChanged(true, pre);
  }

  function selectNode(nodeId) {
    selectedNodeId = nodeId;
    if (!dom.cardsLayer) return;
    dom.cardsLayer.querySelectorAll(".ne-node-card").forEach(function (c) {
      c.classList.toggle("selected", c.dataset.nodeId === nodeId);
    });
  }

  function deleteNode(nodeId) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var g = getGraph();
    g.nodes = g.nodes.filter(function (n) { return n.id !== nodeId; });
    g.links = g.links.filter(function (l) { return l.fromNode !== nodeId && l.toNode !== nodeId; });
    if (selectedNodeId === nodeId) selectedNodeId = null;
    renderGraph();
    notifyGraphChanged(true, pre);
  }

  function duplicateNode(nodeId) {
    var g = getGraph();
    var orig = g.nodes.find(function (n) { return n.id === nodeId; });
    if (!orig) return;
    addNodeAt(orig.type, orig.x + 36, orig.y + 36, JSON.parse(JSON.stringify(orig.params || {})));
  }

  function toggleBypassNode(nodeId) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var node = getGraph().nodes.find(function (n) { return n.id === nodeId; });
    if (!node) return;
    node.bypassed = !node.bypassed;
    renderGraph();
    notifyGraphChanged(true, pre);
  }

  function getSocketWorldPos(nodeId, dir, portIdx) {
    var g = getGraph();
    if (!dom.cardsLayer || !dom.world) return null;
    var sel = '.ne-socket[data-node-id="' + nodeId + '"][data-socket-dir="' + dir + '"][data-port-idx="' + portIdx + '"]';
    var sock = dom.cardsLayer.querySelector(sel);
    if (!sock) return null;
    var sr = sock.getBoundingClientRect();
    var wr = dom.world.getBoundingClientRect();
    return {
      x: (sr.left + sr.width / 2 - wr.left) / g.zoom,
      y: (sr.top + sr.height / 2 - wr.top) / g.zoom
    };
  }

  function makeBezierPath(x1, y1, x2, y2) {
    var dx = Math.max(52, Math.abs(x2 - x1) * 0.55);
    return "M " + x1 + " " + y1 + " C " + (x1 + dx) + " " + y1 + ", " + (x2 - dx) + " " + y2 + ", " + x2 + " " + y2;
  }

  function renderWires(tempWire) {
    if (!dom.wiresSvg) return;
    var g = getGraph();
    dom.wiresSvg.innerHTML = "";

    var nodeMap = {};
    g.nodes.forEach(function (n) { nodeMap[n.id] = n; });

    g.links.forEach(function (lnk) {
      var fromNode = nodeMap[lnk.fromNode];
      var toNode = nodeMap[lnk.toNode];
      if (!fromNode || !toNode) return;
      var p1 = getSocketWorldPos(lnk.fromNode, "out", lnk.fromPort);
      var p2 = getSocketWorldPos(lnk.toNode, "in", lnk.toPort);
      if (!p1 || !p2) return;

      var def = Compiler.NODE_DEFINITIONS[fromNode.type];
      var portDef = def && def.outputs && def.outputs[lnk.fromPort];
      var color = Compiler.SOCKET_COLORS[(portDef && portDef.type) || "style"] || "#d4d4d4";
      var d = makeBezierPath(p1.x, p1.y, p2.x, p2.y);

      var group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      group.setAttribute("class", "ne-wire-group" + (fromNode.bypassed || toNode.bypassed ? " bypassed" : ""));

      var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      path.setAttribute("stroke", color);
      path.setAttribute("class", "ne-wire-path");

      var hit = document.createElementNS("http://www.w3.org/2000/svg", "path");
      hit.setAttribute("d", d);
      hit.setAttribute("class", "ne-wire-hit");
      hit.addEventListener("click", function (e) {
        e.stopPropagation();
        removeLink(lnk.id);
      });
      hit.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        e.stopPropagation();
        removeLink(lnk.id);
      });

      group.appendChild(path);
      group.appendChild(hit);
      dom.wiresSvg.appendChild(group);
    });

    if (tempWire) {
      var tPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
      tPath.setAttribute("d", makeBezierPath(tempWire.x1, tempWire.y1, tempWire.x2, tempWire.y2));
      tPath.setAttribute("stroke", Compiler.SOCKET_COLORS[tempWire.socketType] || "#a3a3a3");
      tPath.setAttribute("class", "ne-wire-preview");
      dom.wiresSvg.appendChild(tPath);
    }
  }

  function removeLink(linkId) {
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    var g = getGraph();
    g.links = g.links.filter(function (l) { return l.id !== linkId; });
    renderWires();
    notifyGraphChanged(true, pre);
  }

  function renderGraph() {
    if (!dom.cardsLayer) return;
    var g = getGraph();

    // Clean orphaned links
    var nodeIds = {};
    g.nodes.forEach(function (n) { nodeIds[n.id] = true; });
    g.links = g.links.filter(function (l) { return nodeIds[l.fromNode] && nodeIds[l.toNode]; });

    applyWorldTransform();
    dom.cardsLayer.innerHTML = "";
    g.nodes.forEach(function (node) {
      var card = createNodeCardDom(node);
      if (card) dom.cardsLayer.appendChild(card);
    });

    updateStatusBadge();
    // Defer wire measurements slightly so layout is settled
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(function () { renderWires(); });
    } else {
      renderWires();
    }
  }

  /* =========================================================================
     Graph Right-Click "Add Node" & Node Menus
     ========================================================================= */
  function closeGraphMenu() {
    if (dom.graphMenu) {
      dom.graphMenu.classList.add("hidden");
      dom.graphMenu.innerHTML = "";
    }
  }

  function positionGraphMenu(clientX, clientY) {
    if (!dom.graphMenu) return;
    dom.graphMenu.classList.remove("hidden");
    dom.graphMenu.style.left = clientX + "px";
    dom.graphMenu.style.top = clientY + "px";
    var r = dom.graphMenu.getBoundingClientRect();
    var l = Math.min(clientX, Math.max(8, window.innerWidth - r.width - 8));
    var t = Math.min(clientY, Math.max(8, window.innerHeight - r.height - 8));
    dom.graphMenu.style.left = l + "px";
    dom.graphMenu.style.top = t + "px";
  }

  function openCanvasAddMenu(graphX, graphY, clientX, clientY) {
    if (!dom.graphMenu) return;
    dom.graphMenu.innerHTML = "";
    var hdr = document.createElement("div");
    hdr.className = "ctx-header";
    hdr.innerHTML = '<span class="ctx-title">Add Node</span><span class="ctx-dims">' + Math.round(graphX) + ", " + Math.round(graphY) + "</span>";
    dom.graphMenu.appendChild(hdr);

    ["target", "css", "trigger", "action"].forEach(function (cat) {
      var meta = Compiler.CATEGORY_META[cat];
      var lbl = document.createElement("div");
      lbl.className = "ctx-section-label";
      lbl.style.color = meta.color;
      lbl.textContent = meta.label;
      dom.graphMenu.appendChild(lbl);

      Object.keys(Compiler.NODE_DEFINITIONS).forEach(function (key) {
        var def = Compiler.NODE_DEFINITIONS[key];
        if (def.category !== cat) return;
        var item = document.createElement("button");
        item.type = "button";
        item.className = "ctx-item";
        item.textContent = def.title;
        item.addEventListener("click", function () {
          addNodeAt(def.type, graphX - 110, graphY - 40);
          closeGraphMenu();
        });
        dom.graphMenu.appendChild(item);
      });
    });

    positionGraphMenu(clientX, clientY);
  }

  function openNodeContextMenu(node, clientX, clientY) {
    if (!dom.graphMenu) return;
    var def = Compiler.NODE_DEFINITIONS[node.type];
    dom.graphMenu.innerHTML = "";
    var hdr = document.createElement("div");
    hdr.className = "ctx-header";
    hdr.innerHTML = '<span class="ctx-title">' + Media.escapeHtml(def ? def.title : node.type) + "</span>";
    dom.graphMenu.appendChild(hdr);

    [
      { label: node.bypassed ? "Enable Node" : "Mute / Bypass Node", fn: function () { toggleBypassNode(node.id); } },
      { label: "Duplicate Node", fn: function () { duplicateNode(node.id); } },
      { label: "Delete Node", danger: true, fn: function () { deleteNode(node.id); } }
    ].forEach(function (act) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ctx-item" + (act.danger ? " danger" : "");
      b.textContent = act.label;
      b.addEventListener("click", function () {
        act.fn();
        closeGraphMenu();
      });
      dom.graphMenu.appendChild(b);
    });

    positionGraphMenu(clientX, clientY);
  }

  function clearPendingWire() {
    pendingSocket = null;
    if (!dom.cardsLayer) return;
    dom.cardsLayer.querySelectorAll(".ne-socket.pending-source, .ne-socket.compatible").forEach(function (s) {
      s.classList.remove("pending-source");
      s.classList.remove("compatible");
    });
  }

  function createLinkBetween(fromNode, fromPort, toNode, toPort) {
    var g = getGraph();
    if (fromNode === toNode) return;
    var dup = g.links.some(function (l) {
      return l.fromNode === fromNode && l.fromPort === fromPort && l.toNode === toNode && l.toPort === toPort;
    });
    if (dup) return;
    var app = getApp();
    var pre = app ? app.snapshotState() : null;
    g.links.push({
      id: generateId("lnk"),
      fromNode: fromNode,
      fromPort: fromPort,
      toNode: toNode,
      toPort: toPort
    });
    notifyGraphChanged(true, pre);
  }

  function cleanupLivePreview() {
    if (livePreviewBehaviorCleanup) {
      livePreviewBehaviorCleanup();
      livePreviewBehaviorCleanup = null;
    }
    if (livePreviewInteractiveCleanup) {
      livePreviewInteractiveCleanup();
      livePreviewInteractiveCleanup = null;
    }
  }

  var lastPreviewSize = { width: 1120, height: 900 };

  function applyLivePreviewScale(previewW, previewH) {
    lastPreviewSize = { width: previewW, height: previewH };
    if (!dom.liveScaleWrap || !dom.liveCanvas) return 0;
    var scrollClientW = dom.liveScroll && dom.liveScroll.clientWidth ? dom.liveScroll.clientWidth : 0;
    var paneClientW = dom.livePane && dom.livePane.clientWidth ? dom.livePane.clientWidth - 22 : 0;
    var measuredW = scrollClientW > 40 ? scrollClientW - 22 : (paneClientW > 40 ? paneClientW - 22 : 390);
    var scale = livePreviewZoomMode === "fit"
      ? clamp(Math.min(1, measuredW / Math.max(320, previewW)), 0.24, 1)
      : clamp(Number(livePreviewZoomMode) || 0.5, 0.24, 1);
    dom.liveScaleWrap.style.transform = "none";
    dom.liveScaleWrap.style.width = Math.round(previewW * scale) + "px";
    dom.liveScaleWrap.style.height = Math.round(previewH * scale) + "px";
    dom.liveCanvas.style.transformOrigin = "top left";
    dom.liveCanvas.style.transform = "scale(" + scale + ")";
    var emptyHint = dom.liveCanvas.querySelector(".nlp-empty-hint");
    if (emptyHint) {
      emptyHint.style.fontSize = Math.round(14 / Math.max(0.24, scale)) + "px";
    }
    return scrollClientW;
  }

  function renderLivePreview(onlyCssUpdate) {
    var app = getApp();
    if (!app || !dom.livePane || !dom.liveCanvas) return;
    if (!livePreviewVisible || app.getState().workspaceMode !== "nodes") {
      cleanupLivePreview();
      return;
    }

    var st = app.getState();
    var LayoutAnim = global.PageCraftLayoutAnim;
    var previewW = st.page.width;
    var previewH = st.page.height;
    var previewElems = st.elements;

    if (livePreviewViewport === "mobile" && LayoutAnim) {
      var reflowed = LayoutAnim.reflowElementsToWidth(st.elements, st.page.width, 390, st.page.height);
      previewW = 390;
      previewH = reflowed.height;
      previewElems = reflowed.elements;
    }

    var compiled = Compiler.compileNodeGraph(getGraph(), previewElems, { mode: "editor", scopeId: "node-live-canvas" });
    var styleEl = document.getElementById("pagecraft-node-preview-css");
    if (!styleEl && document.head) {
      styleEl = document.createElement("style");
      styleEl.id = "pagecraft-node-preview-css";
      document.head.appendChild(styleEl);
    }
    if (styleEl) {
      styleEl.textContent = compiled.cssText || "";
    }
    if (dom.liveStats) {
      dom.liveStats.textContent =
        previewElems.length + " items • " + compiled.stats.cssRules + " CSS • " + compiled.stats.jsBehaviors + " JS";
    }

    if (onlyCssUpdate && previewElems.length > 0 && dom.liveCanvas.querySelector(".canvas-element")) {
      return;
    }

    cleanupLivePreview();
    if (dom.liveUrl) {
      dom.liveUrl.textContent = (st.page.title || "webpage").toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".html (" + previewW + "px)";
    }
    if (typeof app.renderPreviewIntoContainer === "function") {
      app.renderPreviewIntoContainer(dom.liveCanvas, previewW, previewH, st.page.background, previewElems);
    }

    if (!previewElems.length) {
      var emptyMsg = document.createElement("div");
      emptyMsg.className = "nlp-empty-hint";
      emptyMsg.innerHTML =
        "<strong>No webpage elements yet</strong>" +
        "<p>Add components or choose a starter template on the Design Canvas to preview live Node FX styling and interactive triggers here.</p>" +
        '<button type="button" class="btn btn-primary btn-sm" id="nlp-go-design">Back to Design Canvas</button>';
      dom.liveCanvas.appendChild(emptyMsg);
      var goBtn = emptyMsg.querySelector("#nlp-go-design");
      if (goBtn) {
        goBtn.addEventListener("click", function () {
          app.switchWorkspaceMode("design");
        });
      }
    }

    var rawClientW = applyLivePreviewScale(previewW, previewH);
    if (!rawClientW && typeof requestAnimationFrame === "function") {
      requestAnimationFrame(function () {
        applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
      });
    }

    if (LayoutAnim && LayoutAnim.attachInteractiveWidgets) {
      livePreviewInteractiveCleanup = LayoutAnim.attachInteractiveWidgets(dom.liveCanvas);
    }
    if (compiled.behaviors.length) {
      livePreviewBehaviorCleanup = Compiler.runBehaviors(compiled.behaviors, { isExport: false, scopeId: "node-live-canvas" });
    }
  }

  function toggleLivePreview(force) {
    livePreviewVisible = typeof force === "boolean" ? force : !livePreviewVisible;
    if (dom.livePane) dom.livePane.classList.toggle("hidden", !livePreviewVisible);
    if (dom.btnTogglePreview) dom.btnTogglePreview.classList.toggle("active", livePreviewVisible);
    if (livePreviewVisible) {
      renderLivePreview(false);
    } else {
      cleanupLivePreview();
    }
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(function () {
        renderWires();
        if (livePreviewVisible) {
          applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
        }
      });
    }
  }

  /* =========================================================================
     Initialization & Events
     ========================================================================= */
  function initNodeEditor() {
    if (initialized) return;
    initialized = true;

    dom.view = document.getElementById("node-editor-view");
    dom.nodeSidebar = document.getElementById("node-sidebar");
    dom.paletteSearch = document.getElementById("node-search");
    dom.paletteList = document.getElementById("node-palette-list");
    dom.stage = document.getElementById("node-graph-stage");
    dom.world = document.getElementById("node-graph-world");
    dom.wiresSvg = document.getElementById("node-wires-svg");
    dom.cardsLayer = document.getElementById("node-cards-layer");
    dom.emptyHint = document.getElementById("node-empty-hint");
    dom.statusBadge = document.getElementById("node-status-badge");
    dom.zoomLabel = document.getElementById("node-zoom-label");
    dom.graphMenu = document.getElementById("node-graph-menu");

    dom.btnTogglePreview = document.getElementById("node-toggle-preview");
    dom.livePane = document.getElementById("node-live-preview-pane");
    dom.liveScroll = document.getElementById("node-live-scroll");
    dom.liveScaleWrap = document.getElementById("node-live-scale-wrap");
    dom.liveCanvas = document.getElementById("node-live-canvas");
    dom.liveUrl = document.getElementById("node-live-url");
    dom.liveStats = document.getElementById("node-live-stats");
    dom.previewZoom = document.getElementById("node-preview-zoom");
    dom.previewWide = document.getElementById("node-preview-wide");

    if (!dom.view || !dom.stage) return;

    renderPalette("");

    if (dom.nodeSidebar) {
      dom.nodeSidebar.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      dom.nodeSidebar.addEventListener("wheel", function (e) { e.stopPropagation(); }, { passive: true });
    }
    if (dom.paletteSearch) {
      dom.paletteSearch.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      dom.paletteSearch.addEventListener("input", function () {
        renderPalette(dom.paletteSearch.value);
      });
    }

    document.querySelectorAll("[data-node-recipe]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        loadRecipe(btn.dataset.nodeRecipe);
      });
    });

    var btnZoomIn = document.getElementById("node-zoom-in");
    var btnZoomOut = document.getElementById("node-zoom-out");
    var btnFit = document.getElementById("node-zoom-fit");
    var btnAutoLayout = document.getElementById("node-auto-layout");
    var btnClear = document.getElementById("node-clear-graph");
    var btnApplyPreview = document.getElementById("node-apply-preview");

    if (btnAutoLayout) btnAutoLayout.addEventListener("click", function () {
      var g = getGraph();
      if (!g.nodes.length) return;
      var app = getApp();
      var pre = app ? app.snapshotState() : null;
      var cols = { trigger: [], middle: [], target: [] };
      g.nodes.forEach(function (n) {
        var def = Compiler.NODE_DEFINITIONS[n.type];
        var cat = def ? def.category : "css";
        if (cat === "trigger") cols.trigger.push(n);
        else if (cat === "target") cols.target.push(n);
        else cols.middle.push(n);
      });
      var hasTrig = cols.trigger.length > 0;
      var xCol = {
        trigger: 50,
        middle: hasTrig ? 340 : 60,
        target: hasTrig ? 650 : 380
      };
      ["trigger", "middle", "target"].forEach(function (key) {
        var curY = 56;
        cols[key].forEach(function (n) {
          n.x = xCol[key];
          n.y = curY;
          var def = Compiler.NODE_DEFINITIONS[n.type];
          var estH = 100 + ((def && def.widgets) ? def.widgets.length * 44 : 0);
          curY += Math.max(150, estH) + 26;
        });
      });
      fitGraphToView();
      renderGraph();
      notifyGraphChanged(true, pre);
      if (app) app.showToast("Auto-arranged node columns");
    });

    if (btnZoomIn) btnZoomIn.addEventListener("click", function () {
      var g = getGraph();
      g.zoom = clamp(Math.round((g.zoom + 0.1) * 100) / 100, 0.4, 1.8);
      applyWorldTransform();
    });
    if (btnZoomOut) btnZoomOut.addEventListener("click", function () {
      var g = getGraph();
      g.zoom = clamp(Math.round((g.zoom - 0.1) * 100) / 100, 0.4, 1.8);
      applyWorldTransform();
    });
    if (btnFit) btnFit.addEventListener("click", fitGraphToView);
    if (btnClear) btnClear.addEventListener("click", function () {
      var g = getGraph();
      if (!g.nodes.length) return;
      var app = getApp();
      var pre = app ? app.snapshotState() : null;
      g.nodes = [];
      g.links = [];
      selectedNodeId = null;
      renderGraph();
      notifyGraphChanged(true, pre);
      if (app) app.showToast("Cleared Node FX graph");
    });
    if (btnApplyPreview) btnApplyPreview.addEventListener("click", function () {
      var app = getApp();
      if (!app) return;
      app.applyCompiledNodeGraph();
      app.switchWorkspaceMode("design");
      app.togglePreviewMode(true);
    });

    if (dom.btnTogglePreview) {
      dom.btnTogglePreview.addEventListener("click", function () { toggleLivePreview(); });
    }
    var btnClosePreview = document.getElementById("node-preview-close");
    if (btnClosePreview) {
      btnClosePreview.addEventListener("click", function () { toggleLivePreview(false); });
    }
    var btnReplayPreview = document.getElementById("node-preview-replay");
    if (btnReplayPreview) {
      btnReplayPreview.addEventListener("click", function () { renderLivePreview(false); });
    }
    var vpSwitcher = document.getElementById("node-preview-vp");
    if (vpSwitcher) {
      vpSwitcher.querySelectorAll("[data-nlp-vp]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          livePreviewViewport = btn.dataset.nlpVp;
          vpSwitcher.querySelectorAll("[data-nlp-vp]").forEach(function (b) {
            b.classList.toggle("active", b === btn);
          });
          renderLivePreview(false);
        });
      });
    }
    if (dom.previewZoom) {
      dom.previewZoom.addEventListener("change", function () {
        livePreviewZoomMode = dom.previewZoom.value || "fit";
        applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
      });
    }
    if (dom.previewWide) {
      dom.previewWide.addEventListener("click", function () {
        livePreviewWide = !livePreviewWide;
        if (dom.livePane) dom.livePane.classList.toggle("wide", livePreviewWide);
        dom.previewWide.classList.toggle("active", livePreviewWide);
        if (typeof requestAnimationFrame === "function") {
          requestAnimationFrame(function () {
            renderWires();
            applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
          });
        } else {
          applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
        }
      });
    }

    var liveResizeTimer = null;
    window.addEventListener("resize", function () {
      var app = getApp();
      if (!livePreviewVisible || !app || app.getState().workspaceMode !== "nodes") return;
      clearTimeout(liveResizeTimer);
      liveResizeTimer = setTimeout(function () {
        applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
      }, 60);
    });

    // Drag-and-drop node from sidebar palette onto graph stage
    dom.stage.addEventListener("dragover", function (e) {
      e.preventDefault();
    });
    dom.stage.addEventListener("drop", function (e) {
      e.preventDefault();
      var nodeType = e.dataTransfer ? e.dataTransfer.getData("application/x-pagecraft-node") : "";
      if (!nodeType) return;
      var g = getGraph();
      var sr = dom.stage.getBoundingClientRect();
      var gx = (e.clientX - sr.left - g.panX) / g.zoom - 118;
      var gy = (e.clientY - sr.top - g.panY) / g.zoom - 40;
      addNodeAt(nodeType, gx, gy);
    });

    // Socket wiring & background panning (ignore clicks inside floating HUD, round + trigger, or showcase popover)
    dom.stage.addEventListener("pointerdown", function (e) {
      if (e.target && e.target.closest && e.target.closest("#node-sidebar, .node-sidebar, .round-add-trigger, .ne-top-hud, .ne-guide-bar, .ne-status-badge")) {
        return;
      }
      closeGraphMenu();

      var sock = e.target.closest(".ne-socket");
      if (sock) {
        e.stopPropagation();
        e.preventDefault();
        var dir = sock.dataset.socketDir;
        var nodeId = sock.dataset.nodeId;
        var portIdx = Number(sock.dataset.portIdx);
        var socketType = sock.dataset.socketType;

        if (dir === "in") {
          // Click-to-wire completion if an output socket is pending!
          if (pendingSocket && pendingSocket.socketType === socketType && pendingSocket.nodeId !== nodeId) {
            createLinkBetween(pendingSocket.nodeId, pendingSocket.portIdx, nodeId, portIdx);
            clearPendingWire();
            renderWires();
            return;
          }
          // Otherwise clicking an input socket disconnects its latest wire for fast rewiring
          clearPendingWire();
          var g = getGraph();
          for (var i = g.links.length - 1; i >= 0; i--) {
            if (g.links[i].toNode === nodeId && g.links[i].toPort === portIdx) {
              removeLink(g.links[i].id);
              break;
            }
          }
          return;
        }

        clearPendingWire();
        var startPos = getSocketWorldPos(nodeId, "out", portIdx);
        if (!startPos) return;

        // Highlight compatible input sockets
        dom.cardsLayer.querySelectorAll('.ne-socket[data-socket-dir="in"]').forEach(function (inp) {
          var canDrop = inp.dataset.socketType === socketType && inp.dataset.nodeId !== nodeId;
          inp.classList.toggle("compatible", canDrop);
        });

        activeOp = {
          mode: "wire",
          fromNode: nodeId,
          fromPort: portIdx,
          socketType: socketType,
          startClientX: e.clientX,
          startClientY: e.clientY,
          x1: startPos.x,
          y1: startPos.y,
          x2: startPos.x,
          y2: startPos.y
        };
        renderWires(activeOp);
        return;
      }

      clearPendingWire();

      if (e.target.closest(".ne-node-card") || e.target.closest(".ne-wire-hit")) {
        return;
      }

      if (e.button === 0 || e.button === 1) {
        e.preventDefault();
        selectNode(null);
        var graph = getGraph();
        activeOp = {
          mode: "pan",
          startPanX: graph.panX,
          startPanY: graph.panY,
          pointerX: e.clientX,
          pointerY: e.clientY
        };
      }
    });

    window.addEventListener("pointermove", function (e) {
      if (!activeOp) return;
      var g = getGraph();

      if (activeOp.mode === "node") {
        var dx = (e.clientX - activeOp.pointerX) / g.zoom;
        var dy = (e.clientY - activeOp.pointerY) / g.zoom;
        if (!activeOp.moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
        activeOp.moved = true;

        var node = g.nodes.find(function (n) { return n.id === activeOp.nodeId; });
        if (!node) return;
        node.x = Math.round(activeOp.startX + dx);
        node.y = Math.round(activeOp.startY + dy);
        activeOp.card.style.left = node.x + "px";
        activeOp.card.style.top = node.y + "px";
        renderWires();
      } else if (activeOp.mode === "pan") {
        g.panX = Math.round(activeOp.startPanX + (e.clientX - activeOp.pointerX));
        g.panY = Math.round(activeOp.startPanY + (e.clientY - activeOp.pointerY));
        applyWorldTransform();
      } else if (activeOp.mode === "wire") {
        var wr = dom.world.getBoundingClientRect();
        activeOp.x2 = (e.clientX - wr.left) / g.zoom;
        activeOp.y2 = (e.clientY - wr.top) / g.zoom;
        renderWires(activeOp);
      }
    });

    window.addEventListener("pointerup", function (e) {
      if (!activeOp) return;
      if (activeOp.mode === "node" && activeOp.moved) {
        var app = getApp();
        if (app) app.pushHistory(activeOp.preSnapshot);
      } else if (activeOp.mode === "wire") {
        var movedDist = Math.hypot(e.clientX - activeOp.startClientX, e.clientY - activeOp.startClientY);
        var dropSock = document.elementFromPoint(e.clientX, e.clientY);
        if (dropSock) dropSock = dropSock.closest(".ne-socket");
        if (
          dropSock &&
          dropSock.dataset.socketDir === "in" &&
          dropSock.dataset.socketType === activeOp.socketType &&
          dropSock.dataset.nodeId !== activeOp.fromNode
        ) {
          dom.cardsLayer.querySelectorAll(".ne-socket.compatible").forEach(function (inp) {
            inp.classList.remove("compatible");
          });
          createLinkBetween(activeOp.fromNode, activeOp.fromPort, dropSock.dataset.nodeId, Number(dropSock.dataset.portIdx));
        } else if (movedDist < 5) {
          // Click-to-wire mode: keep compatible highlights and mark source socket pending!
          pendingSocket = {
            nodeId: activeOp.fromNode,
            portIdx: activeOp.fromPort,
            socketType: activeOp.socketType
          };
          var outSock = dom.cardsLayer.querySelector(
            '.ne-socket[data-node-id="' + activeOp.fromNode + '"][data-socket-dir="out"][data-port-idx="' + activeOp.fromPort + '"]'
          );
          if (outSock) outSock.classList.add("pending-source");
        } else {
          dom.cardsLayer.querySelectorAll(".ne-socket.compatible").forEach(function (inp) {
            inp.classList.remove("compatible");
          });
        }
        renderWires();
      }
      activeOp = null;
    });

    dom.stage.addEventListener("wheel", function (e) {
      if (e.target && e.target.closest && e.target.closest("#node-sidebar, .node-sidebar, .round-add-trigger, .ne-top-hud")) {
        return;
      }
      e.preventDefault();
      var g = getGraph();
      var sr = dom.stage.getBoundingClientRect();
      var mx = e.clientX - sr.left;
      var my = e.clientY - sr.top;
      var prevZoom = g.zoom;
      var nextZoom = clamp(Math.round((prevZoom + (e.deltaY < 0 ? 0.08 : -0.08)) * 100) / 100, 0.4, 1.8);
      if (nextZoom === prevZoom) return;
      var wx = (mx - g.panX) / prevZoom;
      var wy = (my - g.panY) / prevZoom;
      g.zoom = nextZoom;
      g.panX = Math.round(mx - wx * nextZoom);
      g.panY = Math.round(my - wy * nextZoom);
      applyWorldTransform();
    }, { passive: false });

    dom.stage.addEventListener("contextmenu", function (e) {
      if (e.target && e.target.closest && e.target.closest("#node-sidebar, .node-sidebar, .round-add-trigger, .ne-top-hud, .ne-guide-bar, .ne-status-badge")) {
        return;
      }
      e.preventDefault();
      if (e.target.closest(".ne-node-card") || e.target.closest(".ne-wire-hit")) return;
      var g = getGraph();
      var sr = dom.stage.getBoundingClientRect();
      var gx = (e.clientX - sr.left - g.panX) / g.zoom;
      var gy = (e.clientY - sr.top - g.panY) / g.zoom;
      openCanvasAddMenu(gx, gy, e.clientX, e.clientY);
    });

    document.addEventListener("pointerdown", function (e) {
      if (dom.graphMenu && !dom.graphMenu.classList.contains("hidden") && !dom.graphMenu.contains(e.target)) {
        closeGraphMenu();
      }
    });

    renderGraph();
  }

  function focusOrCreateElementTarget(elementId) {
    initNodeEditor();
    var g = getGraph();
    var existing = g.nodes.find(function (n) {
      return n.type === "target_element" && n.params && n.params.elementId === elementId;
    });
    if (existing) {
      selectedNodeId = existing.id;
      renderGraph();
    } else {
      addNodeCentered("target_element", { elementId: elementId });
    }
  }

  global.PageCraftNodeEditor = {
    init: initNodeEditor,
    renderGraph: renderGraph,
    renderLivePreview: renderLivePreview,
    cleanupLivePreview: cleanupLivePreview,
    toggleLivePreview: toggleLivePreview,
    handleLayoutResize: function () {
      renderWires();
      if (livePreviewVisible) {
        applyLivePreviewScale(lastPreviewSize.width, lastPreviewSize.height);
      }
    },
    loadRecipe: loadRecipe,
    addNodeAt: addNodeAt,
    deleteSelectedNode: function () {
      if (selectedNodeId) deleteNode(selectedNodeId);
    },
    focusOrCreateElementTarget: focusOrCreateElementTarget,
    closeGraphMenu: closeGraphMenu
  };
})(window);
