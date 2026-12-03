(function (global) {
  "use strict";

  var Media = global.PageCraftMedia;

  function getMenuEl() {
    return document.getElementById("context-menu");
  }

  function positionMenu(clientX, clientY) {
    var menu = getMenuEl();
    menu.classList.remove("hidden");
    menu.style.left = clientX + "px";
    menu.style.top = clientY + "px";

    var rect = menu.getBoundingClientRect();
    var vw = window.innerWidth;
    var vh = window.innerHeight;
    var left = clientX;
    var top = clientY;

    if (left + rect.width > vw - 8) {
      left = Math.max(8, vw - rect.width - 8);
    }
    if (top + rect.height > vh - 8) {
      top = Math.max(8, vh - rect.height - 8);
    }
    menu.style.left = left + "px";
    menu.style.top = top + "px";
  }

  /* =========================================================================
     UI Builder Primitives for the Context Menu
     ========================================================================= */
  function addSectionLabel(parent, text) {
    var lbl = document.createElement("div");
    lbl.className = "ctx-section-label";
    lbl.textContent = text;
    parent.appendChild(lbl);
  }

  function addSep(parent) {
    var sep = document.createElement("div");
    sep.className = "ctx-sep";
    parent.appendChild(sep);
  }

  function addItem(parent, label, shortcut, onClick, opts) {
    var options = opts || {};
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "ctx-item" + (options.danger ? " danger" : "");
    btn.innerHTML =
      '<span class="ctx-item-left">' + Media.escapeHtml(label) + "</span>" +
      (shortcut ? '<span class="ctx-shortcut">' + Media.escapeHtml(shortcut) + "</span>" : "");
    btn.addEventListener("click", function () {
      onClick();
      if (!options.keepOpen) {
        global.PageCraftApp.closeContextMenu();
      }
    });
    parent.appendChild(btn);
    return btn;
  }

  function addSlider(parent, label, min, max, step, value, unit, onLiveChange) {
    var App = global.PageCraftApp;
    var block = document.createElement("div");
    block.className = "ctx-control-block";

    var row = document.createElement("div");
    row.className = "ctx-inline-row";
    var lbl = document.createElement("span");
    lbl.className = "ctx-inline-label";
    lbl.textContent = label;
    var valSpan = document.createElement("span");
    valSpan.className = "ctx-inline-val";
    valSpan.textContent = value + (unit || "");
    row.appendChild(lbl);
    row.appendChild(valSpan);

    var slider = document.createElement("input");
    slider.type = "range";
    slider.className = "ctx-slider";
    slider.min = min;
    slider.max = max;
    slider.step = step;
    slider.value = value;

    var preSnap = null;
    slider.addEventListener("pointerdown", function () {
      preSnap = App.snapshotState();
    });
    slider.addEventListener("input", function () {
      var num = Number(slider.value);
      valSpan.textContent = num + (unit || "");
      onLiveChange(num);
    });
    slider.addEventListener("change", function () {
      if (preSnap) {
        App.pushHistory(preSnap);
        preSnap = null;
      } else {
        App.pushHistory();
      }
    });

    block.appendChild(row);
    block.appendChild(slider);
    parent.appendChild(block);
  }

  function addSegmented(parent, options, currentVal, onSelect) {
    var block = document.createElement("div");
    block.className = "ctx-control-block";
    var row = document.createElement("div");
    row.className = "ctx-seg-row";

    options.forEach(function (opt) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ctx-seg-btn" + (opt.value === currentVal ? " active" : "");
      btn.textContent = opt.label;
      btn.addEventListener("click", function () {
        row.querySelectorAll(".ctx-seg-btn").forEach(function (b) {
          b.classList.remove("active");
        });
        btn.classList.add("active");
        onSelect(opt.value);
      });
      row.appendChild(btn);
    });

    block.appendChild(row);
    parent.appendChild(block);
  }

  function addColorControl(parent, label, currentColor, swatches, onLiveChange, allowTransparent) {
    var App = global.PageCraftApp;
    var block = document.createElement("div");
    block.className = "ctx-control-block";

    var header = document.createElement("div");
    header.className = "ctx-inline-row";
    var lbl = document.createElement("span");
    lbl.className = "ctx-inline-label";
    lbl.textContent = label;
    header.appendChild(lbl);
    block.appendChild(header);

    var row = document.createElement("div");
    row.className = "ctx-color-row";

    if (allowTransparent) {
      var noneBtn = document.createElement("button");
      noneBtn.type = "button";
      noneBtn.className = "ctx-swatch";
      noneBtn.title = "Transparent";
      noneBtn.style.background = "linear-gradient(135deg, #242424 45%, #a3a3a3 48%, #242424 52%)";
      noneBtn.addEventListener("click", function () {
        var pre = App.snapshotState();
        onLiveChange("transparent");
        App.pushHistory(pre);
      });
      row.appendChild(noneBtn);
    }

    swatches.forEach(function (hex) {
      var sw = document.createElement("button");
      sw.type = "button";
      sw.className = "ctx-swatch";
      sw.style.background = hex;
      sw.title = hex;
      sw.addEventListener("click", function () {
        var pre = App.snapshotState();
        onLiveChange(hex);
        App.pushHistory(pre);
      });
      row.appendChild(sw);
    });

    var picker = document.createElement("input");
    picker.type = "color";
    picker.className = "ctx-color-picker";
    picker.value = /^#[0-9a-f]{6}$/i.test(currentColor || "") ? currentColor : "#262626";
    var preSnap = null;
    picker.addEventListener("pointerdown", function () {
      preSnap = App.snapshotState();
    });
    picker.addEventListener("input", function () {
      onLiveChange(picker.value);
    });
    picker.addEventListener("change", function () {
      if (preSnap) {
        App.pushHistory(preSnap);
        preSnap = null;
      }
    });
    row.appendChild(picker);

    block.appendChild(row);
    parent.appendChild(block);
  }

  function addToggleGrid(parent, items) {
    var grid = document.createElement("div");
    grid.className = "ctx-toggle-grid";

    items.forEach(function (item) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ctx-toggle-chip" + (item.active ? " active" : "");
      btn.textContent = item.label;
      btn.addEventListener("click", function () {
        var next = !btn.classList.contains("active");
        btn.classList.toggle("active", next);
        item.onToggle(next);
      });
      grid.appendChild(btn);
    });

    parent.appendChild(grid);
  }

  /* =========================================================================
     Element-Specific Multimedia Menus
     ========================================================================= */
  function appendTextControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, el.type === "quote" ? "Quote Formatting" : "Typography");

    addItem(menu, "Edit Text Inline", "Dbl-Click", function () {
      App.beginInlineEdit(el.id);
    });
    if (el.type === "quote") {
      addItem(menu, "Edit Quote & Author...", "", function () {
        App.openElementEditorModal(el);
      });
    }

    var fontBlock = document.createElement("div");
    fontBlock.className = "ctx-control-block";
    var select = document.createElement("select");
    select.className = "ctx-select";
    var fonts = Media.CURATED_FONTS || [
      { label: "Modern Sans", value: "system-ui, -apple-system, sans-serif" },
      { label: "Editorial Serif (Georgia)", value: "Georgia, serif" },
      { label: "Monospace (Code)", value: '"Cascadia Code", Consolas, monospace' },
      { label: "Rounded Sans (Trebuchet)", value: '"Trebuchet MS", sans-serif' },
      { label: "Classic Times", value: '"Times New Roman", serif' }
    ];
    fonts.forEach(function (f) {
      var opt = document.createElement("option");
      opt.value = f.value;
      opt.textContent = f.label;
      if (el.fontFamily === f.value) opt.selected = true;
      select.appendChild(opt);
    });
    select.addEventListener("change", function () {
      App.updateElementProps(el.id, { fontFamily: select.value }, { inPlace: true, recordHistory: true });
    });
    fontBlock.appendChild(select);
    menu.appendChild(fontBlock);

    addSlider(menu, "Font Size", 11, 76, 1, el.fontSize || 16, "px", function (v) {
      App.updateElementProps(el.id, { fontSize: v }, { inPlace: true });
    });
    addSlider(menu, "Letter Spacing", -2, 12, 0.5, el.letterSpacing || 0, "px", function (v) {
      App.updateElementProps(el.id, { letterSpacing: v }, { inPlace: true });
    });
    addSlider(menu, "Line Height", 1.0, 2.4, 0.05, el.lineHeight != null ? el.lineHeight : (el.type === "quote" ? 1.45 : 1.4), "", function (v) {
      App.updateElementProps(el.id, { lineHeight: v }, { inPlace: true });
    });

    // Style & Alignment quick buttons
    var fmtBlock = document.createElement("div");
    fmtBlock.className = "ctx-control-block";
    var fmtRow = document.createElement("div");
    fmtRow.className = "ctx-seg-row";
    var formatBtns = [
      {
        label: "B",
        active: el.fontWeight === "700" || el.fontWeight === "bold",
        onClick: function (btn) {
          var isBold = btn.classList.toggle("active");
          App.updateElementProps(el.id, { fontWeight: isBold ? "700" : "400" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "I",
        active: el.fontStyle === "italic",
        onClick: function (btn) {
          var isIt = btn.classList.toggle("active");
          App.updateElementProps(el.id, { fontStyle: isIt ? "italic" : "normal" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "U",
        active: el.textDecoration === "underline",
        onClick: function (btn) {
          var isU = btn.classList.toggle("active");
          App.updateElementProps(el.id, { textDecoration: isU ? "underline" : "none" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "L",
        active: (el.textAlign || "left") === "left",
        onClick: function () {
          App.updateElementProps(el.id, { textAlign: "left" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "C",
        active: el.textAlign === "center",
        onClick: function () {
          App.updateElementProps(el.id, { textAlign: "center" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "R",
        active: el.textAlign === "right",
        onClick: function () {
          App.updateElementProps(el.id, { textAlign: "right" }, { inPlace: true, recordHistory: true });
        }
      }
    ];
    formatBtns.forEach(function (fb) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ctx-seg-btn" + (fb.active ? " active" : "");
      b.textContent = fb.label;
      b.addEventListener("click", function () {
        if (fb.label === "L" || fb.label === "C" || fb.label === "R") {
          fmtRow.querySelectorAll(".ctx-seg-btn").forEach(function (node) {
            if (["L", "C", "R"].indexOf(node.textContent) !== -1) node.classList.remove("active");
          });
          b.classList.add("active");
        }
        fb.onClick(b);
      });
      fmtRow.appendChild(b);
    });
    fmtBlock.appendChild(fmtRow);
    menu.appendChild(fmtBlock);

    addColorControl(menu, "Text Color", el.color, ["#0d0d0d", "#475569", "#ffffff", "#4f46e5", "#ec4899", "#059669"], function (c) {
      App.updateElementProps(el.id, { color: c }, { inPlace: true });
    });

    addColorControl(menu, "Background", el.bgColor, ["#ffffff", "#f1f5f9", "#fef3c7", "#0f172a", "#4f46e5", "#0d0d0d"], function (c) {
      App.updateElementProps(el.id, { bgColor: c }, { inPlace: true });
    }, true);

    if (el.type === "heading" || el.type === "text") {
      addToggleGrid(menu, [
        {
          label: "Text Shadow",
          active: Boolean(el.textShadow),
          onToggle: function (v) {
            App.updateElementProps(el.id, { textShadow: v }, { inPlace: true, recordHistory: true });
          }
        }
      ]);
    }
  }

  function appendImageControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Image Multimedia");

    addItem(menu, "Change Image / Gallery...", "", function () {
      App.openElementEditorModal(el);
    });
    addItem(menu, "Upload Image File...", "", function () {
      App.triggerFilePicker("image/*", function (res) {
        App.updateElementProps(el.id, { src: res.url, alt: res.name }, { recordHistory: true });
        App.showToast("Replaced image with " + res.name);
      });
    });

    addSectionLabel(menu, "Fit Mode");
    addSegmented(
      menu,
      [
        { label: "Cover", value: "cover" },
        { label: "Contain", value: "contain" },
        { label: "Stretch", value: "fill" }
      ],
      el.objectFit || "cover",
      function (val) {
        App.updateElementProps(el.id, { objectFit: val }, { inPlace: true, recordHistory: true });
      }
    );

    addToggleGrid(menu, [
      {
        label: "Flip Horiz",
        active: Boolean(el.flipX),
        onToggle: function (v) {
          App.updateElementProps(el.id, { flipX: v }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Flip Vert",
        active: Boolean(el.flipY),
        onToggle: function (v) {
          App.updateElementProps(el.id, { flipY: v }, { inPlace: true, recordHistory: true });
        }
      }
    ]);

    addItem(menu, "Match Natural Aspect Ratio", "", function () {
      App.resetImageOriginalAspect(el.id);
    });

    addSectionLabel(menu, "Filter Presets");
    var presets = Media.IMAGE_FILTER_PRESETS || [];
    if (presets.length) {
      var presetGrid = document.createElement("div");
      presetGrid.className = "ctx-toggle-grid";
      presets.forEach(function (pr) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "ctx-toggle-chip";
        b.textContent = pr.label;
        b.addEventListener("click", function () {
          App.updateElementProps(el.id, { filters: Object.assign({}, pr.filters) }, { inPlace: true, recordHistory: true });
          App.showToast("Applied " + pr.label + " filter preset");
        });
        presetGrid.appendChild(b);
      });
      menu.appendChild(presetGrid);
    }

    addSectionLabel(menu, "Image Filters");
    var f = el.filters || { brightness: 100, contrast: 100, saturate: 100, hueRotate: 0, blur: 0, grayscale: 0, sepia: 0 };

    addSlider(menu, "Brightness", 40, 180, 2, f.brightness != null ? f.brightness : 100, "%", function (v) {
      App.updateElementProps(el.id, { filters: { brightness: v } }, { inPlace: true });
    });
    addSlider(menu, "Contrast", 40, 180, 2, f.contrast != null ? f.contrast : 100, "%", function (v) {
      App.updateElementProps(el.id, { filters: { contrast: v } }, { inPlace: true });
    });
    addSlider(menu, "Saturation", 0, 200, 5, f.saturate != null ? f.saturate : 100, "%", function (v) {
      App.updateElementProps(el.id, { filters: { saturate: v } }, { inPlace: true });
    });
    addSlider(menu, "Hue Rotate", 0, 360, 5, f.hueRotate || 0, "°", function (v) {
      App.updateElementProps(el.id, { filters: { hueRotate: v } }, { inPlace: true });
    });
    addSlider(menu, "Blur", 0, 14, 0.5, f.blur || 0, "px", function (v) {
      App.updateElementProps(el.id, { filters: { blur: v } }, { inPlace: true });
    });

    addToggleGrid(menu, [
      {
        label: "Grayscale",
        active: (f.grayscale || 0) > 0,
        onToggle: function (v) {
          App.updateElementProps(el.id, { filters: { grayscale: v ? 100 : 0 } }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Sepia",
        active: (f.sepia || 0) > 0,
        onToggle: function (v) {
          App.updateElementProps(el.id, { filters: { sepia: v ? 100 : 0 } }, { inPlace: true, recordHistory: true });
        }
      }
    ]);

    addItem(menu, "Reset All Image Filters", "", function () {
      App.updateElementProps(
        el.id,
        { filters: { brightness: 100, contrast: 100, saturate: 100, hueRotate: 0, blur: 0, grayscale: 0, sepia: 0 } },
        { inPlace: true, recordHistory: true }
      );
    });
  }

  function appendVideoControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Video Multimedia");

    addItem(menu, "Change Video Source / Poster...", "", function () {
      App.openElementEditorModal(el);
    });
    addItem(menu, "Upload Local Video File...", "", function () {
      App.triggerFilePicker("video/*", function (res) {
        App.updateElementProps(el.id, { src: res.url, poster: "" }, { recordHistory: true });
        App.showToast("Loaded video: " + res.name);
      });
    });
    if (el.src) {
      addItem(menu, "Play / Pause Preview", "", function () {
        App.toggleMediaPreviewPlay(el.id);
      }, { keepOpen: true });
    }

    addSectionLabel(menu, "Playback Options");
    addToggleGrid(menu, [
      {
        label: "Controls",
        active: el.controls !== false,
        onToggle: function (v) {
          App.updateElementProps(el.id, { controls: v }, { recordHistory: true });
        }
      },
      {
        label: "Loop",
        active: Boolean(el.loop),
        onToggle: function (v) {
          App.updateElementProps(el.id, { loop: v }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Muted",
        active: Boolean(el.muted),
        onToggle: function (v) {
          App.updateElementProps(el.id, { muted: v }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Autoplay",
        active: Boolean(el.autoplay),
        onToggle: function (v) {
          App.updateElementProps(el.id, { autoplay: v }, { recordHistory: true });
        }
      }
    ]);

    addSectionLabel(menu, "Playback Speed");
    addSegmented(
      menu,
      [
        { label: "0.5×", value: 0.5 },
        { label: "1×", value: 1 },
        { label: "1.5×", value: 1.5 },
        { label: "2×", value: 2 }
      ],
      el.playbackRate || 1,
      function (val) {
        App.updateElementProps(el.id, { playbackRate: val }, { inPlace: true, recordHistory: true });
      }
    );

    addSectionLabel(menu, "Video Fit");
    addSegmented(
      menu,
      [
        { label: "Cover", value: "cover" },
        { label: "Contain", value: "contain" }
      ],
      el.objectFit || "cover",
      function (val) {
        App.updateElementProps(el.id, { objectFit: val }, { inPlace: true, recordHistory: true });
      }
    );
  }

  function appendAudioControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Audio Multimedia");

    addItem(menu, "Edit Track Title / URL...", "", function () {
      App.openElementEditorModal(el);
    });
    addItem(menu, "Upload Audio File (MP3/WAV)...", "", function () {
      App.triggerFilePicker("audio/*", function (res) {
        App.updateElementProps(
          el.id,
          { src: res.url, title: res.name.replace(/\.[^.]+$/, "") },
          { recordHistory: true }
        );
        App.showToast("Loaded audio: " + res.name);
      });
    });
    addItem(menu, "Play / Pause Audio", "", function () {
      App.toggleMediaPreviewPlay(el.id);
    }, { keepOpen: true });

    addSectionLabel(menu, "Player Layout");
    addSegmented(
      menu,
      [
        { label: "Styled Card", value: "card" },
        { label: "Minimal Bar", value: "minimal" }
      ],
      el.styleMode || "card",
      function (val) {
        App.updateElementProps(el.id, { styleMode: val }, { recordHistory: true });
      }
    );

    addToggleGrid(menu, [
      {
        label: "Controls",
        active: el.controls !== false,
        onToggle: function (v) {
          App.updateElementProps(el.id, { controls: v }, { recordHistory: true });
        }
      },
      {
        label: "Loop",
        active: Boolean(el.loop),
        onToggle: function (v) {
          App.updateElementProps(el.id, { loop: v }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Muted",
        active: Boolean(el.muted),
        onToggle: function (v) {
          App.updateElementProps(el.id, { muted: v }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: "Autoplay",
        active: Boolean(el.autoplay),
        onToggle: function (v) {
          App.updateElementProps(el.id, { autoplay: v }, { recordHistory: true });
        }
      }
    ]);

    addSlider(menu, "Volume", 0, 100, 5, Math.round((el.volume != null ? el.volume : 0.9) * 100), "%", function (v) {
      App.updateElementProps(el.id, { volume: v / 100 }, { inPlace: true });
    });

    addSectionLabel(menu, "Playback Speed");
    addSegmented(
      menu,
      [
        { label: "0.75×", value: 0.75 },
        { label: "1×", value: 1 },
        { label: "1.5×", value: 1.5 },
        { label: "2×", value: 2 }
      ],
      el.playbackRate || 1,
      function (val) {
        App.updateElementProps(el.id, { playbackRate: val }, { inPlace: true, recordHistory: true });
      }
    );

    addColorControl(menu, "Player Background", el.bgColor, ["#121212", "#1e293b", "#312e81", "#ffffff", "#f1f5f9"], function (c) {
      var textCol = c === "#ffffff" || c === "#f1f5f9" ? "#0f172a" : "#f8fafc";
      App.updateElementProps(el.id, { bgColor: c, color: textCol }, { inPlace: true });
    });
    addColorControl(menu, "Accent Color", el.accentColor, ["#ffffff", "#6366f1", "#ec4899", "#10b981", "#38bdf8"], function (c) {
      App.updateElementProps(el.id, { accentColor: c }, { inPlace: true });
    });
  }

  function appendButtonControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Button Properties");
    addItem(menu, "Edit Label & Link URL...", "", function () {
      App.openElementEditorModal(el);
    });
    addItem(menu, "Edit Label Inline", "", function () {
      App.beginInlineEdit(el.id);
    });
    addSegmented(
      menu,
      [
        { label: "Solid", value: "solid" },
        { label: "Outline", value: "outline" },
        { label: "Soft", value: "soft" },
        { label: "Pill", value: "pill" }
      ],
      el.buttonVariant || "solid",
      function (val) {
        App.updateElementProps(el.id, { buttonVariant: val }, { inPlace: true, recordHistory: true });
      }
    );
    addSlider(menu, "Font Size", 12, 28, 1, el.fontSize || 15, "px", function (v) {
      App.updateElementProps(el.id, { fontSize: v }, { inPlace: true });
    });
    addSlider(menu, "Letter Spacing", -1, 8, 0.5, el.letterSpacing || 0, "px", function (v) {
      App.updateElementProps(el.id, { letterSpacing: v }, { inPlace: true });
    });
    addColorControl(menu, "Button Fill", el.bgColor, ["#141414", "#4f46e5", "#ec4899", "#10b981", "#06b6d4", "#ffffff"], function (c) {
      App.updateElementProps(el.id, { bgColor: c }, { inPlace: true });
    });
    addColorControl(menu, "Label Color", el.color, ["#ffffff", "#0f172a", "#fef08a", "#22d3ee"], function (c) {
      App.updateElementProps(el.id, { color: c }, { inPlace: true });
    });
  }

  function appendShapeControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Shape Properties");
    addSegmented(
      menu,
      [
        { label: "Rect", value: "rect" },
        { label: "Rounded", value: "rounded" },
        { label: "Pill", value: "pill" },
        { label: "Circle", value: "circle" }
      ],
      el.shapeKind || "rounded",
      function (val) {
        var r = val === "rect" ? 0 : val === "rounded" ? 16 : val === "pill" ? 999 : 9999;
        App.updateElementProps(el.id, { shapeKind: val, borderRadius: r }, { inPlace: true, recordHistory: true });
      }
    );
    addColorControl(menu, "Fill Color", el.bgColor, ["#ffffff", "#eef2ff", "#6366f1", "#ec4899", "#0f172a", "#141414"], function (c) {
      App.updateElementProps(el.id, { bgColor: c }, { inPlace: true });
    });
    addColorControl(menu, "Border Color", el.borderColor, ["#cbd5e1", "#6366f1", "#22d3ee", "#141414"], function (c) {
      App.updateElementProps(el.id, { borderColor: c }, { inPlace: true });
    }, true);
    addSlider(menu, "Border Width", 0, 12, 1, el.borderWidth || 0, "px", function (v) {
      App.updateElementProps(el.id, { borderWidth: v }, { inPlace: true });
    });
  }

  function appendDividerControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Divider Style");
    addSegmented(
      menu,
      [
        { label: "Solid", value: "solid" },
        { label: "Dashed", value: "dashed" },
        { label: "Dotted", value: "dotted" }
      ],
      el.lineStyle || "solid",
      function (val) {
        App.updateElementProps(el.id, { lineStyle: val }, { inPlace: true, recordHistory: true });
      }
    );
    addSlider(menu, "Thickness", 1, 12, 1, el.lineThickness || 2, "px", function (v) {
      App.updateElementProps(el.id, { lineThickness: v }, { inPlace: true });
    });
    addColorControl(menu, "Line Color", el.lineColor, ["#e5e5e5", "#a3a3a3", "#737373", "#404040", "#141414"], function (c) {
      App.updateElementProps(el.id, { lineColor: c }, { inPlace: true });
    });
  }

  function appendEmbedControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Embed Settings");
    addItem(menu, "Edit Embed URL / HTML...", "", function () {
      App.openElementEditorModal(el);
    });
    addToggleGrid(menu, [
      {
        label: "Allow Fullscreen",
        active: Boolean(el.allowFullscreen),
        onToggle: function (v) {
          App.updateElementProps(el.id, { allowFullscreen: v }, { recordHistory: true });
        }
      }
    ]);
  }

  function appendNavbarControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Navbar & Submenus");
    addItem(menu, "Edit Brand, Links & Submenus...", "", function () {
      App.openElementEditorModal(el);
    });
    addSegmented(
      menu,
      [
        { label: "Hover Open", value: "hover" },
        { label: "Click Open", value: "click" }
      ],
      el.triggerMode || "hover",
      function (val) {
        App.updateElementProps(el.id, { triggerMode: val }, { recordHistory: true });
      }
    );
    addSlider(menu, "Font Size", 12, 24, 1, el.fontSize || 15, "px", function (v) {
      App.updateElementProps(el.id, { fontSize: v }, { inPlace: true });
    });
    addColorControl(menu, "Bar Background", el.bgColor, ["#0d0d0d", "#262626", "#525252", "#ffffff"], function (c) {
      App.updateElementProps(el.id, { bgColor: c }, { inPlace: true });
    });
    addColorControl(menu, "Text Color", el.color, ["#f5f5f5", "#141414", "#c7c7c7"], function (c) {
      App.updateElementProps(el.id, { color: c }, { inPlace: true });
    });
    addColorControl(menu, "Submenu Fill", el.submenuBg, ["#ffffff", "#f2f2f2", "#262626", "#0d0d0d"], function (c) {
      var txt = c === "#262626" || c === "#0d0d0d" ? "#f5f5f5" : "#141414";
      App.updateElementProps(el.id, { submenuBg: c, submenuText: txt }, { inPlace: true });
    });
  }

  function appendDropdownControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, "Dropdown Menu");
    addItem(menu, "Edit Label & Menu Items...", "", function () {
      App.openElementEditorModal(el);
    });
    addSegmented(
      menu,
      [
        { label: "Click Open", value: "click" },
        { label: "Hover Open", value: "hover" }
      ],
      el.triggerMode || "click",
      function (val) {
        App.updateElementProps(el.id, { triggerMode: val }, { recordHistory: true });
      }
    );
    addSlider(menu, "Font Size", 12, 22, 1, el.fontSize || 14, "px", function (v) {
      App.updateElementProps(el.id, { fontSize: v }, { inPlace: true });
    });
    addColorControl(menu, "Button Background", el.bgColor, ["#ffffff", "#ebebeb", "#262626", "#0d0d0d"], function (c) {
      var txt = c === "#0d0d0d" || c === "#262626" ? "#ffffff" : "#141414";
      App.updateElementProps(el.id, { bgColor: c, color: txt }, { inPlace: true });
    });
  }

  function appendTabsOrAccordionControls(menu, el) {
    var App = global.PageCraftApp;
    addSectionLabel(menu, el.type === "tabs" ? "Interactive Tabs" : "Accordion / FAQ");
    addItem(menu, el.type === "tabs" ? "Edit Tabs & Content..." : "Edit Questions & Answers...", "", function () {
      App.openElementEditorModal(el);
    });
    addSlider(menu, "Font Size", 12, 22, 1, el.fontSize || 14, "px", function (v) {
      App.updateElementProps(el.id, { fontSize: v }, { inPlace: true });
    });
    addColorControl(menu, "Card Background", el.bgColor, ["#ffffff", "#ebebeb", "#262626", "#0d0d0d"], function (c) {
      var txt = c === "#262626" || c === "#0d0d0d" ? "#f5f5f5" : "#141414";
      App.updateElementProps(el.id, { bgColor: c, color: txt }, { inPlace: true });
    });
    addColorControl(menu, "Accent Color", el.accentColor, ["#0d0d0d", "#404040", "#8c8c8c", "#d4d4d4"], function (c) {
      App.updateElementProps(el.id, { accentColor: c }, { inPlace: true });
    });
  }

  function appendAnimationControls(menu, el) {
    var App = global.PageCraftApp;
    var LayoutAnim = global.PageCraftLayoutAnim;
    if (!LayoutAnim) return;

    var anim = el.animation || {
      name: "none",
      duration: 0.7,
      delay: 0,
      easing: "ease-out",
      iteration: "1",
      hoverEffect: "none"
    };

    addSectionLabel(menu, "CSS Animation & Hover");

    var animBlock = document.createElement("div");
    animBlock.className = "ctx-control-block";

    var animSelect = document.createElement("select");
    animSelect.className = "ctx-select";
    LayoutAnim.ANIMATION_PRESETS.forEach(function (preset) {
      var opt = document.createElement("option");
      opt.value = preset.value;
      opt.textContent = "Anim: " + preset.label;
      if ((anim.name || "none") === preset.value) opt.selected = true;
      animSelect.appendChild(opt);
    });

    var hoverSelect = document.createElement("select");
    hoverSelect.className = "ctx-select";
    LayoutAnim.HOVER_PRESETS.forEach(function (hp) {
      var opt = document.createElement("option");
      opt.value = hp.value;
      opt.textContent = "Hover: " + hp.label;
      if ((anim.hoverEffect || "none") === hp.value) opt.selected = true;
      hoverSelect.appendChild(opt);
    });

    animBlock.appendChild(animSelect);
    animBlock.appendChild(hoverSelect);
    menu.appendChild(animBlock);

    var detailsBox = document.createElement("div");
    menu.appendChild(detailsBox);

    function renderAnimDetails(currentAnim) {
      detailsBox.innerHTML = "";
      if (!currentAnim || !currentAnim.name || currentAnim.name === "none") return;

      addSlider(detailsBox, "Duration", 0.2, 4.0, 0.1, currentAnim.duration != null ? currentAnim.duration : 0.7, "s", function (v) {
        App.updateElementProps(el.id, { animation: { duration: v } }, { inPlace: true });
      });
      addSlider(detailsBox, "Delay", 0, 2.5, 0.1, currentAnim.delay != null ? currentAnim.delay : 0, "s", function (v) {
        App.updateElementProps(el.id, { animation: { delay: v } }, { inPlace: true });
      });

      var easeBlock = document.createElement("div");
      easeBlock.className = "ctx-control-block";
      var easeSelect = document.createElement("select");
      easeSelect.className = "ctx-select";
      LayoutAnim.EASING_PRESETS.forEach(function (ep) {
        var opt = document.createElement("option");
        opt.value = ep.value;
        opt.textContent = "Easing: " + ep.label;
        if ((currentAnim.easing || "ease-out") === ep.value) opt.selected = true;
        easeSelect.appendChild(opt);
      });
      easeSelect.addEventListener("change", function () {
        App.updateElementProps(el.id, { animation: { easing: easeSelect.value } }, { inPlace: true, recordHistory: true });
        App.replayAnimations(el.id);
      });
      easeBlock.appendChild(easeSelect);
      detailsBox.appendChild(easeBlock);

      addToggleGrid(detailsBox, [
        {
          label: "Loop Forever",
          active: currentAnim.iteration === "infinite",
          onToggle: function (v) {
            App.updateElementProps(el.id, { animation: { iteration: v ? "infinite" : "1" } }, { inPlace: true, recordHistory: true });
            App.replayAnimations(el.id);
          }
        },
        {
          label: "▶ Replay",
          active: false,
          onToggle: function () {
            App.replayAnimations(el.id);
          }
        }
      ]);
    }

    renderAnimDetails(anim);

    animSelect.addEventListener("change", function () {
      var val = animSelect.value;
      var nextIter = (val === "pulse" || val === "float" || val === "wiggle" || val === "spinSlow" || val === "heartbeat") ? "infinite" : "1";
      App.updateElementProps(el.id, { animation: { name: val, iteration: nextIter } }, { inPlace: true, recordHistory: true });
      App.replayAnimations(el.id);
      renderAnimDetails(el.animation);
      var menuNode = getMenuEl();
      var r = menuNode.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) {
        menuNode.style.top = Math.max(8, window.innerHeight - r.height - 8) + "px";
      }
    });

    hoverSelect.addEventListener("change", function () {
      App.updateElementProps(el.id, { animation: { hoverEffect: hoverSelect.value } }, { inPlace: true, recordHistory: true });
    });
  }

  /* =========================================================================
     Public Open Methods
     ========================================================================= */
  function openForElement(el, clientX, clientY) {
    var App = global.PageCraftApp;
    var menu = getMenuEl();
    menu.innerHTML = "";

    var header = document.createElement("div");
    header.className = "ctx-header";
    header.innerHTML =
      '<span class="ctx-title">' + Media.escapeHtml(el.name || el.type) + "</span>" +
      '<span class="ctx-dims">' + el.width + " × " + el.height + "</span>";
    menu.appendChild(header);

    if (el.type === "heading" || el.type === "text" || el.type === "quote") {
      appendTextControls(menu, el);
    } else if (el.type === "image") {
      appendImageControls(menu, el);
    } else if (el.type === "video") {
      appendVideoControls(menu, el);
    } else if (el.type === "audio") {
      appendAudioControls(menu, el);
    } else if (el.type === "button") {
      appendButtonControls(menu, el);
    } else if (el.type === "shape") {
      appendShapeControls(menu, el);
    } else if (el.type === "divider") {
      appendDividerControls(menu, el);
    } else if (el.type === "embed") {
      appendEmbedControls(menu, el);
    } else if (el.type === "navbar") {
      appendNavbarControls(menu, el);
    } else if (el.type === "dropdown") {
      appendDropdownControls(menu, el);
    } else if (el.type === "tabs" || el.type === "accordion") {
      appendTabsOrAccordionControls(menu, el);
    }

    addSep(menu);
    addSectionLabel(menu, "Style & Effects");
    addSlider(menu, "Opacity", 10, 100, 5, el.opacity != null ? el.opacity : 100, "%", function (v) {
      App.updateElementProps(el.id, { opacity: v }, { inPlace: true });
    });
    if (el.type !== "divider" && el.shapeKind !== "circle") {
      addSlider(menu, "Corner Radius", 0, 48, 2, el.borderRadius || 0, "px", function (v) {
        App.updateElementProps(el.id, { borderRadius: v }, { inPlace: true });
      });
    }
    var curShadow = el.shadow === true ? "medium" : (el.shadow || "none");
    addSegmented(
      menu,
      [
        { label: "No Shd", value: "none" },
        { label: "Soft", value: "soft" },
        { label: "Med", value: "medium" },
        { label: "Deep", value: "deep" },
        { label: "Glow", value: "glow" }
      ],
      curShadow,
      function (val) {
        App.updateElementProps(el.id, { shadow: val === "none" ? false : val }, { inPlace: true, recordHistory: true });
      }
    );
    if (el.type !== "shape" && el.type !== "divider") {
      addSlider(menu, "Outer Border", 0, 10, 1, el.borderWidth || 0, "px", function (v) {
        App.updateElementProps(el.id, { borderWidth: v }, { inPlace: true });
      });
      addColorControl(menu, "Border Color", el.borderColor || "#cccccc", ["#cccccc", "#737373", "#383838", "#141414", "#ffffff"], function (c) {
        App.updateElementProps(el.id, { borderColor: c }, { inPlace: true });
      });
    }
    var fxBlock = document.createElement("div");
    fxBlock.className = "ctx-control-block";
    var blendSel = document.createElement("select");
    blendSel.className = "ctx-select";
    [
      { label: "Blend: Normal", value: "normal" },
      { label: "Blend: Multiply", value: "multiply" },
      { label: "Blend: Screen", value: "screen" },
      { label: "Blend: Overlay", value: "overlay" },
      { label: "Blend: Darken", value: "darken" }
    ].forEach(function (bm) {
      var o = document.createElement("option");
      o.value = bm.value;
      o.textContent = bm.label;
      if ((el.mixBlendMode || "normal") === bm.value) o.selected = true;
      blendSel.appendChild(o);
    });
    blendSel.addEventListener("change", function () {
      App.updateElementProps(el.id, { mixBlendMode: blendSel.value }, { inPlace: true, recordHistory: true });
    });
    fxBlock.appendChild(blendSel);
    menu.appendChild(fxBlock);

    addToggleGrid(menu, [
      {
        label: "Pointer Cursor",
        active: el.cursor === "pointer",
        onToggle: function (v) {
          App.updateElementProps(el.id, { cursor: v ? "pointer" : "auto" }, { inPlace: true, recordHistory: true });
        }
      },
      {
        label: el.locked ? "Unlock" : "Lock Pos",
        active: Boolean(el.locked),
        onToggle: function () {
          App.toggleElementFlag(el.id, "locked");
        }
      }
    ]);

    if (el.rotation) {
      addItem(menu, "Reset Rotation (" + el.rotation + "° → 0°)", "", function () {
        App.updateElementProps(el.id, { rotation: 0 }, { inPlace: true, recordHistory: true });
      });
    }

    addSep(menu);
    appendAnimationControls(menu, el);
    addItem(menu, "⚡ Customize in Node FX Graph...", "", function () {
      App.openInNodeFx(el.id);
    });

    addSep(menu);
    addSectionLabel(menu, "Layer & Alignment");
    var arrangeRow = document.createElement("div");
    arrangeRow.className = "ctx-arrange-row";
    [
      { label: "Front", dir: "front" },
      { label: "Fwd", dir: "forward" },
      { label: "Bwd", dir: "backward" },
      { label: "Back", dir: "back" }
    ].forEach(function (act) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ctx-mini-btn";
      btn.textContent = act.label;
      btn.addEventListener("click", function () {
        App.reorderElement(el.id, act.dir);
      });
      arrangeRow.appendChild(btn);
    });
    menu.appendChild(arrangeRow);

    var centerRow = document.createElement("div");
    centerRow.className = "ctx-toggle-grid";
    [
      { label: "Center Horiz", axis: "x" },
      { label: "Center Vert", axis: "y" }
    ].forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "ctx-toggle-chip";
      b.textContent = c.label;
      b.addEventListener("click", function () {
        App.centerElement(el.id, c.axis);
      });
      centerRow.appendChild(b);
    });
    menu.appendChild(centerRow);

    var modRow = document.createElement("div");
    modRow.className = "ctx-arrange-row";
    [
      { label: "Left ½", preset: "half-left" },
      { label: "Full W", preset: "full-w" },
      { label: "Right ½", preset: "half-right" },
      { label: "Node FX", preset: "__fx" }
    ].forEach(function (m) {
      var mb = document.createElement("button");
      mb.type = "button";
      mb.className = "ctx-mini-btn";
      mb.textContent = m.label;
      mb.addEventListener("click", function () {
        if (m.preset === "__fx") {
          App.openInNodeFx(el.id);
        } else if (App.applyModularLayout) {
          App.applyModularLayout(el.id, m.preset);
        }
        App.closeContextMenu();
      });
      modRow.appendChild(mb);
    });
    menu.appendChild(modRow);

    addSep(menu);
    addItem(menu, "Duplicate", "Ctrl+D", function () {
      App.duplicateElement(el.id);
    });
    addItem(menu, "Delete Element", "Del", function () {
      App.deleteElement(el.id);
    }, { danger: true });

    positionMenu(clientX, clientY);
  }

  function openForCanvas(canvasX, canvasY, clientX, clientY) {
    var App = global.PageCraftApp;
    var state = App.getState();
    var menu = getMenuEl();
    menu.innerHTML = "";

    var header = document.createElement("div");
    header.className = "ctx-header";
    header.innerHTML =
      '<span class="ctx-title">Canvas</span>' +
      '<span class="ctx-dims">' + canvasX + ", " + canvasY + "</span>";
    menu.appendChild(header);

    addSectionLabel(menu, "Insert Here");
    [
      { label: "Add Text Block", type: "text" },
      { label: "Add Heading", type: "heading" },
      { label: "Add Image", type: "image" },
      { label: "Add Video", type: "video" },
      { label: "Add Audio", type: "audio" },
      { label: "Add Button", type: "button" }
    ].forEach(function (item) {
      addItem(menu, item.label, "", function () {
        App.insertElementAt(item.type, canvasX - 120, canvasY - 50);
      });
    });

    if (state.clipboard) {
      addSep(menu);
      addItem(menu, "Paste Element Here", "Ctrl+V", function () {
        App.pasteFromClipboard(canvasX, canvasY);
      });
    }

    addSep(menu);
    addItem(menu, "Auto-Align Layout Now", "", function () {
      App.autoAlignCurrentLayout();
    });
    addItem(menu, state.page.showGrid ? "Hide Alignment Grid" : "Show Alignment Grid", "", function () {
      state.page.showGrid = !state.page.showGrid;
      App.renderAll();
    });
    addItem(menu, "Page Background & Size...", "", function () {
      App.switchSidebarTab("page");
    });

    positionMenu(clientX, clientY);
  }

  global.PageCraftContextMenu = {
    openForElement: openForElement,
    openForCanvas: openForCanvas
  };
})(window);
