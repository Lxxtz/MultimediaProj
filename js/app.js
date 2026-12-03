(function (global) {
  "use strict";

  var Media = global.PageCraftMedia;
  var Catalog = global.PageCraftCatalog;
  var LayoutAnim = global.PageCraftLayoutAnim;
  var NodeCompiler = global.PageCraftNodeCompiler;
  var STORAGE_KEY = "pagecraft_project_v1";
  var MAX_HISTORY = 50;
  var activeBehaviorCleanup = null;
  var activeInteractiveCleanup = null;
  var sidebarCollapsedBeforePreview = null;

  var state = {
    page: {
      title: "Untitled Webpage",
      width: 1120,
      height: 760,
      background: "#ffffff",
      stageBackground: "#0d0d0d",
      fontFamily: "system-ui, -apple-system, sans-serif",
      showGrid: true,
      gridSize: 24
    },
    elements: [],
    nodeGraph: {
      nodes: [],
      links: [],
      panX: 40,
      panY: 40,
      zoom: 1
    },
    workspaceMode: "design",
    selectedId: null,
    editingId: null,
    zoom: 1,
    snapEnabled: true,
    autoAlignResponsive: true,
    previewMode: false,
    clipboard: null,
    cascadeOffset: 0,
    viewportCache: {},
    history: {
      past: [],
      future: []
    }
  };

  // DOM References
  var dom = {};

  function cacheDom() {
    dom.sidebar = document.getElementById("sidebar");
    dom.nodeSidebar = document.getElementById("node-sidebar");
    dom.designEditorView = document.getElementById("design-editor-view");
    dom.nodeEditorView = document.getElementById("node-editor-view");
    dom.workspaceModeTabs = document.getElementById("workspace-mode-tabs");
    dom.btnToggleSidebar = document.getElementById("btn-toggle-sidebar");
    dom.btnDesignLauncher = document.getElementById("btn-design-launcher");
    dom.btnNodeLauncher = document.getElementById("btn-node-launcher");
    dom.pageTitleInput = document.getElementById("page-title-input");
    dom.btnUndo = document.getElementById("btn-undo");
    dom.btnRedo = document.getElementById("btn-redo");
    dom.viewportPresets = document.getElementById("viewport-presets");
    dom.btnZoomOut = document.getElementById("btn-zoom-out");
    dom.btnZoomIn = document.getElementById("btn-zoom-in");
    dom.btnZoomFit = document.getElementById("btn-zoom-fit");
    dom.btnSnapToggle = document.getElementById("btn-snap-toggle");
    dom.btnAutoAlign = document.getElementById("btn-auto-align");
    dom.btnPlayAnims = document.getElementById("btn-play-anims");
    dom.btnTemplates = document.getElementById("btn-templates");
    dom.btnClear = document.getElementById("btn-clear");
    dom.btnPreview = document.getElementById("btn-preview");
    dom.btnExport = document.getElementById("btn-export");
    dom.btnShortcuts = document.getElementById("btn-shortcuts");
    dom.btnExitPreview = document.getElementById("btn-exit-preview");
    dom.previewExitBar = document.getElementById("preview-exit-bar");
    dom.stageHint = document.getElementById("stage-hint");
    dom.btnTouchMenu = document.getElementById("btn-touch-menu");
    dom.selectionInspectorBar = document.getElementById("selection-inspector-bar");
    dom.sibX = document.getElementById("sib-x");
    dom.sibY = document.getElementById("sib-y");
    dom.sibW = document.getElementById("sib-w");
    dom.sibH = document.getElementById("sib-h");
    dom.sibRot = document.getElementById("sib-rot");
    dom.sidebarResizer = document.getElementById("sidebar-resizer");
    dom.nodeSidebarResizer = document.getElementById("node-sidebar-resizer");
    dom.nodePreviewResizer = document.getElementById("node-preview-resizer");
    dom.nodeLivePane = document.getElementById("node-live-preview-pane");

    dom.sidebarTabs = document.querySelectorAll(".sidebar-tab");
    dom.sidebarPanels = document.querySelectorAll(".sidebar-panel");
    dom.componentSearch = document.getElementById("component-search");
    dom.componentPalette = document.getElementById("component-palette");
    dom.layersList = document.getElementById("layers-list");
    dom.layerCountBadge = document.getElementById("layer-count-badge");

    dom.pageWidthInput = document.getElementById("page-width-input");
    dom.pageHeightInput = document.getElementById("page-height-input");
    dom.pageBgColor = document.getElementById("page-bg-color");
    dom.pageBgText = document.getElementById("page-bg-text");
    dom.pageBgPresets = document.getElementById("page-bg-presets");
    dom.pageShowGrid = document.getElementById("page-show-grid");
    dom.pageGridSize = document.getElementById("page-grid-size");
    dom.pageAutoAlign = document.getElementById("page-auto-align");
    dom.pageFontFamily = document.getElementById("page-font-family");
    dom.pageStageBg = document.getElementById("page-stage-bg");
    dom.btnAutoAlignNow = document.getElementById("btn-auto-align-now");
    dom.btnSnapAllGrid = document.getElementById("btn-snap-all-grid");
    dom.btnTidyStack = document.getElementById("btn-tidy-stack");
    dom.btnEmptyTemplates = document.getElementById("btn-empty-templates");

    dom.stageScroll = document.getElementById("stage-scroll");
    dom.canvasZoomWrap = document.getElementById("canvas-zoom-wrap");
    dom.canvas = document.getElementById("webpage-canvas");
    dom.canvasElements = document.getElementById("canvas-elements");
    dom.snapGuidesLayer = document.getElementById("snap-guides-layer");
    dom.selectionHud = document.getElementById("selection-hud");
    dom.emptyCanvasState = document.getElementById("empty-canvas-state");
    dom.canvasHeightResizer = document.getElementById("canvas-height-resizer");
    dom.canvasSizeReadout = document.getElementById("canvas-size-readout");

    dom.contextMenu = document.getElementById("context-menu");
    dom.hiddenFileInput = document.getElementById("hidden-file-input");

    dom.modalBackdrop = document.getElementById("modal-backdrop");
    dom.modalCard = document.getElementById("modal-card");
    dom.modalTitle = document.getElementById("modal-title");
    dom.modalBody = document.getElementById("modal-body");
    dom.modalFooter = document.getElementById("modal-footer");
    dom.modalClose = document.getElementById("modal-close");
    dom.toastContainer = document.getElementById("toast-container");
  }

  /* =========================================================================
     History & Persistence
     ========================================================================= */
  function snapshotState() {
    return JSON.stringify({
      page: state.page,
      elements: state.elements,
      nodeGraph: state.nodeGraph
    });
  }

  function pushHistory(previousSnapshot, keepViewportCache) {
    var snap = previousSnapshot || snapshotState();
    var past = state.history.past;
    if (past.length && past[past.length - 1] === snap) return;
    past.push(snap);
    if (past.length > MAX_HISTORY) past.shift();
    state.history.future = [];
    if (!keepViewportCache) {
      state.viewportCache = {};
    }
    updateHistoryButtons();
    saveToStorage();
  }

  function undo() {
    if (!state.history.past.length) return;
    var current = snapshotState();
    state.history.future.push(current);
    var prev = JSON.parse(state.history.past.pop());
    state.page = prev.page;
    state.elements = prev.elements;
    if (prev.nodeGraph) state.nodeGraph = prev.nodeGraph;
    if (!getElementById(state.selectedId)) state.selectedId = null;
    state.editingId = null;
    renderAll();
    updateHistoryButtons();
    saveToStorage();
    showToast("Undid last change");
  }

  function redo() {
    if (!state.history.future.length) return;
    var current = snapshotState();
    state.history.past.push(current);
    var next = JSON.parse(state.history.future.pop());
    state.page = next.page;
    state.elements = next.elements;
    if (next.nodeGraph) state.nodeGraph = next.nodeGraph;
    if (!getElementById(state.selectedId)) state.selectedId = null;
    state.editingId = null;
    renderAll();
    updateHistoryButtons();
    saveToStorage();
    showToast("Redid change");
  }

  function updateHistoryButtons() {
    dom.btnUndo.disabled = state.history.past.length === 0;
    dom.btnRedo.disabled = state.history.future.length === 0;
  }

  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, snapshotState());
    } catch (err) {
      // Ignore quota exceeded errors when large embedded media files are used
    }
  }

  function loadFromStorage() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.page && Array.isArray(parsed.elements)) {
        state.page = Object.assign({}, state.page, parsed.page);
        state.elements = parsed.elements;
        if (parsed.nodeGraph && Array.isArray(parsed.nodeGraph.nodes)) {
          state.nodeGraph = Object.assign({ nodes: [], links: [], panX: 40, panY: 40, zoom: 1 }, parsed.nodeGraph);
        }
        return true;
      }
    } catch (err) {
      return false;
    }
    return false;
  }

  /* =========================================================================
     Helpers
     ========================================================================= */
  function getElementById(id) {
    if (!id) return null;
    for (var i = 0; i < state.elements.length; i++) {
      if (state.elements[i].id === id) return state.elements[i];
    }
    return null;
  }

  function getElementIndex(id) {
    for (var i = 0; i < state.elements.length; i++) {
      if (state.elements[i].id === id) return i;
    }
    return -1;
  }

  function cloneElement(el) {
    return JSON.parse(JSON.stringify(el));
  }

  function showToast(message) {
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 2400);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /* =========================================================================
     Sidebar Palette & Tabs
     ========================================================================= */
  function renderPalette(filterText) {
    var query = String(filterText || "").trim().toLowerCase();
    var groups = [
      { key: "multimedia", title: "Multimedia" },
      { key: "interactive", title: "Interactive UI" },
      { key: "typography", title: "Typography" },
      { key: "layout", title: "Layout & Shapes" }
    ];

    dom.componentPalette.innerHTML = "";
    groups.forEach(function (group) {
      var items = Catalog.COMPONENT_CATALOG.filter(function (item) {
        if (item.group !== group.key) return false;
        if (!query) return true;
        return (
          item.label.toLowerCase().indexOf(query) !== -1 ||
          item.sub.toLowerCase().indexOf(query) !== -1 ||
          item.type.toLowerCase().indexOf(query) !== -1
        );
      });
      if (!items.length) return;

      var section = document.createElement("section");
      var heading = document.createElement("h4");
      heading.className = "palette-category-title";
      heading.textContent = group.title;
      section.appendChild(heading);

      var grid = document.createElement("div");
      grid.className = "palette-grid";

      items.forEach(function (item) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "palette-item";
        btn.draggable = true;
        btn.dataset.type = item.type;
        btn.dataset.group = item.group;
        btn.title = "Click or drag to add " + item.label;
        btn.innerHTML =
          '<span class="palette-icon">' + item.icon + '</span>' +
          '<span class="palette-meta">' +
            '<span class="palette-label">' + Media.escapeHtml(item.label) + '</span>' +
            '<span class="palette-sub">' + Media.escapeHtml(item.sub) + '</span>' +
          '</span>' +
          '<span class="palette-add" aria-hidden="true">+</span>';

        btn.addEventListener("click", function () {
          addElementCentered(item.type);
        });

        btn.addEventListener("dragstart", function (e) {
          if (e.dataTransfer) {
            e.dataTransfer.setData("text/plain", item.type);
            e.dataTransfer.effectAllowed = "copy";
          }
        });

        grid.appendChild(btn);
      });

      section.appendChild(grid);
      dom.componentPalette.appendChild(section);
    });
  }

  function switchSidebarTab(tabName) {
    dom.sidebarTabs.forEach(function (t) {
      var active = t.dataset.tab === tabName;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
    });
    dom.sidebarPanels.forEach(function (p) {
      p.classList.toggle("active", p.id === "tab-" + tabName);
    });
  }

  function renderLayersPanel() {
    dom.layerCountBadge.textContent = String(state.elements.length);
    dom.layersList.innerHTML = "";

    if (!state.elements.length) {
      var empty = document.createElement("div");
      empty.style.cssText = "color: var(--text-muted); font-size: 12px; padding: 14px 4px; text-align: center;";
      empty.textContent = "No elements on canvas yet.";
      dom.layersList.appendChild(empty);
      return;
    }

    for (var i = state.elements.length - 1; i >= 0; i--) {
      (function (el) {
        var row = document.createElement("div");
        row.className = "layer-row" + (el.id === state.selectedId ? " selected" : "") + (el.hidden ? " hidden-layer" : "");

        var labelText = el.name || el.type;
        if ((el.type === "heading" || el.type === "text" || el.type === "button") && el.text) {
          labelText = el.text.slice(0, 22);
        } else if (el.type === "audio" && el.title) {
          labelText = el.title.slice(0, 22);
        }

        var lockSvg = el.locked
          ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
          : '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 7.8-1"/></svg>';
        var eyeSvg = el.hidden
          ? '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94M1 1l22 22"/></svg>'
          : '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';

        row.innerHTML =
          '<span class="layer-type-tag">' + Media.escapeHtml(el.type) + '</span>' +
          '<span class="layer-name">' + Media.escapeHtml(labelText) + '</span>' +
          '<div class="layer-actions">' +
            '<button class="layer-btn" data-act="up" title="Bring Forward">↑</button>' +
            '<button class="layer-btn" data-act="down" title="Send Backward">↓</button>' +
            '<button class="layer-btn' + (el.locked ? " active" : "") + '" data-act="lock" title="Lock/Unlock">' + lockSvg + '</button>' +
            '<button class="layer-btn' + (el.hidden ? " active" : "") + '" data-act="hide" title="Show/Hide">' + eyeSvg + '</button>' +
            '<button class="layer-btn" data-act="del" title="Delete">✕</button>' +
          '</div>';

        row.addEventListener("click", function (e) {
          var actBtn = e.target.closest("[data-act]");
          if (actBtn) {
            e.stopPropagation();
            var act = actBtn.dataset.act;
            if (act === "up") reorderElement(el.id, "forward");
            else if (act === "down") reorderElement(el.id, "backward");
            else if (act === "lock") toggleElementFlag(el.id, "locked");
            else if (act === "hide") toggleElementFlag(el.id, "hidden");
            else if (act === "del") deleteElement(el.id);
            return;
          }
          selectElement(el.id);
        });

        row.addEventListener("contextmenu", function (e) {
          e.preventDefault();
          selectElement(el.id);
          if (global.PageCraftContextMenu) {
            global.PageCraftContextMenu.openForElement(el, e.clientX, e.clientY);
          }
        });

        dom.layersList.appendChild(row);
      })(state.elements[i]);
    }
  }

  /* =========================================================================
     Element CRUD & Layer Ordering
     ========================================================================= */
  function addElementCentered(type) {
    var temp = Catalog.createDefaultElement(type, 0, 0);
    var stageRect = dom.stageScroll.getBoundingClientRect();
    var canvasRect = dom.canvas.getBoundingClientRect();

    // Calculate visible center of canvas
    var visibleCenterX = (stageRect.left + stageRect.width / 2 - canvasRect.left) / state.zoom;
    var visibleCenterY = (stageRect.top + stageRect.height / 2 - canvasRect.top) / state.zoom;

    var cascade = (state.cascadeOffset % 6) * 22;
    state.cascadeOffset += 1;

    var x = clamp(visibleCenterX - temp.width / 2 + cascade - 40, 16, Math.max(16, state.page.width - temp.width - 16));
    var y = clamp(visibleCenterY - temp.height / 2 + cascade - 40, 16, Math.max(16, state.page.height - temp.height - 16));

    return insertElementAt(type, x, y);
  }

  function insertElementAt(type, x, y, overrides) {
    if (state.previewMode) togglePreviewMode(false);
    var prev = snapshotState();
    var el = Catalog.createDefaultElement(type, x, y, overrides);
    el.x = Math.round(clamp(el.x, 0, Math.max(0, state.page.width - 28)));
    el.y = Math.round(clamp(el.y, 0, Math.max(0, state.page.height - 20)));

    state.elements.push(el);
    state.selectedId = el.id;
    state.editingId = null;

    if (window.innerWidth <= 760 && dom.sidebar) {
      dom.sidebar.classList.add("collapsed");
    }

    renderCanvas();
    renderLayersPanel();
    pushHistory(prev);

    if (type === "video" && !el.src) {
      Media.generateDemoVideoDataUrl().then(function (dataUrl) {
        var current = getElementById(el.id);
        if (current && !current.src && dataUrl) {
          current.src = dataUrl;
          current.poster = "";
          rerenderSingleElement(current);
          saveToStorage();
        }
      });
    }

    return el;
  }

  function deleteElement(id) {
    var idx = getElementIndex(id);
    if (idx === -1) return;
    var prev = snapshotState();
    state.elements.splice(idx, 1);
    if (state.selectedId === id) state.selectedId = null;
    if (state.editingId === id) state.editingId = null;
    renderCanvas();
    renderLayersPanel();
    pushHistory(prev);
  }

  function duplicateElement(id) {
    var el = getElementById(id);
    if (!el) return;
    var prev = snapshotState();
    var copy = cloneElement(el);
    copy.id = "el_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    copy.x = clamp(el.x + 24, 0, Math.max(0, state.page.width - el.width));
    copy.y = clamp(el.y + 24, 0, Math.max(0, state.page.height - el.height));
    copy.locked = false;
    state.elements.push(copy);
    state.selectedId = copy.id;
    renderCanvas();
    renderLayersPanel();
    pushHistory(prev);
    showToast("Duplicated " + (el.name || el.type));
  }

  function reorderElement(id, direction) {
    var idx = getElementIndex(id);
    if (idx === -1) return;
    var prev = snapshotState();
    var item = state.elements[idx];
    if (direction === "front") {
      state.elements.splice(idx, 1);
      state.elements.push(item);
    } else if (direction === "back") {
      state.elements.splice(idx, 1);
      state.elements.unshift(item);
    } else if (direction === "forward" && idx < state.elements.length - 1) {
      state.elements[idx] = state.elements[idx + 1];
      state.elements[idx + 1] = item;
    } else if (direction === "backward" && idx > 0) {
      state.elements[idx] = state.elements[idx - 1];
      state.elements[idx - 1] = item;
    } else {
      return;
    }
    renderCanvas();
    renderLayersPanel();
    pushHistory(prev);
  }

  function toggleElementFlag(id, flagName) {
    var el = getElementById(id);
    if (!el) return;
    var prev = snapshotState();
    el[flagName] = !el[flagName];
    renderCanvas();
    renderLayersPanel();
    pushHistory(prev);
  }

  function updateElementProps(id, patch, options) {
    var el = getElementById(id);
    if (!el) return;
    var opts = options || {};
    var prev = opts.recordHistory ? snapshotState() : null;

    Object.keys(patch).forEach(function (k) {
      if (k === "filters" && typeof patch.filters === "object" && patch.filters !== null) {
        el.filters = Object.assign({}, el.filters || {}, patch.filters);
      } else if (k === "animation" && typeof patch.animation === "object" && patch.animation !== null) {
        el.animation = Object.assign({}, el.animation || {}, patch.animation);
      } else {
        el[k] = patch[k];
      }
    });

    if (opts.inPlace) {
      applyFastStyleUpdate(el);
    } else {
      rerenderSingleElement(el);
    }

    if (state.workspaceMode === "nodes" && global.PageCraftNodeEditor && global.PageCraftNodeEditor.renderLivePreview) {
      global.PageCraftNodeEditor.renderLivePreview(false);
    }

    if (opts.recordHistory) {
      pushHistory(prev);
      renderLayersPanel();
    } else {
      saveToStorage();
    }
  }

  function selectElement(id) {
    if (state.selectedId === id) return;
    if (state.editingId && state.editingId !== id) {
      commitInlineEdit();
    }
    state.selectedId = id;
    updateSelectionVisuals();
    renderLayersPanel();
  }

  function updateSelectionVisuals() {
    var nodes = dom.canvasElements.querySelectorAll(".canvas-element");
    nodes.forEach(function (node) {
      var isSel = !state.previewMode && node.dataset.id === state.selectedId;
      node.classList.toggle("selected", isSel);
      var handles = node.querySelectorAll(".resize-handle, .rotate-stem, .rotate-handle");
      var el = getElementById(node.dataset.id);
      var showHandles = isSel && el && !el.locked && state.editingId !== el.id;
      handles.forEach(function (h) {
        h.style.display = showHandles ? "" : "none";
      });
    });
    if (dom.btnTouchMenu) {
      dom.btnTouchMenu.classList.toggle("hidden", !state.selectedId || state.previewMode);
    }
    updateSelectionInspector();
  }

  function updateSelectionInspector() {
    if (!dom.selectionInspectorBar) return;
    var el = getElementById(state.selectedId);
    var show = Boolean(el && !state.previewMode && state.workspaceMode === "design");
    dom.selectionInspectorBar.classList.toggle("hidden", !show);
    if (dom.stageHint) {
      dom.stageHint.classList.toggle("hidden", show || state.previewMode);
    }
    if (!show) return;
    if (dom.sibX) dom.sibX.value = Math.round(el.x || 0);
    if (dom.sibY) dom.sibY.value = Math.round(el.y || 0);
    if (dom.sibW) dom.sibW.value = Math.round(el.width || 0);
    if (dom.sibH) dom.sibH.value = Math.round(el.height || 0);
    if (dom.sibRot) dom.sibRot.value = Math.round(el.rotation || 0);
  }

  function applyModularLayout(id, preset) {
    var el = getElementById(id);
    if (!el || el.locked) return;
    var prev = snapshotState();
    var pad = 24;
    var innerW = Math.max(200, state.page.width - pad * 2);
    var halfW = Math.round((innerW - 16) / 2);

    if (preset === "full-w") {
      el.x = pad;
      el.width = innerW;
    } else if (preset === "half-left") {
      el.x = pad;
      el.width = halfW;
    } else if (preset === "half-right") {
      el.x = pad + halfW + 16;
      el.width = halfW;
    } else if (preset === "center-x") {
      el.x = Math.round((state.page.width - el.width) / 2);
    }

    var node = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
    if (node) applyBoxGeometry(node, el);
    updateSelectionInspector();
    pushHistory(prev);
  }

  function snapAllElementsToGrid() {
    if (!state.elements.length) return;
    var step = Math.max(4, Number(state.page.gridSize) || 24);
    var prev = snapshotState();
    state.elements.forEach(function (el) {
      if (el.locked) return;
      el.x = Math.round(el.x / step) * step;
      el.y = Math.round(el.y / step) * step;
      el.width = Math.max(28, Math.round(el.width / step) * step);
      el.height = Math.max(18, Math.round(el.height / step) * step);
    });
    renderCanvas();
    updateSelectionInspector();
    pushHistory(prev);
    showToast("Snapped layout to " + step + "px grid");
  }

  function tidyStackElements() {
    if (!state.elements.length) return;
    var prev = snapshotState();
    var sorted = state.elements.slice().sort(function (a, b) {
      return a.y - b.y || a.x - b.x;
    });
    var gap = 20;
    var cursorY = 24;
    for (var i = 0; i < sorted.length; i++) {
      var cur = sorted[i];
      if (cur.hidden) continue;
      // Preserve side-by-side items already aligned within 16px on Y
      var row = [cur];
      while (i + 1 < sorted.length && Math.abs(sorted[i + 1].y - cur.y) <= 16) {
        i += 1;
        row.push(sorted[i]);
      }
      var rowMaxH = 0;
      row.forEach(function (item) {
        if (!item.locked) {
          item.y = cursorY;
        }
        rowMaxH = Math.max(rowMaxH, item.height);
      });
      cursorY += rowMaxH + gap;
    }
    state.page.height = Math.max(state.page.height, cursorY + 24);
    renderAll();
    pushHistory(prev);
    showToast("Stacked rows cleanly (" + gap + "px gap)");
  }

  function openShortcutsModal() {
    var rows = [
      ["Ctrl / Cmd + Z", "Undo last action"],
      ["Ctrl / Cmd + Y / Shift+Z", "Redo action"],
      ["Ctrl / Cmd + D", "Duplicate selected element"],
      ["Ctrl / Cmd + C / V", "Copy / Paste selected element"],
      ["Arrow Keys", "Nudge selected 1px (Shift = 10px)"],
      ["Hold Alt + Drag", "Temporarily bypass smart snap"],
      ["Hold Shift + Corner Drag", "Preserve element aspect ratio"],
      ["Double-Click Split Divider", "Reset panel width to default"],
      ["Ctrl / Cmd + B", "Toggle active left sidebar"],
      ["Delete / Backspace", "Remove selected element or node"]
    ];
    var html = '<div class="shortcuts-list">' + rows.map(function (r) {
      return '<div class="shortcut-row"><kbd>' + Media.escapeHtml(r[0]) + '</kbd><span>' + Media.escapeHtml(r[1]) + '</span></div>';
    }).join("") + '</div>';
    openModal("Keyboard Shortcuts & Workspace Tips", html, '<button type="button" class="btn btn-primary" id="m-close-keys">Done</button>');
    document.getElementById("m-close-keys").addEventListener("click", closeModal);
  }

  /* =========================================================================
     Canvas & Element Rendering
     ========================================================================= */
  function getEffectivePreviewData() {
    if (!state.previewMode || !state.autoAlignResponsive) {
      return { width: state.page.width, height: state.page.height, elements: state.elements };
    }
    var stageW = dom.stageScroll && dom.stageScroll.clientWidth ? dom.stageScroll.clientWidth - 40 : window.innerWidth - 40;
    if (stageW > 100 && stageW < state.page.width - 12) {
      var targetW = Math.max(340, Math.round(stageW));
      var reflowed = LayoutAnim.reflowElementsToWidth(state.elements, state.page.width, targetW, state.page.height);
      return { width: targetW, height: reflowed.height, elements: reflowed.elements };
    }
    return { width: state.page.width, height: state.page.height, elements: state.elements };
  }

  function renderPageSettings() {
    var eff = getEffectivePreviewData();
    dom.pageTitleInput.value = state.page.title;
    dom.pageWidthInput.value = state.page.width;
    dom.pageHeightInput.value = state.page.height;
    dom.pageBgText.value = state.page.background;
    if (/^#[0-9a-f]{6}$/i.test(state.page.background)) {
      dom.pageBgColor.value = state.page.background;
    }
    dom.pageShowGrid.checked = !!state.page.showGrid;
    dom.pageGridSize.value = state.page.gridSize;
    if (dom.pageAutoAlign) dom.pageAutoAlign.checked = !!state.autoAlignResponsive;
    if (dom.btnAutoAlign) dom.btnAutoAlign.classList.toggle("active", !!state.autoAlignResponsive);

    dom.canvas.style.width = eff.width + "px";
    dom.canvas.style.height = eff.height + "px";
    dom.canvas.style.background = state.page.background;
    dom.canvas.style.fontFamily = state.page.fontFamily || "system-ui, -apple-system, sans-serif";
    dom.canvas.style.setProperty("--grid-size", state.page.gridSize + "px");
    if (dom.pageFontFamily && dom.pageFontFamily.options && dom.pageFontFamily.options.length) {
      dom.pageFontFamily.value = state.page.fontFamily || "system-ui, -apple-system, sans-serif";
    }
    if (dom.pageStageBg) {
      dom.pageStageBg.value = state.page.stageBackground || "#0d0d0d";
    }
    dom.canvas.classList.toggle("show-grid", !!state.page.showGrid && !state.previewMode);
    dom.canvas.classList.toggle("preview-mode", !!state.previewMode);
    dom.canvasSizeReadout.textContent = eff.width + " × " + eff.height;

    dom.viewportPresets.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.classList.toggle("active", Number(btn.dataset.width) === Number(state.page.width));
    });

    applyZoom(eff.width, eff.height);
  }

  function applyZoom(previewW, previewH) {
    var effectiveZoom = state.zoom;
    if (state.previewMode && dom.stageScroll) {
      var availW = dom.stageScroll.clientWidth ? dom.stageScroll.clientWidth - 64 : 0;
      var w = previewW || state.page.width;
      effectiveZoom = availW > 120 && availW < w ? clamp(availW / w, 0.35, 1) : 1;
    }
    dom.canvasZoomWrap.style.transform = "scale(" + effectiveZoom + ")";
    // Adjust wrapper bottom margin so scrolled stage accounts for scale
    var h = previewH || state.page.height;
    var extraH = h * (effectiveZoom - 1);
    dom.canvasZoomWrap.style.marginBottom = Math.max(0, Math.round(extraH)) + "px";
    dom.btnZoomFit.textContent = Math.round(effectiveZoom * 100) + "%";
  }

  function buildInnerContentHtml(el, forceInteractive) {
    var isLive = Boolean(forceInteractive || state.previewMode);
    if (el.type === "heading" || el.type === "text") {
      return (
        '<div class="el-text-content" style="' +
        'font-size:' + el.fontSize + 'px;' +
        'font-weight:' + el.fontWeight + ';' +
        'font-style:' + el.fontStyle + ';' +
        'text-decoration:' + el.textDecoration + ';' +
        'font-family:' + el.fontFamily + ';' +
        'letter-spacing:' + (el.letterSpacing || 0) + 'px;' +
        'line-height:' + (el.lineHeight || 1.4) + ';' +
        (el.textShadow ? 'text-shadow:0 2px 10px rgba(0,0,0,0.32);' : '') +
        'color:' + el.color + ';' +
        'background:' + (el.bgColor || "transparent") + ';' +
        'text-align:' + (el.textAlign || "left") + ';' +
        'padding:' + (el.padding != null ? el.padding : 8) + 'px;' +
        'border-radius:' + (el.borderRadius || 0) + 'px;' +
        '">' + Media.escapeHtml(el.text) + '</div>'
      );
    }

    if (el.type === "quote") {
      return (
        '<div class="el-quote-card" style="' +
        'background:' + (el.bgColor || "#f2f2f2") + ';' +
        'color:' + (el.color || "#1c1c1c") + ';' +
        'border-left-color:' + (el.accentColor || "#404040") + ';' +
        'border-radius:' + (el.borderRadius || 0) + 'px;' +
        'font-family:' + el.fontFamily + ';' +
        'font-size:' + el.fontSize + 'px;' +
        'font-weight:' + (el.fontWeight || "500") + ';' +
        'font-style:' + el.fontStyle + ';' +
        'text-decoration:' + (el.textDecoration || "none") + ';' +
        'letter-spacing:' + (el.letterSpacing || 0) + 'px;' +
        'line-height:' + (el.lineHeight || 1.45) + ';' +
        'text-align:' + (el.textAlign || "left") + ';' +
        '">' +
          '<div class="el-quote-body">' + Media.escapeHtml(el.text) + '</div>' +
          (el.author ? '<div style="margin-top:8px; font-size:0.82em; font-style:normal; opacity:0.75;">' + Media.escapeHtml(el.author) + '</div>' : "") +
        '</div>'
      );
    }

    if (el.type === "button") {
      var tag = isLive ? "a" : "div";
      var linkAttrs = isLive
        ? ' href="' + Media.escapeAttr(el.href || "#") + '"' + (el.newTab ? ' target="_blank" rel="noopener noreferrer"' : "")
        : "";
      var btnApp = Catalog.getButtonAppearance
        ? Catalog.getButtonAppearance(el)
        : { background: el.bgColor || "#141414", color: el.color || "#ffffff", border: "none", borderRadius: el.borderRadius || 0, letterSpacing: "0px" };
      return (
        '<' + tag + ' class="el-button-node"' + linkAttrs + ' style="' +
        'background:' + btnApp.background + ';' +
        'color:' + btnApp.color + ';' +
        'border:' + btnApp.border + ';' +
        'letter-spacing:' + btnApp.letterSpacing + ';' +
        'font-size:' + el.fontSize + 'px;' +
        'font-weight:' + el.fontWeight + ';' +
        'font-family:' + el.fontFamily + ';' +
        'border-radius:' + btnApp.borderRadius + 'px;' +
        '">' + Media.escapeHtml(el.text) + '</' + tag + '>'
      );
    }

    if (el.type === "image") {
      var scaleX = el.flipX ? -1 : 1;
      var scaleY = el.flipY ? -1 : 1;
      var imgTransform = scaleX !== 1 || scaleY !== 1 ? "scale(" + scaleX + "," + scaleY + ")" : "none";
      var filterCss = Media.formatCssFilter(el.filters);
      return (
        '<img class="el-image-node" draggable="false" src="' + Media.escapeAttr(el.src) + '" alt="' + Media.escapeAttr(el.alt || "") + '" style="' +
        'object-fit:' + (el.objectFit || "cover") + ';' +
        'border-radius:' + (el.borderRadius || 0) + 'px;' +
        'filter:' + filterCss + ';' +
        'transform:' + imgTransform + ';' +
        '" />'
      );
    }

    if (el.type === "video") {
      var hasSrc = Boolean(el.src);
      return (
        '<div class="el-video-wrap" style="border-radius:' + (el.borderRadius || 0) + 'px; overflow:hidden;">' +
          '<video class="el-video-node"' +
            (hasSrc ? ' src="' + Media.escapeAttr(el.src) + '"' : "") +
            (el.poster ? ' poster="' + Media.escapeAttr(el.poster) + '"' : "") +
            (el.controls !== false ? " controls" : "") +
            (el.loop ? " loop" : "") +
            (el.muted ? " muted" : "") +
            (state.previewMode && el.autoplay ? " autoplay" : "") +
            ' playsinline style="object-fit:' + (el.objectFit || "cover") + ';"></video>' +
          (!hasSrc
            ? '<div class="video-empty-badge">' +
                '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>' +
                '<strong>Video Element</strong>' +
                '<small>Right-click or double-click to upload MP4/WebM or paste URL</small>' +
              '</div>'
            : "") +
        '</div>'
      );
    }

    if (el.type === "audio") {
      var audioAttrs =
        'src="' + Media.escapeAttr(el.src) + '"' +
        (el.controls !== false ? " controls" : "") +
        (el.loop ? " loop" : "") +
        (el.muted ? " muted" : "") +
        (state.previewMode && el.autoplay ? " autoplay" : "");

      if (el.styleMode === "minimal") {
        return (
          '<div class="el-audio-wrap" style="background:' + (el.bgColor || "#141414") + '; border-radius:' + (el.borderRadius || 0) + 'px;">' +
            '<audio ' + audioAttrs + '></audio>' +
          '</div>'
        );
      }
      return (
        '<div class="el-audio-wrap" style="background:' + (el.bgColor || "#141414") + '; color:' + (el.color || "#f5f5f5") + '; border-radius:' + (el.borderRadius || 0) + 'px;">' +
          '<div class="audio-meta-row">' +
            '<div class="audio-disc" style="background:' + (el.accentColor || "#404040") + ';">' +
              '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>' +
            '</div>' +
            '<div class="audio-titles">' +
              '<div class="audio-track-title">' + Media.escapeHtml(el.title || "Audio Track") + '</div>' +
              '<div class="audio-track-artist">' + Media.escapeHtml(el.artist || "Unknown Artist") + '</div>' +
            '</div>' +
          '</div>' +
          '<audio ' + audioAttrs + '></audio>' +
        '</div>'
      );
    }

    if (el.type === "embed") {
      var borderR = (el.borderRadius || 0) + "px";
      if (el.rawHtml && el.rawHtml.trim()) {
        return (
          '<div class="el-embed-wrap" style="border-radius:' + borderR + '; overflow:hidden;">' +
            '<iframe sandbox="allow-scripts allow-same-origin" srcdoc="' + Media.escapeAttr(el.rawHtml) + '"' +
            (el.allowFullscreen ? " allowfullscreen" : "") + '></iframe>' +
          '</div>'
        );
      }
      if (el.embedUrl && el.embedUrl.trim()) {
        return (
          '<div class="el-embed-wrap" style="border-radius:' + borderR + '; overflow:hidden;">' +
            '<iframe src="' + Media.escapeAttr(Media.normalizeEmbedUrl(el.embedUrl)) + '"' +
            (el.allowFullscreen ? " allowfullscreen" : "") + '></iframe>' +
          '</div>'
        );
      }
      return (
        '<div class="el-embed-wrap" style="border-radius:' + borderR + '; overflow:hidden;">' +
          '<div class="video-empty-badge">' +
            '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>' +
            '<strong>Web / YouTube Embed</strong>' +
            '<small>Right-click or double-click to set Embed URL or HTML</small>' +
          '</div>' +
        '</div>'
      );
    }

    if (el.type === "shape") {
      var radius = el.borderRadius || 0;
      if (el.shapeKind === "circle") radius = 9999;
      else if (el.shapeKind === "pill") radius = 999;
      else if (el.shapeKind === "rect") radius = 0;
      return (
        '<div style="width:100%; height:100%; background:' + (el.bgColor || "#e5e5e5") + ';' +
        'border:' + (el.borderWidth || 0) + 'px solid ' + (el.borderColor || "transparent") + ';' +
        'border-radius:' + radius + 'px;"></div>'
      );
    }

    if (el.type === "divider") {
      return (
        '<div class="el-divider-wrap">' +
          '<div class="el-divider-line" style="border-top:' + (el.lineThickness || 2) + 'px ' + (el.lineStyle || "solid") + ' ' + (el.lineColor || "#cccccc") + ';"></div>' +
        '</div>'
      );
    }

    if (el.type === "navbar" || el.type === "dropdown" || el.type === "tabs" || el.type === "accordion") {
      return Catalog.renderInteractiveInnerHtml(el);
    }

    return "";
  }

  function syncMediaPlaybackProps(node, el) {
    var mediaEl = node.querySelector("video, audio");
    if (!mediaEl) return;
    if (el.volume != null) mediaEl.volume = clamp(el.volume, 0, 1);
    if (el.playbackRate != null) mediaEl.playbackRate = clamp(el.playbackRate, 0.25, 4);
    mediaEl.muted = Boolean(el.muted);
    mediaEl.loop = Boolean(el.loop);
    mediaEl.controls = el.controls !== false;
  }

  function syncNodeAnimation(node, inner, el) {
    LayoutAnim.HOVER_PRESETS.forEach(function (hp) {
      if (hp.value !== "none") node.classList.remove("pc-hover-" + hp.value);
    });
    if (el.animation && el.animation.hoverEffect && el.animation.hoverEffect !== "none") {
      node.classList.add("pc-hover-" + el.animation.hoverEffect);
    }
    if (inner) {
      inner.classList.add("pc-anim-target");
      inner.style.animation = LayoutAnim.formatAnimationStyle(el.animation) || "none";
    }
  }

  function replayAnimations(targetId) {
    var list = targetId ? [getElementById(targetId)].filter(Boolean) : state.elements;
    list.forEach(function (el) {
      var node = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
      if (!node) return;
      var inner = node.querySelector(".element-inner");
      if (!inner) return;
      var animVal = LayoutAnim.formatAnimationStyle(el.animation);
      if (!animVal) return;
      inner.style.animation = "none";
      void inner.offsetWidth;
      inner.style.animation = animVal;
    });
  }

  function createElementDomNode(el, forcePreview) {
    var isPrev = Boolean(forcePreview || state.previewMode);
    var node = document.createElement("div");
    node.className = "canvas-element" +
      (el.id === state.selectedId && !isPrev ? " selected" : "") +
      (el.locked && !isPrev ? " locked" : "") +
      (el.hidden ? " is-hidden" : "") +
      (isPrev ? " preview-item" : "");
    if (el.customClass) {
      String(el.customClass).split(/\s+/).filter(Boolean).forEach(function (cls) {
        var safeCls = cls.replace(/[^A-Za-z0-9_-]/g, "");
        if (safeCls) node.classList.add(safeCls);
      });
    }
    node.dataset.id = el.id;
    node.dataset.type = el.type;
    if (el.customId) node.dataset.customId = el.customId;

    applyBoxGeometry(node, el);

    var inner = document.createElement("div");
    inner.className = "element-inner pc-anim-target";
    inner.style.borderRadius = (el.shapeKind === "circle" ? 9999 : (el.borderRadius || 0)) + "px";
    inner.innerHTML = buildInnerContentHtml(el, isPrev);
    node.appendChild(inner);

    syncNodeAnimation(node, inner, el);
    syncMediaPlaybackProps(node, el);

    if (!isPrev) {
      var overlay = document.createElement("div");
      overlay.className = "edit-overlay";
      node.appendChild(overlay);

      if (el.locked) {
        var lockBadge = document.createElement("span");
        lockBadge.className = "lock-badge";
        lockBadge.textContent = "Locked";
        node.appendChild(lockBadge);
      }

      var showHandles = el.id === state.selectedId && !el.locked && state.editingId !== el.id;
      var handles = ["nw", "n", "ne", "e", "se", "s", "sw", "w"];
      handles.forEach(function (h) {
        var handle = document.createElement("div");
        handle.className = "resize-handle";
        handle.dataset.handle = h;
        handle.style.display = showHandles ? "" : "none";
        node.appendChild(handle);
      });

      var stem = document.createElement("div");
      stem.className = "rotate-stem";
      stem.style.display = showHandles ? "" : "none";
      node.appendChild(stem);

      var rotHandle = document.createElement("div");
      rotHandle.className = "rotate-handle";
      rotHandle.dataset.handle = "rotate";
      rotHandle.title = "Drag to rotate (Hold Shift for 15° steps)";
      rotHandle.style.display = showHandles ? "" : "none";
      node.appendChild(rotHandle);
    }

    return node;
  }

  function applyBoxGeometry(node, el) {
    node.style.left = el.x + "px";
    node.style.top = el.y + "px";
    node.style.width = el.width + "px";
    node.style.height = el.height + "px";
    node.style.opacity = (el.opacity != null ? el.opacity : 100) / 100;
    node.style.transform = el.rotation ? "rotate(" + el.rotation + "deg)" : "none";
    node.style.boxShadow = Media.formatBoxShadow ? Media.formatBoxShadow(el) : (el.shadow ? "0 14px 34px rgba(0, 0, 0, 0.22)" : "none");
    node.style.borderRadius = (el.shapeKind === "circle" ? 9999 : (el.borderRadius || 0)) + "px";
    if (el.type !== "shape" && el.type !== "button") {
      node.style.border = el.borderWidth && el.borderWidth > 0
        ? el.borderWidth + "px " + (el.borderStyle || "solid") + " " + (el.borderColor || "#cccccc")
        : "none";
    } else {
      node.style.border = "none";
    }
    node.style.mixBlendMode = el.mixBlendMode || "normal";
    node.style.cursor = el.cursor && el.cursor !== "auto" ? el.cursor : "";
  }

  function applyFastStyleUpdate(el) {
    var node = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
    if (!node) return;
    applyBoxGeometry(node, el);
    var inner = node.querySelector(".element-inner");
    if (inner) {
      inner.style.borderRadius = (el.shapeKind === "circle" ? 9999 : (el.borderRadius || 0)) + "px";
    }
    syncNodeAnimation(node, inner, el);
    if (el.type === "image") {
      var img = node.querySelector("img");
      if (img) {
        img.style.objectFit = el.objectFit || "cover";
        img.style.borderRadius = (el.borderRadius || 0) + "px";
        img.style.filter = Media.formatCssFilter(el.filters);
        var sx = el.flipX ? -1 : 1;
        var sy = el.flipY ? -1 : 1;
        img.style.transform = sx !== 1 || sy !== 1 ? "scale(" + sx + "," + sy + ")" : "none";
      }
    } else if (el.type === "video") {
      var vid = node.querySelector("video");
      if (vid) {
        vid.style.objectFit = el.objectFit || "cover";
        syncMediaPlaybackProps(node, el);
      }
      var vwrap = node.querySelector(".el-video-wrap");
      if (vwrap) vwrap.style.borderRadius = (el.borderRadius || 0) + "px";
    } else if (el.type === "audio") {
      syncMediaPlaybackProps(node, el);
      var awrap = node.querySelector(".el-audio-wrap");
      if (awrap) {
        awrap.style.background = el.bgColor || "#141414";
        awrap.style.color = el.color || "#f5f5f5";
        awrap.style.borderRadius = (el.borderRadius || 0) + "px";
      }
      var disc = node.querySelector(".audio-disc");
      if (disc) disc.style.background = el.accentColor || "#404040";
    } else if (el.type === "heading" || el.type === "text") {
      var t = node.querySelector(".el-text-content");
      if (t) {
        t.style.fontSize = el.fontSize + "px";
        t.style.fontWeight = el.fontWeight;
        t.style.fontStyle = el.fontStyle;
        t.style.textDecoration = el.textDecoration;
        t.style.fontFamily = el.fontFamily;
        t.style.letterSpacing = (el.letterSpacing || 0) + "px";
        t.style.lineHeight = String(el.lineHeight || 1.4);
        t.style.textShadow = el.textShadow ? "0 2px 10px rgba(0,0,0,0.32)" : "none";
        t.style.color = el.color;
        t.style.background = el.bgColor || "transparent";
        t.style.textAlign = el.textAlign || "left";
        t.style.borderRadius = (el.borderRadius || 0) + "px";
      }
    } else if (el.type === "quote") {
      var q = node.querySelector(".el-quote-card");
      if (q) {
        q.style.fontSize = el.fontSize + "px";
        q.style.fontWeight = el.fontWeight || "500";
        q.style.fontStyle = el.fontStyle || "italic";
        q.style.textDecoration = el.textDecoration || "none";
        q.style.fontFamily = el.fontFamily;
        q.style.letterSpacing = (el.letterSpacing || 0) + "px";
        q.style.lineHeight = String(el.lineHeight || 1.45);
        q.style.color = el.color;
        q.style.background = el.bgColor || "#f2f2f2";
        q.style.borderLeftColor = el.accentColor || "#404040";
        q.style.borderRadius = (el.borderRadius || 0) + "px";
        q.style.textAlign = el.textAlign || "left";
      }
    } else if (el.type === "button") {
      var b = node.querySelector(".el-button-node");
      if (b) {
        var btnApp = Catalog.getButtonAppearance
          ? Catalog.getButtonAppearance(el)
          : { background: el.bgColor || "#141414", color: el.color || "#ffffff", border: "none", borderRadius: el.borderRadius || 0, letterSpacing: "0px" };
        b.style.background = btnApp.background;
        b.style.color = btnApp.color;
        b.style.border = btnApp.border;
        b.style.letterSpacing = btnApp.letterSpacing;
        b.style.fontSize = el.fontSize + "px";
        b.style.fontWeight = el.fontWeight;
        b.style.fontFamily = el.fontFamily;
        b.style.borderRadius = btnApp.borderRadius + "px";
      }
    } else if (el.type === "shape") {
      var sh = inner && inner.firstElementChild;
      if (sh) {
        var r = el.borderRadius || 0;
        if (el.shapeKind === "circle") r = 9999;
        else if (el.shapeKind === "pill") r = 999;
        else if (el.shapeKind === "rect") r = 0;
        sh.style.background = el.bgColor || "#e5e5e5";
        sh.style.border = (el.borderWidth || 0) + "px solid " + (el.borderColor || "transparent");
        sh.style.borderRadius = r + "px";
      }
    } else if (el.type === "divider") {
      var line = node.querySelector(".el-divider-line");
      if (line) {
        line.style.borderTop = (el.lineThickness || 2) + "px " + (el.lineStyle || "solid") + " " + (el.lineColor || "#cccccc");
      }
    } else if (el.type === "navbar") {
      var nav = node.querySelector(".el-navbar-wrap");
      if (nav) {
        nav.style.background = el.bgColor || "#141414";
        nav.style.color = el.color || "#f5f5f5";
        nav.style.fontSize = (el.fontSize || 15) + "px";
        nav.style.borderRadius = (el.borderRadius || 0) + "px";
      }
      node.querySelectorAll(".pc-submenu-panel").forEach(function (sp) {
        sp.style.background = el.submenuBg || "#ffffff";
        sp.style.color = el.submenuText || "#141414";
        sp.querySelectorAll(".pc-submenu-link").forEach(function (lnk) {
          lnk.style.color = el.submenuText || "#141414";
        });
      });
    } else if (el.type === "dropdown") {
      var ddBtn = node.querySelector(".pc-dropdown-trigger");
      if (ddBtn) {
        ddBtn.style.background = el.bgColor || "#ffffff";
        ddBtn.style.color = el.color || "#141414";
        ddBtn.style.borderColor = el.borderColor || "#cccccc";
        ddBtn.style.fontSize = (el.fontSize || 14) + "px";
        ddBtn.style.borderRadius = (el.borderRadius || 0) + "px";
      }
    } else if (el.type === "tabs") {
      var tw = node.querySelector(".pc-tabs-wrap");
      if (tw) {
        tw.style.background = el.bgColor || "#ffffff";
        tw.style.color = el.color || "#141414";
        tw.style.borderColor = el.borderColor || "#dcdcdc";
        tw.style.fontSize = (el.fontSize || 14) + "px";
        tw.style.borderRadius = (el.borderRadius || 0) + "px";
        tw.dataset.accent = el.accentColor || "#141414";
        var actBtn = tw.querySelector(".pc-tab-btn.active");
        if (actBtn) {
          actBtn.style.borderBottomColor = el.accentColor || "#141414";
          actBtn.style.color = el.accentColor || "#141414";
        }
      }
    } else if (el.type === "accordion") {
      var aw = node.querySelector(".pc-accordion-wrap");
      if (aw) {
        aw.style.background = el.bgColor || "#ffffff";
        aw.style.color = el.color || "#141414";
        aw.style.borderColor = el.borderColor || "#dcdcdc";
        aw.style.fontSize = (el.fontSize || 14) + "px";
        aw.style.borderRadius = (el.borderRadius || 0) + "px";
      }
    }
  }

  function rerenderSingleElement(el) {
    var existing = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
    var fresh = createElementDomNode(el);
    if (existing) {
      dom.canvasElements.replaceChild(fresh, existing);
    } else {
      dom.canvasElements.appendChild(fresh);
    }
    updateSelectionVisuals();
  }

  function renderCanvas() {
    var eff = getEffectivePreviewData();
    dom.canvasElements.innerHTML = "";
    eff.elements.forEach(function (el) {
      dom.canvasElements.appendChild(createElementDomNode(el));
    });
    dom.emptyCanvasState.classList.toggle("hidden", eff.elements.length > 0 || state.previewMode);
  }

  function applyCompiledNodeGraph() {
    if (!NodeCompiler) return;
    var compiled = NodeCompiler.compileNodeGraph(state.nodeGraph, state.elements, { mode: "editor" });
    var styleNode = document.getElementById("pagecraft-node-css");
    if (!styleNode && document.head) {
      styleNode = document.createElement("style");
      styleNode.id = "pagecraft-node-css";
      document.head.appendChild(styleNode);
    }
    if (styleNode) {
      styleNode.textContent = compiled.cssText || "";
    }
    if (activeBehaviorCleanup) {
      activeBehaviorCleanup();
      activeBehaviorCleanup = null;
    }
    if (activeInteractiveCleanup) {
      activeInteractiveCleanup();
      activeInteractiveCleanup = null;
    }
    if (state.previewMode) {
      if (LayoutAnim && LayoutAnim.attachInteractiveWidgets) {
        activeInteractiveCleanup = LayoutAnim.attachInteractiveWidgets(dom.canvasElements);
      }
      if (compiled.behaviors.length) {
        activeBehaviorCleanup = NodeCompiler.runBehaviors(compiled.behaviors, { isExport: false });
      }
    }
  }

  function renderAll() {
    renderPageSettings();
    renderCanvas();
    renderLayersPanel();
    updateHistoryButtons();
    applyCompiledNodeGraph();
    if (state.workspaceMode === "nodes" && global.PageCraftNodeEditor) {
      global.PageCraftNodeEditor.renderGraph();
      if (global.PageCraftNodeEditor.renderLivePreview) {
        global.PageCraftNodeEditor.renderLivePreview(false);
      }
    }
  }

  /* =========================================================================
     Inline Text Editing
     ========================================================================= */
  function beginInlineEdit(id) {
    var el = getElementById(id);
    if (!el || el.locked || state.previewMode) return;
    if (el.type !== "heading" && el.type !== "text" && el.type !== "quote" && el.type !== "button") {
      return;
    }

    state.editingId = id;
    state.selectedId = id;
    updateSelectionVisuals();

    var node = dom.canvasElements.querySelector('[data-id="' + id + '"]');
    if (!node) return;
    node.classList.add("editing-text");

    var editableTarget =
      node.querySelector(".el-text-content") ||
      node.querySelector(".el-quote-body") ||
      node.querySelector(".el-button-node");

    if (!editableTarget) return;

    var preEditSnapshot = snapshotState();
    editableTarget.contentEditable = "true";
    editableTarget.focus();

    // Place caret / select all cleanly
    var range = document.createRange();
    range.selectNodeContents(editableTarget);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    function finish() {
      editableTarget.removeEventListener("blur", onBlur);
      editableTarget.removeEventListener("keydown", onKeyDown);
      editableTarget.contentEditable = "false";
      node.classList.remove("editing-text");
      state.editingId = null;

      var newText = editableTarget.innerText.replace(/\r/g, "");
      if (newText !== el.text) {
        el.text = newText;
        pushHistory(preEditSnapshot);
        renderLayersPanel();
      }
      updateSelectionVisuals();
    }

    function onBlur() {
      finish();
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        editableTarget.textContent = el.text;
        finish();
      } else if (e.key === "Enter" && (el.type === "button" || e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        finish();
      }
    }

    editableTarget.addEventListener("blur", onBlur);
    editableTarget.addEventListener("keydown", onKeyDown);
  }

  function commitInlineEdit() {
    if (!state.editingId) return;
    var active = document.activeElement;
    if (active && active.isContentEditable) {
      active.blur();
    }
  }

  /* =========================================================================
     Pointer Interactions: Move, 8-Handle Resize, Rotate, Snap Guides
     ========================================================================= */
  var activeDrag = null;

  function showSnapGuides(verticalPositions, horizontalPositions) {
    dom.snapGuidesLayer.innerHTML = "";
    verticalPositions.forEach(function (x) {
      var line = document.createElement("div");
      line.className = "snap-guide-line vertical";
      line.style.left = x + "px";
      dom.snapGuidesLayer.appendChild(line);
    });
    horizontalPositions.forEach(function (y) {
      var line = document.createElement("div");
      line.className = "snap-guide-line horizontal";
      line.style.top = y + "px";
      dom.snapGuidesLayer.appendChild(line);
    });
  }

  function clearSnapGuides() {
    dom.snapGuidesLayer.innerHTML = "";
  }

  function showSelectionHud(el, labelOverride) {
    dom.selectionHud.textContent = labelOverride || ("X: " + el.x + "  Y: " + el.y + "  •  " + el.width + " × " + el.height);
    dom.selectionHud.style.left = clamp(el.x, 4, Math.max(4, state.page.width - 170)) + "px";
    dom.selectionHud.style.top = (el.y > 32 ? el.y - 28 : el.y + el.height + 8) + "px";
    dom.selectionHud.classList.remove("hidden");
  }

  function hideSelectionHud() {
    dom.selectionHud.classList.add("hidden");
  }

  function computeSmartSnap(el, rawX, rawY) {
    var xTargets = [0, state.page.width / 2, state.page.width];
    var yTargets = [0, state.page.height / 2, state.page.height];

    state.elements.forEach(function (other) {
      if (other.id === el.id || other.hidden) return;
      xTargets.push(other.x, other.x + other.width / 2, other.x + other.width);
      yTargets.push(other.y, other.y + other.height / 2, other.y + other.height);
    });

    var threshold = 6;
    var bestDx = null;
    var snapLineX = [];
    var myXEdges = [rawX, rawX + el.width / 2, rawX + el.width];

    xTargets.forEach(function (target) {
      myXEdges.forEach(function (edge) {
        var diff = target - edge;
        if (Math.abs(diff) <= threshold && (bestDx === null || Math.abs(diff) < Math.abs(bestDx))) {
          bestDx = diff;
        }
      });
    });

    var snappedX = bestDx !== null ? rawX + bestDx : rawX;
    if (bestDx !== null) {
      var newXEdges = [snappedX, snappedX + el.width / 2, snappedX + el.width];
      xTargets.forEach(function (target) {
        newXEdges.forEach(function (edge) {
          if (Math.abs(target - edge) < 0.5 && snapLineX.indexOf(target) === -1) {
            snapLineX.push(target);
          }
        });
      });
    }

    var bestDy = null;
    var snapLineY = [];
    var myYEdges = [rawY, rawY + el.height / 2, rawY + el.height];

    yTargets.forEach(function (target) {
      myYEdges.forEach(function (edge) {
        var diff = target - edge;
        if (Math.abs(diff) <= threshold && (bestDy === null || Math.abs(diff) < Math.abs(bestDy))) {
          bestDy = diff;
        }
      });
    });

    var snappedY = bestDy !== null ? rawY + bestDy : rawY;
    if (bestDy !== null) {
      var newYEdges = [snappedY, snappedY + el.height / 2, snappedY + el.height];
      yTargets.forEach(function (target) {
        newYEdges.forEach(function (edge) {
          if (Math.abs(target - edge) < 0.5 && snapLineY.indexOf(target) === -1) {
            snapLineY.push(target);
          }
        });
      });
    }

    return {
      x: Math.round(snappedX),
      y: Math.round(snappedY),
      linesX: snapLineX,
      linesY: snapLineY
    };
  }

  function initCanvasInteractions() {
    var longPressTimer = null;
    function clearLongPress() {
      if (longPressTimer) {
        clearTimeout(longPressTimer);
        longPressTimer = null;
      }
    }

    dom.canvas.addEventListener("pointerdown", function (e) {
      if (state.previewMode) return;
      if (e.button !== 0) return;

      closeContextMenu();
      clearLongPress();

      if (e.pointerType === "touch") {
        var touchNode = e.target.closest(".canvas-element");
        if (touchNode && !e.target.closest("[data-handle]")) {
          var touchX = e.clientX;
          var touchY = e.clientY;
          var touchId = touchNode.dataset.id;
          longPressTimer = setTimeout(function () {
            longPressTimer = null;
            activeDrag = null;
            var elTarget = getElementById(touchId);
            if (elTarget && global.PageCraftContextMenu) {
              selectElement(elTarget.id);
              global.PageCraftContextMenu.openForElement(elTarget, touchX, touchY);
            }
          }, 480);
        }
      }

      if (state.editingId) {
        var activeNode = dom.canvasElements.querySelector('[data-id="' + state.editingId + '"]');
        if (activeNode && activeNode.contains(e.target)) {
          return; // Let inline text editing continue
        }
        commitInlineEdit();
      }

      var handleEl = e.target.closest("[data-handle]");
      var elNode = e.target.closest(".canvas-element");

      if (!elNode) {
        selectElement(null);
        return;
      }

      var id = elNode.dataset.id;
      var el = getElementById(id);
      if (!el) return;

      selectElement(id);
      if (el.locked) return;

      var preSnapshot = snapshotState();

      if (handleEl) {
        e.preventDefault();
        var handle = handleEl.dataset.handle;
        if (handle === "rotate") {
          var rect = elNode.getBoundingClientRect();
          activeDrag = {
            mode: "rotate",
            id: id,
            node: elNode,
            centerScreenX: rect.left + rect.width / 2,
            centerScreenY: rect.top + rect.height / 2,
            moved: false,
            preSnapshot: preSnapshot
          };
        } else {
          activeDrag = {
            mode: "resize",
            id: id,
            node: elNode,
            handle: handle,
            startX: el.x,
            startY: el.y,
            startW: el.width,
            startH: el.height,
            startCx: el.x + el.width / 2,
            startCy: el.y + el.height / 2,
            rotation: el.rotation || 0,
            pointerX: e.clientX,
            pointerY: e.clientY,
            moved: false,
            preSnapshot: preSnapshot
          };
        }
      } else {
        e.preventDefault();
        activeDrag = {
          mode: "move",
          id: id,
          node: elNode,
          startX: el.x,
          startY: el.y,
          pointerX: e.clientX,
          pointerY: e.clientY,
          moved: false,
          preSnapshot: preSnapshot
        };
      }
    });

    window.addEventListener("pointermove", function (e) {
      if (!activeDrag) return;
      var el = getElementById(activeDrag.id);
      if (!el) return;

      if (activeDrag.mode === "move") {
        var dx = (e.clientX - activeDrag.pointerX) / state.zoom;
        var dy = (e.clientY - activeDrag.pointerY) / state.zoom;
        if (!activeDrag.moved && Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
        clearLongPress();
        activeDrag.moved = true;

        var rawX = activeDrag.startX + dx;
        var rawY = activeDrag.startY + dy;

        if (state.snapEnabled && !e.altKey) {
          var snapped = computeSmartSnap(el, rawX, rawY);
          el.x = snapped.x;
          el.y = snapped.y;
          showSnapGuides(snapped.linesX, snapped.linesY);
        } else {
          el.x = Math.round(rawX);
          el.y = Math.round(rawY);
          clearSnapGuides();
        }

        applyBoxGeometry(activeDrag.node, el);
        showSelectionHud(el);
      } else if (activeDrag.mode === "resize") {
        var rdx = (e.clientX - activeDrag.pointerX) / state.zoom;
        var rdy = (e.clientY - activeDrag.pointerY) / state.zoom;
        if (!activeDrag.moved && Math.abs(rdx) < 1 && Math.abs(rdy) < 1) return;
        activeDrag.moved = true;

        var rad = ((activeDrag.rotation || 0) * Math.PI) / 180;
        var cos = Math.cos(-rad);
        var sin = Math.sin(-rad);
        var ldx = rdx * cos - rdy * sin;
        var ldy = rdx * sin + rdy * cos;

        var h = activeDrag.handle;
        var hasE = h.indexOf("e") !== -1;
        var hasW = h.indexOf("w") !== -1;
        var hasS = h.indexOf("s") !== -1;
        var hasN = h.indexOf("n") !== -1;

        var MIN_W = 28;
        var MIN_H = 18;

        var newW = activeDrag.startW;
        var newH = activeDrag.startH;

        if (hasE) newW = Math.max(MIN_W, activeDrag.startW + ldx);
        if (hasW) newW = Math.max(MIN_W, activeDrag.startW - ldx);
        if (hasS) newH = Math.max(MIN_H, activeDrag.startH + ldy);
        if (hasN) newH = Math.max(MIN_H, activeDrag.startH - ldy);

        // Hold Shift on corners to maintain aspect ratio
        if (e.shiftKey && (hasE || hasW) && (hasN || hasS)) {
          var aspect = activeDrag.startW / activeDrag.startH;
          if (Math.abs(ldx) >= Math.abs(ldy)) {
            newH = Math.max(MIN_H, newW / aspect);
          } else {
            newW = Math.max(MIN_W, newH * aspect);
          }
        }

        var localCxShift = 0;
        var localCyShift = 0;
        if (hasE && !hasW) localCxShift = (newW - activeDrag.startW) / 2;
        if (hasW && !hasE) localCxShift = -(newW - activeDrag.startW) / 2;
        if (hasS && !hasN) localCyShift = (newH - activeDrag.startH) / 2;
        if (hasN && !hasS) localCyShift = -(newH - activeDrag.startH) / 2;

        var cosBack = Math.cos(rad);
        var sinBack = Math.sin(rad);
        var gCxShift = localCxShift * cosBack - localCyShift * sinBack;
        var gCyShift = localCxShift * sinBack + localCyShift * cosBack;

        var newCx = activeDrag.startCx + gCxShift;
        var newCy = activeDrag.startCy + gCyShift;

        el.width = Math.round(newW);
        el.height = Math.round(newH);
        el.x = Math.round(newCx - newW / 2);
        el.y = Math.round(newCy - newH / 2);

        applyBoxGeometry(activeDrag.node, el);
        showSelectionHud(el);
      } else if (activeDrag.mode === "rotate") {
        activeDrag.moved = true;
        var angleRad = Math.atan2(e.clientY - activeDrag.centerScreenY, e.clientX - activeDrag.centerScreenX);
        var deg = (angleRad * 180) / Math.PI + 90;
        if (e.shiftKey) {
          deg = Math.round(deg / 15) * 15;
        } else {
          deg = Math.round(deg);
        }
        deg = ((deg % 360) + 360) % 360;
        if (deg > 180) deg -= 360;
        el.rotation = deg;
        applyBoxGeometry(activeDrag.node, el);
        showSelectionHud(el, "Rotate: " + deg + "°");
      }
    });

    window.addEventListener("pointerup", function () {
      clearLongPress();
      if (!activeDrag) return;
      if (activeDrag.moved) {
        pushHistory(activeDrag.preSnapshot);
        renderLayersPanel();
      }
      activeDrag = null;
      clearSnapGuides();
      hideSelectionHud();
      updateSelectionInspector();
    });

    // Double-click to edit text or media source
    dom.canvas.addEventListener("dblclick", function (e) {
      if (state.previewMode) return;
      var elNode = e.target.closest(".canvas-element");
      if (!elNode) return;
      var el = getElementById(elNode.dataset.id);
      if (!el || el.locked) return;

      if (el.type === "heading" || el.type === "text" || el.type === "quote" || el.type === "button") {
        beginInlineEdit(el.id);
      } else {
        openElementEditorModal(el);
      }
    });

    // Right-click custom multimedia context menu
    dom.canvas.addEventListener("contextmenu", function (e) {
      if (state.previewMode) return;
      e.preventDefault();
      var elNode = e.target.closest(".canvas-element");
      if (elNode) {
        var el = getElementById(elNode.dataset.id);
        if (el) {
          selectElement(el.id);
          if (global.PageCraftContextMenu) {
            global.PageCraftContextMenu.openForElement(el, e.clientX, e.clientY);
          }
          return;
        }
      }
      var rect = dom.canvas.getBoundingClientRect();
      var cx = Math.round((e.clientX - rect.left) / state.zoom);
      var cy = Math.round((e.clientY - rect.top) / state.zoom);
      if (global.PageCraftContextMenu) {
        global.PageCraftContextMenu.openForCanvas(cx, cy, e.clientX, e.clientY);
      }
    });

    // Drag & Drop from Sidebar Palette onto Canvas
    dom.canvas.addEventListener("dragover", function (e) {
      if (state.previewMode) return;
      e.preventDefault();
      dom.canvas.classList.add("drag-over");
    });
    dom.canvas.addEventListener("dragleave", function () {
      dom.canvas.classList.remove("drag-over");
    });
    dom.canvas.addEventListener("drop", function (e) {
      if (state.previewMode) return;
      e.preventDefault();
      dom.canvas.classList.remove("drag-over");
      var type = e.dataTransfer ? e.dataTransfer.getData("text/plain") : "";
      if (!type) return;
      var rect = dom.canvas.getBoundingClientRect();
      var temp = Catalog.createDefaultElement(type, 0, 0);
      var x = (e.clientX - rect.left) / state.zoom - temp.width / 2;
      var y = (e.clientY - rect.top) / state.zoom - temp.height / 2;
      insertElementAt(type, x, y);
    });

    // Bottom Canvas Height Resizer
    var heightResizeDrag = null;
    dom.canvasHeightResizer.addEventListener("pointerdown", function (e) {
      if (state.previewMode) return;
      e.preventDefault();
      heightResizeDrag = {
        startY: e.clientY,
        startH: state.page.height,
        preSnapshot: snapshotState(),
        moved: false
      };
    });
    window.addEventListener("pointermove", function (e) {
      if (!heightResizeDrag) return;
      var dy = (e.clientY - heightResizeDrag.startY) / state.zoom;
      if (Math.abs(dy) > 1) heightResizeDrag.moved = true;
      state.page.height = Math.round(clamp(heightResizeDrag.startH + dy, 400, 6000));
      renderPageSettings();
    });
    window.addEventListener("pointerup", function () {
      if (!heightResizeDrag) return;
      if (heightResizeDrag.moved) pushHistory(heightResizeDrag.preSnapshot);
      heightResizeDrag = null;
    });
  }

  /* =========================================================================
     Context Menu Lifecycle & Media Quick Replacement
     ========================================================================= */
  function closeContextMenu() {
    dom.contextMenu.classList.add("hidden");
    dom.contextMenu.innerHTML = "";
  }

  function triggerFilePicker(accept, callback, asText) {
    dom.hiddenFileInput.value = "";
    dom.hiddenFileInput.accept = accept || "*/*";
    dom.hiddenFileInput.onchange = function () {
      var file = dom.hiddenFileInput.files && dom.hiddenFileInput.files[0];
      if (!file) return;
      if (asText) {
        var reader = new FileReader();
        reader.onload = function () {
          callback({ text: String(reader.result || ""), name: file.name });
        };
        reader.onerror = function () {
          showToast("Failed to read file");
        };
        reader.readAsText(file);
        return;
      }
      Media.readFileAsDataUrl(file).then(
        function (res) {
          callback(res);
        },
        function () {
          showToast("Failed to load file");
        }
      );
    };
    dom.hiddenFileInput.click();
  }

  /* =========================================================================
     Modals: Media/Source Editor, Templates, Export HTML
     ========================================================================= */
  function openModal(title, bodyHtml, footerHtml, wide) {
    closeContextMenu();
    dom.modalTitle.textContent = title;
    dom.modalBody.innerHTML = bodyHtml;
    dom.modalFooter.innerHTML = footerHtml || "";
    dom.modalCard.classList.toggle("wide", Boolean(wide));
    dom.modalBackdrop.classList.remove("hidden");
  }

  function closeModal() {
    dom.modalBackdrop.classList.add("hidden");
    dom.modalBody.innerHTML = "";
    dom.modalFooter.innerHTML = "";
  }

  function openElementEditorModal(el) {
    if (!el) return;

    if (el.type === "image") {
      var presetsHtml = Media.PRESET_IMAGES.map(function (img, idx) {
        return (
          '<button type="button" class="preset-media-card" data-preset-img="' + idx + '">' +
            '<img src="' + Media.escapeAttr(img.src) + '" alt="' + Media.escapeAttr(img.name) + '" />' +
            '<span>' + Media.escapeHtml(img.name) + '</span>' +
          '</button>'
        );
      }).join("");

      openModal(
        "Edit Image Source & Details",
        '<div class="form-field">' +
          '<label>Image URL or Data URI</label>' +
          '<input id="m-img-src" class="form-input" type="text" value="' + Media.escapeAttr(el.src) + '" placeholder="https://example.com/photo.jpg" />' +
        '</div>' +
        '<div class="upload-dropzone" id="m-img-upload">Click here to upload a local image file (PNG, JPG, WebP, SVG)</div>' +
        '<div class="form-field">' +
          '<label>Or choose built-in artwork</label>' +
          '<div class="preset-media-grid">' + presetsHtml + '</div>' +
        '</div>' +
        '<div class="form-field">' +
          '<label>Alt Text (Accessibility)</label>' +
          '<input id="m-img-alt" class="form-input" type="text" value="' + Media.escapeAttr(el.alt || "") + '" placeholder="Describe this image" />' +
        '</div>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Changes</button>'
      );

      document.getElementById("m-img-upload").addEventListener("click", function () {
        triggerFilePicker("image/*", function (res) {
          document.getElementById("m-img-src").value = res.url;
          showToast("Loaded " + res.name);
        });
      });
      dom.modalBody.querySelectorAll("[data-preset-img]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var item = Media.PRESET_IMAGES[Number(btn.dataset.presetImg)];
          if (item) {
            document.getElementById("m-img-src").value = item.src;
            document.getElementById("m-img-alt").value = item.name;
          }
        });
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            src: document.getElementById("m-img-src").value.trim() || el.src,
            alt: document.getElementById("m-img-alt").value
          },
          { recordHistory: true }
        );
        closeModal();
        showToast("Image updated");
      });
      return;
    }

    if (el.type === "video") {
      openModal(
        "Edit Video Source",
        '<div class="form-field">' +
          '<label>Video URL (.mp4, .webm, .ogg)</label>' +
          '<input id="m-vid-src" class="form-input" type="text" value="' + Media.escapeAttr(el.src || "") + '" placeholder="https://example.com/clip.mp4" />' +
        '</div>' +
        '<div style="display:flex; gap:8px;">' +
          '<div class="upload-dropzone" id="m-vid-upload" style="flex:1;">Upload Local Video File</div>' +
          '<button type="button" class="btn btn-secondary" id="m-vid-demo" style="height:auto;">Generate Demo Clip</button>' +
        '</div>' +
        '<div class="form-field">' +
          '<label>Poster Thumbnail URL (optional)</label>' +
          '<input id="m-vid-poster" class="form-input" type="text" value="' + Media.escapeAttr(el.poster || "") + '" placeholder="Image URL shown before playing" />' +
        '</div>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Video</button>'
      );

      document.getElementById("m-vid-upload").addEventListener("click", function () {
        triggerFilePicker("video/*", function (res) {
          document.getElementById("m-vid-src").value = res.url;
          showToast("Loaded " + res.name);
        });
      });
      document.getElementById("m-vid-demo").addEventListener("click", function () {
        var btn = document.getElementById("m-vid-demo");
        btn.disabled = true;
        btn.textContent = "Generating...";
        Media.generateDemoVideoDataUrl().then(function (url) {
          btn.disabled = false;
          btn.textContent = "Generate Demo Clip";
          if (url) {
            document.getElementById("m-vid-src").value = url;
            document.getElementById("m-vid-poster").value = "";
            showToast("Demo WebM clip ready");
          } else {
            showToast("Demo video generation not supported in this browser");
          }
        });
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            src: document.getElementById("m-vid-src").value.trim(),
            poster: document.getElementById("m-vid-poster").value.trim()
          },
          { recordHistory: true }
        );
        closeModal();
        showToast("Video updated");
      });
      return;
    }

    if (el.type === "audio") {
      openModal(
        "Edit Audio Track",
        '<div class="two-col-inputs">' +
          '<div class="form-field"><label>Track Title</label><input id="m-aud-title" class="form-input" type="text" value="' + Media.escapeAttr(el.title || "") + '" /></div>' +
          '<div class="form-field"><label>Artist / Subtitle</label><input id="m-aud-artist" class="form-input" type="text" value="' + Media.escapeAttr(el.artist || "") + '" /></div>' +
        '</div>' +
        '<div class="form-field">' +
          '<label>Audio URL (.mp3, .wav, .ogg)</label>' +
          '<input id="m-aud-src" class="form-input" type="text" value="' + Media.escapeAttr(el.src || "") + '" placeholder="https://example.com/audio.mp3" />' +
        '</div>' +
        '<div style="display:flex; gap:8px;">' +
          '<div class="upload-dropzone" id="m-aud-upload" style="flex:1;">Upload Local Audio File (MP3, WAV, OGG)</div>' +
          '<button type="button" class="btn btn-secondary" id="m-aud-demo" style="height:auto;">Use Built-in Synth</button>' +
        '</div>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Audio</button>'
      );

      document.getElementById("m-aud-upload").addEventListener("click", function () {
        triggerFilePicker("audio/*", function (res) {
          document.getElementById("m-aud-src").value = res.url;
          document.getElementById("m-aud-title").value = res.name.replace(/\.[^.]+$/, "");
          showToast("Loaded " + res.name);
        });
      });
      document.getElementById("m-aud-demo").addEventListener("click", function () {
        document.getElementById("m-aud-src").value = Media.createDemoAudioDataUrl();
        document.getElementById("m-aud-title").value = "Ambient Studio Chime";
        document.getElementById("m-aud-artist").value = "Built-in Demo Audio";
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            title: document.getElementById("m-aud-title").value.trim() || "Audio Track",
            artist: document.getElementById("m-aud-artist").value.trim(),
            src: document.getElementById("m-aud-src").value.trim() || Media.createDemoAudioDataUrl()
          },
          { recordHistory: true }
        );
        closeModal();
        showToast("Audio updated");
      });
      return;
    }

    if (el.type === "embed") {
      openModal(
        "Edit Web / YouTube Embed",
        '<div class="form-field">' +
          '<label>Embed URL (YouTube, Vimeo, or Website URL)</label>' +
          '<input id="m-emb-url" class="form-input" type="text" value="' + Media.escapeAttr(el.embedUrl || "") + '" placeholder="https://www.youtube.com/watch?v=..." />' +
        '</div>' +
        '<div class="form-field">' +
          '<label>Or Custom Sandboxed HTML Snippet (optional, overrides URL)</label>' +
          '<textarea id="m-emb-html" class="form-textarea" rows="5" placeholder="<div>Hello interactive widget</div>">' + Media.escapeHtml(el.rawHtml || "") + '</textarea>' +
        '</div>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Apply Embed</button>'
      );
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            embedUrl: document.getElementById("m-emb-url").value.trim(),
            rawHtml: document.getElementById("m-emb-html").value
          },
          { recordHistory: true }
        );
        closeModal();
        showToast("Embed updated");
      });
      return;
    }

    if (el.type === "button") {
      openModal(
        "Edit Button Link & Label",
        '<div class="form-field"><label>Button Label</label><input id="m-btn-text" class="form-input" type="text" value="' + Media.escapeAttr(el.text || "") + '" /></div>' +
        '<div class="form-field"><label>Link URL (href)</label><input id="m-btn-href" class="form-input" type="text" value="' + Media.escapeAttr(el.href || "") + '" placeholder="https://example.com" /></div>' +
        '<label class="checkbox-row"><input id="m-btn-tab" type="checkbox"' + (el.newTab ? " checked" : "") + ' /><span>Open link in new tab</span></label>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Button</button>'
      );
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            text: document.getElementById("m-btn-text").value || "Button",
            href: document.getElementById("m-btn-href").value.trim() || "#",
            newTab: document.getElementById("m-btn-tab").checked
          },
          { recordHistory: true }
        );
        closeModal();
      });
      return;
    }

    if (el.type === "navbar") {
      var draftItems = JSON.parse(JSON.stringify(Catalog.normalizeNavbarItems(el)));
      openModal(
        "Edit Navbar & Submenus",
        '<div class="two-col-inputs">' +
          '<div class="form-field"><label>Brand Title</label><input id="m-nav-brand" class="form-input" type="text" value="' + Media.escapeAttr(el.brandText || "") + '" /></div>' +
          '<div class="form-field"><label>Submenu Trigger</label>' +
            '<select id="m-nav-trig" class="form-select">' +
              '<option value="hover"' + ((el.triggerMode || "hover") === "hover" ? " selected" : "") + '>Open on Hover (or Click)</option>' +
              '<option value="click"' + (el.triggerMode === "click" ? " selected" : "") + '>Open on Click Only</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        '<div class="form-field"><label>Navigation Links &amp; Dropdown Submenus</label><div id="m-nav-items-box" style="display:flex;flex-direction:column;gap:8px;"></div></div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="m-nav-add" style="align-self:flex-start;">+ Add Menu Link</button>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Navbar</button>',
        true
      );

      var box = document.getElementById("m-nav-items-box");
      function renderNavEditor() {
        box.innerHTML = "";
        draftItems.forEach(function (item, idx) {
          var card = document.createElement("div");
          card.style.cssText = "background:var(--bg-shell);border:1px solid var(--border-subtle);border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px;";
          var topRow = document.createElement("div");
          topRow.style.cssText = "display:flex;gap:6px;align-items:center;";
          topRow.innerHTML =
            '<input class="form-input" data-nav-lbl="' + idx + '" placeholder="Menu label" value="' + Media.escapeAttr(item.label || "") + '" />' +
            '<input class="form-input" data-nav-href="' + idx + '" placeholder="#section or URL" value="' + Media.escapeAttr(item.href || "#") + '" />' +
            '<button type="button" class="btn btn-secondary btn-sm" data-add-sub="' + idx + '">+ Submenu</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-nav="' + idx + '">✕</button>';
          card.appendChild(topRow);

          var subs = Array.isArray(item.submenu) ? item.submenu : [];
          if (subs.length) {
            var subWrap = document.createElement("div");
            subWrap.style.cssText = "padding-left:18px;display:flex;flex-direction:column;gap:5px;border-left:2px solid var(--border-strong);";
            subs.forEach(function (sub, sIdx) {
              var sRow = document.createElement("div");
              sRow.style.cssText = "display:flex;gap:6px;align-items:center;";
              sRow.innerHTML =
                '<input class="form-input" data-sub-lbl="' + idx + ':' + sIdx + '" placeholder="Submenu label" value="' + Media.escapeAttr(sub.label || "") + '" />' +
                '<input class="form-input" data-sub-href="' + idx + ':' + sIdx + '" placeholder="#link" value="' + Media.escapeAttr(sub.href || "#") + '" />' +
                '<button type="button" class="btn btn-ghost btn-sm" data-del-sub="' + idx + ':' + sIdx + '">✕</button>';
              subWrap.appendChild(sRow);
            });
            card.appendChild(subWrap);
          }
          box.appendChild(card);
        });

        box.querySelectorAll("[data-nav-lbl]").forEach(function (inp) {
          inp.addEventListener("input", function () { draftItems[Number(inp.dataset.navLbl)].label = inp.value; });
        });
        box.querySelectorAll("[data-nav-href]").forEach(function (inp) {
          inp.addEventListener("input", function () { draftItems[Number(inp.dataset.navHref)].href = inp.value; });
        });
        box.querySelectorAll("[data-add-sub]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var i = Number(btn.dataset.addSub);
            if (!Array.isArray(draftItems[i].submenu)) draftItems[i].submenu = [];
            draftItems[i].submenu.push({ label: "Sub Item", href: "#" });
            renderNavEditor();
          });
        });
        box.querySelectorAll("[data-del-nav]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            draftItems.splice(Number(btn.dataset.delNav), 1);
            renderNavEditor();
          });
        });
        box.querySelectorAll("[data-sub-lbl]").forEach(function (inp) {
          inp.addEventListener("input", function () {
            var parts = inp.dataset.subLbl.split(":");
            draftItems[Number(parts[0])].submenu[Number(parts[1])].label = inp.value;
          });
        });
        box.querySelectorAll("[data-sub-href]").forEach(function (inp) {
          inp.addEventListener("input", function () {
            var parts = inp.dataset.subHref.split(":");
            draftItems[Number(parts[0])].submenu[Number(parts[1])].href = inp.value;
          });
        });
        box.querySelectorAll("[data-del-sub]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var parts = btn.dataset.delSub.split(":");
            draftItems[Number(parts[0])].submenu.splice(Number(parts[1]), 1);
            renderNavEditor();
          });
        });
      }
      renderNavEditor();

      document.getElementById("m-nav-add").addEventListener("click", function () {
        draftItems.push({ label: "New Link", href: "#", submenu: [] });
        renderNavEditor();
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        var cleanItems = draftItems.filter(function (i) { return (i.label || "").trim() !== ""; });
        updateElementProps(
          el.id,
          {
            brandText: document.getElementById("m-nav-brand").value || "Brand",
            triggerMode: document.getElementById("m-nav-trig").value,
            menuItems: cleanItems,
            linksText: cleanItems.map(function (i) { return i.label; }).join(", ")
          },
          { recordHistory: true }
        );
        closeModal();
        showToast("Navbar & submenus updated");
      });
      return;
    }

    if (el.type === "dropdown") {
      var ddDraft = JSON.parse(JSON.stringify(el.items || []));
      openModal(
        "Edit Dropdown Menu",
        '<div class="two-col-inputs">' +
          '<div class="form-field"><label>Button Label</label><input id="m-dd-lbl" class="form-input" type="text" value="' + Media.escapeAttr(el.label || "Menu") + '" /></div>' +
          '<div class="form-field"><label>Trigger</label><select id="m-dd-trig" class="form-select"><option value="click"' + ((el.triggerMode || "click") === "click" ? " selected" : "") + '>Click</option><option value="hover"' + (el.triggerMode === "hover" ? " selected" : "") + '>Hover</option></select></div>' +
        '</div>' +
        '<div class="form-field"><label>Dropdown Submenu Items</label><div id="m-dd-list" style="display:flex;flex-direction:column;gap:6px;"></div></div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="m-dd-add" style="align-self:flex-start;">+ Add Item</button>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Dropdown</button>'
      );
      var ddBox = document.getElementById("m-dd-list");
      function renderDdList() {
        ddBox.innerHTML = "";
        ddDraft.forEach(function (it, i) {
          var row = document.createElement("div");
          row.style.cssText = "display:flex;gap:6px;align-items:center;";
          row.innerHTML =
            '<input class="form-input" data-dd-l="' + i + '" value="' + Media.escapeAttr(it.label || "") + '" placeholder="Label" />' +
            '<input class="form-input" data-dd-h="' + i + '" value="' + Media.escapeAttr(it.href || "#") + '" placeholder="#link" />' +
            '<button type="button" class="btn btn-ghost btn-sm" data-dd-d="' + i + '">✕</button>';
          ddBox.appendChild(row);
        });
        ddBox.querySelectorAll("[data-dd-l]").forEach(function (inp) {
          inp.addEventListener("input", function () { ddDraft[Number(inp.dataset.ddL)].label = inp.value; });
        });
        ddBox.querySelectorAll("[data-dd-h]").forEach(function (inp) {
          inp.addEventListener("input", function () { ddDraft[Number(inp.dataset.ddH)].href = inp.value; });
        });
        ddBox.querySelectorAll("[data-dd-d]").forEach(function (b) {
          b.addEventListener("click", function () { ddDraft.splice(Number(b.dataset.ddD), 1); renderDdList(); });
        });
      }
      renderDdList();
      document.getElementById("m-dd-add").addEventListener("click", function () {
        ddDraft.push({ label: "New Option", href: "#" });
        renderDdList();
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            label: document.getElementById("m-dd-lbl").value || "Menu",
            triggerMode: document.getElementById("m-dd-trig").value,
            items: ddDraft.filter(function (i) { return (i.label || "").trim() !== ""; })
          },
          { recordHistory: true }
        );
        closeModal();
      });
      return;
    }

    if (el.type === "tabs" || el.type === "accordion") {
      var isTabs = el.type === "tabs";
      var listDraft = JSON.parse(JSON.stringify((isTabs ? el.tabs : el.items) || []));
      openModal(
        isTabs ? "Edit Interactive Tabs" : "Edit Accordion / FAQ Items",
        '<div id="m-list-ed" style="display:flex;flex-direction:column;gap:8px;"></div>' +
        '<button type="button" class="btn btn-secondary btn-sm" id="m-list-add" style="align-self:flex-start;">+ Add ' + (isTabs ? "Tab" : "Item") + '</button>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Changes</button>',
        true
      );
      var lBox = document.getElementById("m-list-ed");
      function renderListEd() {
        lBox.innerHTML = "";
        listDraft.forEach(function (it, i) {
          var c = document.createElement("div");
          c.style.cssText = "background:var(--bg-shell);border:1px solid var(--border-subtle);border-radius:4px;padding:10px;display:flex;flex-direction:column;gap:6px;";
          c.innerHTML =
            '<div style="display:flex;gap:6px;align-items:center;">' +
              '<input class="form-input" data-lt="' + i + '" value="' + Media.escapeAttr(it.title || "") + '" placeholder="Title" />' +
              '<button type="button" class="btn btn-danger btn-sm" data-ld="' + i + '">✕</button>' +
            '</div>' +
            '<textarea class="form-textarea" rows="2" data-lb="' + i + '" placeholder="Content body">' + Media.escapeHtml(it.body || "") + '</textarea>';
          lBox.appendChild(c);
        });
        lBox.querySelectorAll("[data-lt]").forEach(function (inp) {
          inp.addEventListener("input", function () { listDraft[Number(inp.dataset.lt)].title = inp.value; });
        });
        lBox.querySelectorAll("[data-lb]").forEach(function (ta) {
          ta.addEventListener("input", function () { listDraft[Number(ta.dataset.lb)].body = ta.value; });
        });
        lBox.querySelectorAll("[data-ld]").forEach(function (b) {
          b.addEventListener("click", function () { listDraft.splice(Number(b.dataset.ld), 1); renderListEd(); });
        });
      }
      renderListEd();
      document.getElementById("m-list-add").addEventListener("click", function () {
        listDraft.push({ title: isTabs ? "New Tab" : "New Question", body: "Details go here." });
        renderListEd();
      });
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        var patch = isTabs ? { tabs: listDraft } : { items: listDraft };
        updateElementProps(el.id, patch, { recordHistory: true });
        closeModal();
      });
      return;
    }

    if (el.type === "quote") {
      openModal(
        "Edit Quote Card",
        '<div class="form-field"><label>Quote Text</label><textarea id="m-q-text" class="form-textarea" rows="3">' + Media.escapeHtml(el.text || "") + '</textarea></div>' +
        '<div class="form-field"><label>Attribution / Author</label><input id="m-q-author" class="form-input" type="text" value="' + Media.escapeAttr(el.author || "") + '" /></div>',
        '<button type="button" class="btn btn-secondary" id="m-cancel">Cancel</button>' +
        '<button type="button" class="btn btn-primary" id="m-save">Save Quote</button>'
      );
      document.getElementById("m-cancel").addEventListener("click", closeModal);
      document.getElementById("m-save").addEventListener("click", function () {
        updateElementProps(
          el.id,
          {
            text: document.getElementById("m-q-text").value,
            author: document.getElementById("m-q-author").value
          },
          { recordHistory: true }
        );
        closeModal();
      });
    }
  }

  function openTemplatesModal() {
    var templates = Catalog.buildStarterTemplates();
    var cardsHtml = templates
      .map(function (tpl) {
        var count = (tpl.elements || []).length;
        return (
          '<button type="button" class="template-card" data-tpl-id="' + Media.escapeAttr(tpl.id) + '">' +
            '<div class="template-card-top">' +
              '<span class="template-badge">' + Media.escapeHtml(tpl.badge) + '</span>' +
              '<span class="template-meta">' + tpl.page.width + 'px • ' + count + (count === 1 ? " item" : " items") + '</span>' +
            '</div>' +
            '<h4>' + Media.escapeHtml(tpl.name) + '</h4>' +
            '<p>' + Media.escapeHtml(tpl.description) + '</p>' +
          '</button>'
        );
      })
      .join("");

    openModal(
      "Choose a Starter Template",
      '<div class="templates-grid">' + cardsHtml + '</div>',
      '<button type="button" class="btn btn-secondary" id="m-close-tpl">Close</button>',
      true
    );

    document.getElementById("m-close-tpl").addEventListener("click", closeModal);
    dom.modalBody.querySelectorAll("[data-tpl-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var chosen = templates.find(function (t) { return t.id === btn.dataset.tplId; });
        if (!chosen) return;
        loadTemplateObject(chosen);
        closeModal();
      });
    });
  }

  function loadTemplateObject(tpl) {
    var prev = snapshotState();
    state.page = Object.assign({}, state.page, tpl.page);
    state.elements = JSON.parse(JSON.stringify(tpl.elements || []));
    state.nodeGraph = tpl.nodeGraph
      ? JSON.parse(JSON.stringify(tpl.nodeGraph))
      : { nodes: [], links: [], panX: 40, panY: 40, zoom: 1 };
    state.selectedId = null;
    state.editingId = null;
    state.viewportCache = {};
    renderAll();
    applyCompiledNodeGraph();
    pushHistory(prev);
    showToast("Loaded template: " + tpl.name);
  }

  function openExportModal() {
    if (!global.PageCraftExporter) return;
    var htmlCode = global.PageCraftExporter.generateStandaloneHtml(state.page, state.elements, state.nodeGraph);
    var jsonCode = JSON.stringify({ page: state.page, elements: state.elements, nodeGraph: state.nodeGraph }, null, 2);

    openModal(
      "Export Webpage HTML",
      '<div class="segmented-control" style="align-self:flex-start;">' +
        '<button type="button" class="seg-btn active" id="exp-tab-html">Standalone HTML</button>' +
        '<button type="button" class="seg-btn" id="exp-tab-json">Project JSON</button>' +
      '</div>' +
      '<textarea id="exp-code-area" class="code-viewer" spellcheck="false">' + Media.escapeHtml(htmlCode) + '</textarea>' +
      '<p style="margin:0; font-size:11.5px; color:var(--text-secondary);">Download as an <strong>.html</strong> file to open your built webpage directly in any browser, or save/load the project JSON.</p>',
      '<button type="button" class="btn btn-secondary" id="exp-import-json">Import JSON</button>' +
      '<button type="button" class="btn btn-secondary" id="exp-copy">Copy Code</button>' +
      '<button type="button" class="btn btn-primary" id="exp-download">Download .html</button>',
      true
    );

    var activeTab = "html";
    var area = document.getElementById("exp-code-area");
    var btnHtml = document.getElementById("exp-tab-html");
    var btnJson = document.getElementById("exp-tab-json");
    var btnDown = document.getElementById("exp-download");

    btnHtml.addEventListener("click", function () {
      activeTab = "html";
      btnHtml.classList.add("active");
      btnJson.classList.remove("active");
      area.value = htmlCode;
      btnDown.textContent = "Download .html";
    });
    btnJson.addEventListener("click", function () {
      activeTab = "json";
      btnJson.classList.add("active");
      btnHtml.classList.remove("active");
      area.value = jsonCode;
      btnDown.textContent = "Download .json";
    });

    document.getElementById("exp-copy").addEventListener("click", function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(area.value).then(function () {
          showToast("Copied to clipboard");
        });
      } else {
        area.select();
        document.execCommand("copy");
        showToast("Copied to clipboard");
      }
    });

    btnDown.addEventListener("click", function () {
      var slug = (state.page.title || "webpage").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "webpage";
      if (activeTab === "html") {
        global.PageCraftExporter.downloadFile(slug + ".html", htmlCode, "text/html");
      } else {
        global.PageCraftExporter.downloadFile(slug + ".json", jsonCode, "application/json");
      }
      showToast("Download started");
    });

    document.getElementById("exp-import-json").addEventListener("click", function () {
      triggerFilePicker(
        ".json,application/json",
        function (res) {
          try {
            var parsed = JSON.parse(res.text || "{}");
            if (parsed && parsed.page && Array.isArray(parsed.elements)) {
              var prev = snapshotState();
              state.page = Object.assign({}, state.page, parsed.page);
              state.elements = parsed.elements;
              if (parsed.nodeGraph && Array.isArray(parsed.nodeGraph.nodes)) {
                state.nodeGraph = Object.assign({ nodes: [], links: [], panX: 40, panY: 40, zoom: 1 }, parsed.nodeGraph);
              }
              state.selectedId = null;
              renderAll();
              pushHistory(prev);
              closeModal();
              showToast("Project imported");
            } else {
              showToast("Invalid PageCraft JSON file");
            }
          } catch (err) {
            showToast("Could not parse JSON");
          }
        },
        true
      );
    });
  }

  /* =========================================================================
     Preview Mode & Global Toolbar Events
     ========================================================================= */
  function switchViewportWidth(targetWidth) {
    var newW = clamp(Number(targetWidth) || 1120, 320, 2400);
    var fromW = state.page.width;
    if (newW === fromW) return;

    var prev = snapshotState();
    state.viewportCache[String(fromW)] = {
      width: fromW,
      height: state.page.height,
      elements: JSON.parse(JSON.stringify(state.elements))
    };

    if (state.autoAlignResponsive && state.elements.length > 0) {
      var cached = state.viewportCache[String(newW)];
      if (cached) {
        state.elements = JSON.parse(JSON.stringify(cached.elements));
        state.page.width = newW;
        state.page.height = cached.height;
      } else {
        var reflowed = LayoutAnim.reflowElementsToWidth(state.elements, fromW, newW, state.page.height);
        state.elements = reflowed.elements;
        state.page.width = newW;
        state.page.height = reflowed.height;
      }
      var label = newW <= 480 ? "Mobile" : newW <= 900 ? "Tablet" : "Desktop";
      showToast("Auto-aligned for " + label + " (" + newW + "px)");
    } else {
      state.page.width = newW;
    }

    renderAll();
    pushHistory(prev, true);
  }

  function autoAlignCurrentLayout() {
    if (!state.elements.length) return;
    var prev = snapshotState();
    var virtualFrom = state.page.width + 24;
    var reflowed = LayoutAnim.reflowElementsToWidth(state.elements, virtualFrom, state.page.width, state.page.height);
    state.elements = reflowed.elements;
    state.page.height = reflowed.height;
    renderAll();
    pushHistory(prev);
    showToast("Layout auto-aligned for " + state.page.width + "px");
  }

  function setLauncherDropdown(which, forceOpen) {
    var isNodes = which === "nodes";
    var panelEl = isNodes ? dom.nodeSidebar : dom.sidebar;
    var triggerEl = isNodes ? dom.btnNodeLauncher : dom.btnDesignLauncher;
    if (!panelEl) return;
    var isClosed = panelEl.classList.contains("collapsed");
    var nextOpen = typeof forceOpen === "boolean" ? forceOpen : isClosed;
    panelEl.classList.toggle("collapsed", !nextOpen);
    panelEl.classList.remove("dragging-out");
    if (triggerEl) {
      triggerEl.classList.toggle("is-open", nextOpen);
      triggerEl.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    }
  }

  function switchWorkspaceMode(mode) {
    var next = mode === "nodes" ? "nodes" : "design";
    state.workspaceMode = next;
    if (next === "nodes") {
      setLauncherDropdown("design", false);
    } else {
      setLauncherDropdown("nodes", false);
    }
    if (dom.designEditorView) dom.designEditorView.classList.toggle("hidden", next !== "design");
    if (dom.nodeEditorView) dom.nodeEditorView.classList.toggle("hidden", next !== "nodes");
    if (dom.workspaceModeTabs) {
      dom.workspaceModeTabs.querySelectorAll("[data-workspace-mode]").forEach(function (btn) {
        var active = btn.dataset.workspaceMode === next;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }
    closeContextMenu();
    if (next === "nodes" && global.PageCraftNodeEditor) {
      global.PageCraftNodeEditor.init();
      global.PageCraftNodeEditor.renderGraph();
      global.PageCraftNodeEditor.renderLivePreview(false);
    } else {
      if (global.PageCraftNodeEditor && global.PageCraftNodeEditor.cleanupLivePreview) {
        global.PageCraftNodeEditor.cleanupLivePreview();
      }
      applyCompiledNodeGraph();
    }
  }

  function openInNodeFx(elementId) {
    switchWorkspaceMode("nodes");
    if (global.PageCraftNodeEditor && elementId) {
      global.PageCraftNodeEditor.focusOrCreateElementTarget(elementId);
    }
  }

  function togglePreviewMode(force) {
    commitInlineEdit();
    closeContextMenu();
    var prevWorkspace = state.workspaceMode;
    if (prevWorkspace === "nodes") {
      switchWorkspaceMode("design");
    }
    var nextPreview = typeof force === "boolean"
      ? force
      : (prevWorkspace === "nodes" ? true : !state.previewMode);

    if (nextPreview && !state.previewMode && dom.sidebar) {
      sidebarCollapsedBeforePreview = dom.sidebar.classList.contains("collapsed");
      setLauncherDropdown("design", false);
      if (dom.btnDesignLauncher) dom.btnDesignLauncher.classList.add("hidden");
    } else if (!nextPreview && state.previewMode) {
      if (dom.btnDesignLauncher) dom.btnDesignLauncher.classList.remove("hidden");
      if (sidebarCollapsedBeforePreview !== null) {
        setLauncherDropdown("design", !sidebarCollapsedBeforePreview);
        sidebarCollapsedBeforePreview = null;
      }
    }

    state.previewMode = nextPreview;
    dom.btnPreview.classList.toggle("btn-primary", state.previewMode);
    dom.btnPreview.classList.toggle("btn-secondary", !state.previewMode);
    dom.previewExitBar.classList.toggle("hidden", !state.previewMode);
    dom.stageHint.classList.toggle("hidden", state.previewMode);
    dom.canvasHeightResizer.style.visibility = state.previewMode ? "hidden" : "visible";
    renderPageSettings();
    renderCanvas();
    updateSelectionInspector();
    applyCompiledNodeGraph();
    if (state.previewMode) {
      replayAnimations();
    }
  }

  function fitZoomToStage(maxZoomCap) {
    if (!dom.stageScroll) return;
    var availW = dom.stageScroll.clientWidth - 96;
    if (availW <= 0) return;
    var cap = maxZoomCap || 1.15;
    var fitted = clamp(availW / state.page.width, 0.35, cap);
    state.zoom = Math.round(fitted * 20) / 20;
    applyZoom();
  }

  function initToolbarAndSidebarEvents() {
    if (dom.btnToggleSidebar) {
      dom.btnToggleSidebar.addEventListener("click", function () {
        setLauncherDropdown(state.workspaceMode === "nodes" ? "nodes" : "design");
      });
    }
    if (dom.btnDesignLauncher) {
      dom.btnDesignLauncher.addEventListener("click", function (e) {
        e.stopPropagation();
        setLauncherDropdown("design");
      });
    }
    if (dom.btnNodeLauncher) {
      dom.btnNodeLauncher.addEventListener("click", function (e) {
        e.stopPropagation();
        setLauncherDropdown("nodes");
      });
    }

    function wireDropdownDragFade(panelEl, which) {
      if (!panelEl) return;
      panelEl.addEventListener("dragstart", function () {
        panelEl.classList.add("dragging-out");
      });
      var clearDragFade = function () {
        panelEl.classList.remove("dragging-out");
      };
      panelEl.addEventListener("dragend", function () {
        clearDragFade();
        setLauncherDropdown(which, false);
      });
      window.addEventListener("drop", clearDragFade);
    }
    wireDropdownDragFade(dom.sidebar, "design");
    wireDropdownDragFade(dom.nodeSidebar, "nodes");

    if (dom.workspaceModeTabs) {
      dom.workspaceModeTabs.querySelectorAll("[data-workspace-mode]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          switchWorkspaceMode(btn.dataset.workspaceMode);
        });
      });
    }

    dom.pageTitleInput.addEventListener("input", function () {
      state.page.title = dom.pageTitleInput.value || "Untitled Webpage";
      saveToStorage();
    });

    dom.btnUndo.addEventListener("click", undo);
    dom.btnRedo.addEventListener("click", redo);

    dom.viewportPresets.querySelectorAll(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchViewportWidth(Number(btn.dataset.width));
      });
    });

    if (dom.btnAutoAlign) {
      dom.btnAutoAlign.addEventListener("click", function () {
        state.autoAlignResponsive = !state.autoAlignResponsive;
        renderPageSettings();
        showToast(state.autoAlignResponsive ? "Auto-Align on screen resize: ON" : "Auto-Align on screen resize: OFF");
      });
    }
    if (dom.btnPlayAnims) {
      dom.btnPlayAnims.addEventListener("click", function () {
        replayAnimations();
        showToast("Replaying CSS animations");
      });
    }

    dom.btnZoomOut.addEventListener("click", function () {
      state.zoom = Math.round(clamp(state.zoom - 0.1, 0.3, 2) * 100) / 100;
      applyZoom();
    });
    dom.btnZoomIn.addEventListener("click", function () {
      state.zoom = Math.round(clamp(state.zoom + 0.1, 0.3, 2) * 100) / 100;
      applyZoom();
    });
    dom.btnZoomFit.addEventListener("click", function () {
      if (Math.abs(state.zoom - 1) > 0.05) {
        state.zoom = 1;
        applyZoom();
      } else {
        fitZoomToStage();
      }
    });

    dom.btnSnapToggle.addEventListener("click", function () {
      state.snapEnabled = !state.snapEnabled;
      dom.btnSnapToggle.classList.toggle("active", state.snapEnabled);
      showToast(state.snapEnabled ? "Smart snap enabled" : "Smart snap disabled");
    });

    dom.btnTemplates.addEventListener("click", openTemplatesModal);
    dom.btnClear.addEventListener("click", function () {
      if (!state.elements.length) return;
      var prev = snapshotState();
      state.elements = [];
      state.selectedId = null;
      state.editingId = null;
      renderCanvas();
      renderLayersPanel();
      pushHistory(prev);
      showToast("Canvas cleared");
    });
    dom.btnPreview.addEventListener("click", function () {
      togglePreviewMode();
    });
    dom.btnExitPreview.addEventListener("click", function () {
      togglePreviewMode(false);
    });
    dom.btnExport.addEventListener("click", openExportModal);

    // Sidebar tabs & search
    dom.sidebarTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchSidebarTab(tab.dataset.tab);
      });
    });
    dom.componentSearch.addEventListener("input", function () {
      renderPalette(dom.componentSearch.value);
    });

    // Empty state quick-add buttons
    dom.emptyCanvasState.querySelectorAll("[data-quick-add]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        addElementCentered(btn.dataset.quickAdd);
      });
    });
    if (dom.btnEmptyTemplates) {
      dom.btnEmptyTemplates.addEventListener("click", openTemplatesModal);
    }

    // Page settings inputs
    dom.pageWidthInput.addEventListener("change", function () {
      switchViewportWidth(dom.pageWidthInput.value);
    });
    if (dom.pageAutoAlign) {
      dom.pageAutoAlign.addEventListener("change", function () {
        state.autoAlignResponsive = dom.pageAutoAlign.checked;
        renderPageSettings();
      });
    }
    if (dom.btnAutoAlignNow) {
      dom.btnAutoAlignNow.addEventListener("click", autoAlignCurrentLayout);
    }
    if (dom.btnSnapAllGrid) {
      dom.btnSnapAllGrid.addEventListener("click", snapAllElementsToGrid);
    }
    if (dom.btnTidyStack) {
      dom.btnTidyStack.addEventListener("click", tidyStackElements);
    }
    if (dom.btnShortcuts) {
      dom.btnShortcuts.addEventListener("click", openShortcutsModal);
    }
    if (dom.selectionInspectorBar) {
      var syncNumericField = function (inp, propKey, minVal) {
        if (!inp) return;
        inp.addEventListener("change", function () {
          var el = getElementById(state.selectedId);
          if (!el || el.locked) return;
          var prev = snapshotState();
          var v = Number(inp.value);
          if (!isFinite(v)) v = el[propKey] || 0;
          if (minVal != null) v = Math.max(minVal, v);
          el[propKey] = Math.round(v);
          var node = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
          if (node) applyBoxGeometry(node, el);
          updateSelectionInspector();
          pushHistory(prev);
        });
      };
      syncNumericField(dom.sibX, "x");
      syncNumericField(dom.sibY, "y");
      syncNumericField(dom.sibW, "width", 20);
      syncNumericField(dom.sibH, "height", 16);
      syncNumericField(dom.sibRot, "rotation");

      dom.selectionInspectorBar.querySelectorAll("[data-sib-act]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var el = getElementById(state.selectedId);
          if (!el) return;
          var act = btn.dataset.sibAct;
          if (act === "dup") duplicateElement(el.id);
          else if (act === "del") deleteElement(el.id);
          else if (act === "node-fx") openInNodeFx(el.id);
          else applyModularLayout(el.id, act);
        });
      });
    }
    dom.pageHeightInput.addEventListener("change", function () {
      var prev = snapshotState();
      state.page.height = clamp(Number(dom.pageHeightInput.value) || 760, 400, 6000);
      renderPageSettings();
      pushHistory(prev);
    });
    dom.pageBgColor.addEventListener("input", function () {
      state.page.background = dom.pageBgColor.value;
      renderPageSettings();
      saveToStorage();
    });
    dom.pageBgColor.addEventListener("change", function () {
      pushHistory();
    });
    dom.pageBgText.addEventListener("change", function () {
      var prev = snapshotState();
      state.page.background = dom.pageBgText.value.trim() || "#ffffff";
      renderPageSettings();
      pushHistory(prev);
    });
    dom.pageBgPresets.querySelectorAll(".swatch-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var prev = snapshotState();
        state.page.background = btn.dataset.bg;
        renderPageSettings();
        pushHistory(prev);
      });
    });
    dom.pageShowGrid.addEventListener("change", function () {
      state.page.showGrid = dom.pageShowGrid.checked;
      renderPageSettings();
      saveToStorage();
    });
    dom.pageGridSize.addEventListener("change", function () {
      state.page.gridSize = clamp(Number(dom.pageGridSize.value) || 24, 4, 64);
      renderPageSettings();
      saveToStorage();
    });
    if (dom.pageFontFamily) {
      var fontsList = Media.CURATED_FONTS || [];
      dom.pageFontFamily.innerHTML = fontsList.map(function (f) {
        return '<option value="' + Media.escapeAttr(f.value) + '">' + Media.escapeHtml(f.label) + "</option>";
      }).join("");
      dom.pageFontFamily.addEventListener("change", function () {
        var prev = snapshotState();
        state.page.fontFamily = dom.pageFontFamily.value;
        renderPageSettings();
        pushHistory(prev);
      });
    }
    if (dom.pageStageBg) {
      dom.pageStageBg.addEventListener("change", function () {
        var prev = snapshotState();
        state.page.stageBackground = dom.pageStageBg.value;
        pushHistory(prev);
      });
    }

    if (dom.btnTouchMenu) {
      dom.btnTouchMenu.addEventListener("click", function () {
        var el = getElementById(state.selectedId);
        if (!el || !global.PageCraftContextMenu) return;
        var node = dom.canvasElements.querySelector('[data-id="' + el.id + '"]');
        var r = node ? node.getBoundingClientRect() : { left: 100, top: 140, width: 120 };
        global.PageCraftContextMenu.openForElement(el, Math.round(r.left + r.width / 2), Math.round(r.top + 24));
      });
    }

    // Modal close handlers
    dom.modalClose.addEventListener("click", closeModal);
    dom.modalBackdrop.addEventListener("click", function (e) {
      if (e.target === dom.modalBackdrop) closeModal();
    });

    // Global dismissal of context menu & floating + showcase popovers
    document.addEventListener("pointerdown", function (e) {
      if (!dom.contextMenu.classList.contains("hidden") && !dom.contextMenu.contains(e.target)) {
        closeContextMenu();
      }
      if (dom.sidebar && !dom.sidebar.classList.contains("collapsed")) {
        var inDesignLauncher = dom.btnDesignLauncher && dom.btnDesignLauncher.contains(e.target);
        var inTopToggle = dom.btnToggleSidebar && dom.btnToggleSidebar.contains(e.target);
        if (!dom.sidebar.contains(e.target) && !inDesignLauncher && !inTopToggle) {
          setLauncherDropdown("design", false);
        }
      }
      if (dom.nodeSidebar && !dom.nodeSidebar.classList.contains("collapsed")) {
        var inNodeLauncher = dom.btnNodeLauncher && dom.btnNodeLauncher.contains(e.target);
        var inTopToggle2 = dom.btnToggleSidebar && dom.btnToggleSidebar.contains(e.target);
        if (!dom.nodeSidebar.contains(e.target) && !inNodeLauncher && !inTopToggle2) {
          setLauncherDropdown("nodes", false);
        }
      }
    });
    dom.stageScroll.addEventListener("scroll", closeContextMenu);
  }

  function initKeyboardShortcuts() {
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement ? document.activeElement.tagName : "";
      var isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (document.activeElement && document.activeElement.isContentEditable);

      if (e.key === "Escape") {
        if (!dom.modalBackdrop.classList.contains("hidden")) {
          closeModal();
          return;
        }
        if (!dom.contextMenu.classList.contains("hidden")) {
          closeContextMenu();
          return;
        }
        if (dom.sidebar && !dom.sidebar.classList.contains("collapsed")) {
          setLauncherDropdown("design", false);
          return;
        }
        if (dom.nodeSidebar && !dom.nodeSidebar.classList.contains("collapsed")) {
          setLauncherDropdown("nodes", false);
          return;
        }
        if (state.previewMode) {
          togglePreviewMode(false);
          return;
        }
        if (state.selectedId && !isTyping) {
          selectElement(null);
        }
        return;
      }

      if (isTyping) return;

      var mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setLauncherDropdown(state.workspaceMode === "nodes" ? "nodes" : "design");
        return;
      }
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
        return;
      }

      if (state.workspaceMode === "nodes") {
        if ((e.key === "Delete" || e.key === "Backspace") && global.PageCraftNodeEditor) {
          e.preventDefault();
          global.PageCraftNodeEditor.deleteSelectedNode();
        }
        return;
      }

      var sel = getElementById(state.selectedId);
      if (!sel) return;

      if (mod && e.key.toLowerCase() === "d") {
        e.preventDefault();
        duplicateElement(sel.id);
        return;
      }
      if (mod && e.key.toLowerCase() === "c") {
        e.preventDefault();
        state.clipboard = cloneElement(sel);
        showToast("Copied " + (sel.name || sel.type));
        return;
      }
      if (mod && e.key.toLowerCase() === "v" && state.clipboard) {
        e.preventDefault();
        var prev = snapshotState();
        var pasted = cloneElement(state.clipboard);
        pasted.id = "el_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
        pasted.x = clamp(pasted.x + 24, 0, Math.max(0, state.page.width - pasted.width));
        pasted.y = clamp(pasted.y + 24, 0, Math.max(0, state.page.height - pasted.height));
        pasted.locked = false;
        state.elements.push(pasted);
        state.selectedId = pasted.id;
        renderCanvas();
        renderLayersPanel();
        pushHistory(prev);
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        deleteElement(sel.id);
        return;
      }

      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].indexOf(e.key) !== -1 && !sel.locked) {
        e.preventDefault();
        var step = e.shiftKey ? 10 : 1;
        var prevSnap = snapshotState();
        if (e.key === "ArrowUp") sel.y -= step;
        if (e.key === "ArrowDown") sel.y += step;
        if (e.key === "ArrowLeft") sel.x -= step;
        if (e.key === "ArrowRight") sel.x += step;
        var node = dom.canvasElements.querySelector('[data-id="' + sel.id + '"]');
        if (node) applyBoxGeometry(node, sel);
        pushHistory(prevSnap);
      }
    });
  }

  /* =========================================================================
     Initialization & Public API for Context Menu / Exporter
     ========================================================================= */
  function injectAnimationStyles() {
    if (!document.head || document.getElementById("pagecraft-anim-styles")) return;
    var style = document.createElement("style");
    style.id = "pagecraft-anim-styles";
    style.textContent =
      LayoutAnim.getAnimationsCss() +
      "\n" +
      (LayoutAnim.getInteractiveWidgetCss ? LayoutAnim.getInteractiveWidgetCss() : "");
    document.head.appendChild(style);
  }

  function initResizableSplitters() {
    var LAYOUT_KEY = "pagecraft_layout_prefs_v1";
    var prefs = {};
    try {
      prefs = JSON.parse(localStorage.getItem(LAYOUT_KEY) || "{}");
    } catch (e) {
      prefs = {};
    }
    function savePrefs() {
      try { localStorage.setItem(LAYOUT_KEY, JSON.stringify(prefs)); } catch (e) {}
    }

    function bindSplitter(resizerEl, panelEl, opt) {
      if (!resizerEl || !panelEl) return;
      if (prefs[opt.prefKey] && window.innerWidth > 760) {
        panelEl.style.width = clamp(prefs[opt.prefKey], opt.minW, opt.maxW) + "px";
      }
      resizerEl.addEventListener("dblclick", function () {
        panelEl.style.width = opt.defaultW + "px";
        delete prefs[opt.prefKey];
        savePrefs();
        if (opt.onResize) opt.onResize();
      });
      resizerEl.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.preventDefault();
        var startX = e.clientX;
        var startW = panelEl.getBoundingClientRect().width || opt.defaultW;
        resizerEl.classList.add("dragging");
        panelEl.style.transition = "none";

        function onMove(mv) {
          var dx = opt.fromRight ? (startX - mv.clientX) : (mv.clientX - startX);
          var maxAllowed = typeof opt.dynamicMax === "function" ? opt.dynamicMax() : opt.maxW;
          var nextW = Math.round(clamp(startW + dx, opt.minW, maxAllowed));
          panelEl.style.width = nextW + "px";
          prefs[opt.prefKey] = nextW;
          if (opt.onResize) opt.onResize();
        }
        function onUp() {
          resizerEl.classList.remove("dragging");
          panelEl.style.transition = "";
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          savePrefs();
          if (opt.onResize) opt.onResize();
        }
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }

    bindSplitter(dom.nodePreviewResizer, dom.nodeLivePane, {
      prefKey: "nodePreviewW",
      defaultW: 440,
      minW: 280,
      maxW: 900,
      dynamicMax: function () { return Math.max(360, Math.round(window.innerWidth * 0.62)); },
      fromRight: true,
      onResize: function () {
        if (global.PageCraftNodeEditor && global.PageCraftNodeEditor.handleLayoutResize) {
          global.PageCraftNodeEditor.handleLayoutResize();
        }
      }
    });
  }

  function init() {
    cacheDom();
    injectAnimationStyles();
    renderPalette("");
    loadFromStorage();
    initResizableSplitters();
    if (window.innerWidth <= 760) {
      if (state.page.width > window.innerWidth - 32) {
        fitZoomToStage(1);
      }
    } else if (dom.stageScroll && dom.stageScroll.clientWidth > 200 && state.page.width + 96 > dom.stageScroll.clientWidth) {
      fitZoomToStage(1);
    }
    renderAll();
    initCanvasInteractions();
    initToolbarAndSidebarEvents();
    initKeyboardShortcuts();

    var resizeTimer = null;
    window.addEventListener("resize", function () {
      if (!state.previewMode || !state.autoAlignResponsive) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        renderPageSettings();
        renderCanvas();
      }, 90);
    });
  }

  function renderPreviewIntoContainer(container, pageW, pageH, pageBg, elems) {
    if (!container) return;
    container.style.width = pageW + "px";
    container.style.height = pageH + "px";
    container.style.background = pageBg || "#ffffff";
    container.style.fontFamily = (state.page && state.page.fontFamily) || "system-ui, -apple-system, sans-serif";
    container.classList.add("preview-mode");
    container.innerHTML = "";
    (elems || []).forEach(function (el) {
      container.appendChild(createElementDomNode(el, true));
    });
  }

  global.PageCraftApp = {
    getState: function () { return state; },
    getElementById: getElementById,
    snapshotState: snapshotState,
    pushHistory: pushHistory,
    insertElementAt: insertElementAt,
    updateElementProps: updateElementProps,
    applyCompiledNodeGraph: applyCompiledNodeGraph,
    renderPreviewIntoContainer: renderPreviewIntoContainer,
    switchWorkspaceMode: switchWorkspaceMode,
    togglePreviewMode: togglePreviewMode,
    openInNodeFx: openInNodeFx,
    saveOnly: saveToStorage,
    replayAnimations: replayAnimations,
    switchViewportWidth: switchViewportWidth,
    autoAlignCurrentLayout: autoAlignCurrentLayout,
    duplicateElement: duplicateElement,
    deleteElement: deleteElement,
    reorderElement: reorderElement,
    toggleElementFlag: toggleElementFlag,
    beginInlineEdit: beginInlineEdit,
    openElementEditorModal: openElementEditorModal,
    triggerFilePicker: triggerFilePicker,
    closeContextMenu: closeContextMenu,
    switchSidebarTab: switchSidebarTab,
    renderAll: renderAll,
    showToast: showToast,
    pasteFromClipboard: function (x, y) {
      if (!state.clipboard) return;
      var prev = snapshotState();
      var copy = cloneElement(state.clipboard);
      copy.id = "el_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
      copy.x = Math.round(clamp(x - copy.width / 2, 0, Math.max(0, state.page.width - copy.width)));
      copy.y = Math.round(clamp(y - copy.height / 2, 0, Math.max(0, state.page.height - copy.height)));
      copy.locked = false;
      state.elements.push(copy);
      state.selectedId = copy.id;
      renderCanvas();
      renderLayersPanel();
      pushHistory(prev);
      showToast("Pasted element");
    },
    toggleMediaPreviewPlay: function (id) {
      var node = dom.canvasElements.querySelector('[data-id="' + id + '"]');
      if (!node) return null;
      var mediaEl = node.querySelector("video, audio");
      if (!mediaEl) return null;
      if (mediaEl.paused) {
        mediaEl.play().catch(function () {});
        return true;
      } else {
        mediaEl.pause();
        return false;
      }
    },
    resetImageOriginalAspect: function (id) {
      var el = getElementById(id);
      var node = dom.canvasElements.querySelector('[data-id="' + id + '"]');
      if (!el || !node) return;
      var img = node.querySelector("img");
      if (!img || !img.naturalWidth || !img.naturalHeight) return;
      var prev = snapshotState();
      var ratio = img.naturalHeight / img.naturalWidth;
      el.height = Math.max(24, Math.round(el.width * ratio));
      applyBoxGeometry(node, el);
      pushHistory(prev);
      showToast("Matched original aspect ratio");
    },
    centerElement: function (id, axis) {
      var el = getElementById(id);
      if (!el) return;
      var prev = snapshotState();
      if (axis === "x" || axis === "both") {
        el.x = Math.round((state.page.width - el.width) / 2);
      }
      if (axis === "y" || axis === "both") {
        el.y = Math.round((state.page.height - el.height) / 2);
      }
      var node = dom.canvasElements.querySelector('[data-id="' + id + '"]');
      if (node) applyBoxGeometry(node, el);
      updateSelectionInspector();
      pushHistory(prev);
    },
    applyModularLayout: applyModularLayout,
    snapAllElementsToGrid: snapAllElementsToGrid,
    tidyStackElements: tidyStackElements,
    loadTemplateObject: loadTemplateObject
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
