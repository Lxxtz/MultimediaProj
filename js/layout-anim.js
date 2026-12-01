(function (global) {
  "use strict";

  var ANIMATION_PRESETS = [
    { value: "none", label: "None" },
    { value: "fadeIn", label: "Fade In" },
    { value: "slideUp", label: "Slide Up" },
    { value: "slideDown", label: "Slide Down" },
    { value: "slideLeft", label: "Slide From Left" },
    { value: "slideRight", label: "Slide From Right" },
    { value: "zoomIn", label: "Zoom In" },
    { value: "bounceIn", label: "Bounce In" },
    { value: "flipIn", label: "Flip In" },
    { value: "pulse", label: "Pulse (Loopable)" },
    { value: "float", label: "Gentle Float (Loopable)" },
    { value: "wiggle", label: "Wiggle (Loopable)" },
    { value: "spinSlow", label: "Slow Spin (Loopable)" }
  ];

  var EASING_PRESETS = [
    { value: "ease", label: "Smooth (Ease)" },
    { value: "ease-out", label: "Decelerate (Ease Out)" },
    { value: "ease-in-out", label: "Symmetric (Ease In Out)" },
    { value: "cubic-bezier(0.34, 1.56, 0.64, 1)", label: "Springy Pop" },
    { value: "linear", label: "Linear" }
  ];

  var HOVER_PRESETS = [
    { value: "none", label: "None" },
    { value: "lift", label: "Lift Up" },
    { value: "grow", label: "Scale Grow" },
    { value: "glow", label: "Soft Glow" },
    { value: "tilt", label: "Playful Tilt" },
    { value: "dim", label: "Subtle Dim" }
  ];

  function getAnimationsCss() {
    return [
      "@keyframes pc-fadeIn { from { opacity: 0; } to { opacity: 1; } }",
      "@keyframes pc-slideUp { from { opacity: 0; transform: translate3d(0, 32px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
      "@keyframes pc-slideDown { from { opacity: 0; transform: translate3d(0, -32px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
      "@keyframes pc-slideLeft { from { opacity: 0; transform: translate3d(-40px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
      "@keyframes pc-slideRight { from { opacity: 0; transform: translate3d(40px, 0, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }",
      "@keyframes pc-zoomIn { from { opacity: 0; transform: scale(0.82); } to { opacity: 1; transform: scale(1); } }",
      "@keyframes pc-bounceIn { 0% { opacity: 0; transform: scale(0.65); } 60% { opacity: 1; transform: scale(1.06); } 82% { transform: scale(0.97); } 100% { opacity: 1; transform: scale(1); } }",
      "@keyframes pc-flipIn { from { opacity: 0; transform: perspective(600px) rotateX(28deg) translateY(12px); } to { opacity: 1; transform: perspective(600px) rotateX(0deg) translateY(0); } }",
      "@keyframes pc-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.045); } }",
      "@keyframes pc-float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-9px); } }",
      "@keyframes pc-wiggle { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-2.5deg); } 75% { transform: rotate(2.5deg); } }",
      "@keyframes pc-spinSlow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }",
      ".pc-anim-target { transition: transform 0.24s ease, filter 0.24s ease, box-shadow 0.24s ease; }",
      ".pc-hover-lift:hover .pc-anim-target { transform: translateY(-5px); filter: drop-shadow(0 12px 20px rgba(15, 23, 42, 0.22)); }",
      ".pc-hover-grow:hover .pc-anim-target { transform: scale(1.04); }",
      ".pc-hover-glow:hover .pc-anim-target { filter: drop-shadow(0 0 16px rgba(99, 102, 241, 0.55)); }",
      ".pc-hover-tilt:hover .pc-anim-target { transform: rotate(-2deg) scale(1.02); }",
      ".pc-hover-dim:hover .pc-anim-target { filter: brightness(0.86); }"
    ].join("\n");
  }

  function formatAnimationStyle(anim) {
    if (!anim || !anim.name || anim.name === "none") return "";
    var dur = anim.duration != null ? Number(anim.duration) : 0.7;
    var delay = anim.delay != null ? Number(anim.delay) : 0;
    var easing = anim.easing || "ease-out";
    var iter = anim.iteration === "infinite" ? "infinite" : "1";
    var fill = iter === "infinite" ? "none" : "both";
    return "pc-" + anim.name + " " + dur + "s " + easing + " " + delay + "s " + iter + " " + fill;
  }

  function createResponsiveReflowEngine() {
    function cloneList(elements) {
      return JSON.parse(JSON.stringify(elements || []));
    }

  function estimateTextHeight(el, targetWidth, fontSize) {
    var text = String(el.text || "");
    var pad = el.type === "quote" ? 36 : (el.padding != null ? el.padding * 2 : 16);
    var usableW = Math.max(40, targetWidth - pad);
    var charsPerLine = Math.max(6, Math.floor(usableW / (fontSize * 0.56)));
    var paragraphs = text.split("\n");
    var lines = 0;
    for (var i = 0; i < paragraphs.length; i++) {
      lines += Math.max(1, Math.ceil(paragraphs[i].length / charsPerLine));
    }
    var extra = el.type === "quote" && el.author ? fontSize * 1.8 : 0;
    return Math.ceil(lines * fontSize * 1.44 + pad + extra + 6);
  }

  function getMinComfortWidth(el) {
    switch (el.type) {
      case "audio":
        return 220;
      case "video":
      case "embed":
        return 210;
      case "image":
        return 140;
      case "heading":
      case "text":
      case "quote":
        return 170;
      case "navbar":
        return 280;
      case "button":
        return 110;
      default:
        return 60;
    }
  }

  function isContainedIn(child, container) {
    if (!child || !container) return false;
    var cx = child.x + child.width / 2;
    var cy = child.y + child.height / 2;
    if (
      cx < container.x ||
      cx > container.x + container.width ||
      cy < container.y ||
      cy > container.y + container.height
    ) {
      return false;
    }
    var overlapX = Math.max(0, Math.min(child.x + child.width, container.x + container.width) - Math.max(child.x, container.x));
    var overlapY = Math.max(0, Math.min(child.y + child.height, container.y + container.height) - Math.max(child.y, container.y));
    var childArea = Math.max(1, child.width * child.height);
    return (overlapX * overlapY) / childArea >= 0.6;
  }

  function sortReadingOrder(items) {
    return items.slice().sort(function (a, b) {
      var ay = a.y;
      var by = b.y;
      // Group elements within ~36px vertically as same visual row
      if (Math.abs(ay - by) <= 36) {
        return a.x - b.x;
      }
      return ay - by;
    });
  }

  function buildBands(items) {
    var sorted = items.slice().sort(function (a, b) {
      return a.y - b.y || a.x - b.x;
    });
    var bands = [];
    for (var i = 0; i < sorted.length; i++) {
      var item = sorted[i];
      var placed = false;
      for (var b = 0; b < bands.length; b++) {
        var band = bands[b];
        var overlap = Math.min(item.y + item.height, band.bottom) - Math.max(item.y, band.top);
        var minH = Math.min(item.height, band.bottom - band.top);
        if (Math.abs(item.y - band.top) <= 32 || (minH > 0 && overlap / minH >= 0.35)) {
          band.items.push(item);
          band.top = Math.min(band.top, item.y);
          band.bottom = Math.max(band.bottom, item.y + item.height);
          placed = true;
          break;
        }
      }
      if (!placed) {
        bands.push({ top: item.y, bottom: item.y + item.height, items: [item] });
      }
    }
    bands.forEach(function (band) {
      band.items.sort(function (a, b) { return a.x - b.x; });
    });
    return bands;
  }

  function reflowElementsToWidth(sourceElements, fromWidth, toWidth, baseHeight) {
    var elements = cloneList(sourceElements);
    var minPageH = Number(baseHeight) || 760;
    if (!elements.length || !fromWidth || !toWidth || Math.abs(toWidth - fromWidth) < 8) {
      return { elements: elements, height: minPageH };
    }

    var mapById = {};
    elements.forEach(function (el, idx) {
      el._zIdx = idx;
      mapById[el.id] = el;
    });

    // Identify full-bleed backdrop shapes vs card containers
    var fullBackdrops = [];
    var cardChildrenMap = {}; // containerId -> [childEl]
    var childOwnerMap = {};   // childId -> containerId

    for (var i = 0; i < elements.length; i++) {
      var cand = elements[i];
      if (cand.type !== "shape" || cand.hidden) continue;
      if (cand.width >= fromWidth * 0.85 && cand.height >= minPageH * 0.72) {
        fullBackdrops.push(cand);
        continue;
      }
      var kids = [];
      for (var j = i + 1; j < elements.length; j++) {
        var other = elements[j];
        if (other.hidden || other.type === "navbar" || childOwnerMap[other.id]) continue;
        if (isContainedIn(other, cand)) {
          kids.push(other);
        }
      }
      if (kids.length > 0) {
        cardChildrenMap[cand.id] = kids;
        kids.forEach(function (k) {
          childOwnerMap[k.id] = cand.id;
        });
      }
    }

    var topItems = elements.filter(function (el) {
      return !childOwnerMap[el.id] && fullBackdrops.indexOf(el) === -1;
    });

    var isMobile = toWidth < 560;
    var isShrinking = toWidth < fromWidth;
    var pad = isMobile ? 16 : toWidth < 860 ? 28 : 48;
    var innerW = Math.max(240, toWidth - pad * 2);

    if (isMobile) {
      // MOBILE SINGLE-COLUMN AUTO-ALIGNMENT
      var ordered = sortReadingOrder(topItems);
      var cursorY = 18;
      var gap = 16;

      for (var m = 0; m < ordered.length; m++) {
        var el = ordered[m];
        if (el.hidden) continue;

        var origW = Math.max(28, el.width);
        var origH = Math.max(20, el.height);
        var origCenter = (el.x + origW / 2) / fromWidth;
        var children = cardChildrenMap[el.id];

        if (children && children.length) {
          // Reflow card + its children cleanly stacked inside card
          el.x = pad;
          el.width = innerW;
          el.y = cursorY;

          var sortedKids = sortReadingOrder(children);
          var innerPad = 14;
          var childCursorY = cursorY + innerPad;
          var childInnerW = innerW - innerPad * 2;

          for (var c = 0; c < sortedKids.length; c++) {
            var kid = sortedKids[c];
            applyMobileItemGeometry(kid, el.x + innerPad, childCursorY, childInnerW, fromWidth, toWidth);
            childCursorY = kid.y + kid.height + 12;
          }

          el.height = Math.max(origH, childCursorY - cursorY + innerPad - 12);
          cursorY = el.y + el.height + gap;
        } else {
          applyMobileItemGeometry(el, pad, cursorY, innerW, fromWidth, toWidth, origCenter);
          cursorY = el.y + el.height + gap;
        }
      }

      var finalMobileH = Math.max(minPageH, cursorY + 24);
      fullBackdrops.forEach(function (bg) {
        bg.x = 0;
        bg.y = 0;
        bg.width = toWidth;
        bg.height = finalMobileH;
      });
      return { elements: cleanupTempFields(elements), height: Math.round(finalMobileH) };
    }

    // TABLET OR WIDENING TO DESKTOP: PROPORTIONAL + ANTI-COLLISION REFLOW
    var srcMargin = fromWidth < 560 ? 16 : fromWidth < 860 ? 28 : 48;
    var srcInnerW = Math.max(200, fromWidth - srcMargin * 2);
    var scaleX = innerW / srcInnerW;

    var bands = buildBands(topItems);
    var globalBottom = 0;
    var yOffsetAccum = 0;

    for (var bIdx = 0; bIdx < bands.length; bIdx++) {
      var band = bands[bIdx];
      var bandItems = band.items;

      // Check if shrinking makes any item in this band narrower than comfortable minimum
      var needsWrap = false;
      if (isShrinking && bandItems.length > 1) {
        for (var bi = 0; bi < bandItems.length; bi++) {
          var testW = bandItems[bi].width * scaleX;
          if (testW < getMinComfortWidth(bandItems[bi])) {
            needsWrap = true;
            break;
          }
        }
      }

      var bandTop = Math.max(16, Math.round(band.top + yOffsetAccum));
      if (bIdx > 0 && bandTop < globalBottom + 14) {
        bandTop = globalBottom + 14;
      }

      if (needsWrap) {
        // Wrap band items into sub-rows or stacked columns cleanly
        var rowCursorY = bandTop;
        var rowItems = [];
        var rowUsedW = 0;
        var rowGap = 16;

        for (var wi = 0; wi < bandItems.length; wi++) {
          var item = bandItems[wi];
          var targetW = Math.min(innerW, Math.max(getMinComfortWidth(item), Math.round(item.width * Math.max(0.76, scaleX))));
          if (rowItems.length > 0 && rowUsedW + rowGap + targetW > innerW) {
            rowCursorY = layoutSubRow(rowItems, pad, rowCursorY, innerW, cardChildrenMap, fromWidth, toWidth) + 16;
            rowItems = [];
            rowUsedW = 0;
          }
          rowItems.push({ el: item, targetW: targetW });
          rowUsedW += (rowItems.length > 1 ? rowGap : 0) + targetW;
        }
        if (rowItems.length > 0) {
          rowCursorY = layoutSubRow(rowItems, pad, rowCursorY, innerW, cardChildrenMap, fromWidth, toWidth);
        }
        var extra = rowCursorY - (band.bottom + yOffsetAccum);
        if (extra > 0) yOffsetAccum += extra;
        globalBottom = Math.max(globalBottom, rowCursorY);
      } else {
        var maxBandBottom = bandTop;
        for (var si = 0; si < bandItems.length; si++) {
          var elItem = bandItems[si];
          var origBoxW = elItem.width;
          var origBoxH = elItem.height;
          var relX = elItem.x - srcMargin;

          var newX = Math.round(pad + relX * scaleX);
          var newW = Math.round(origBoxW * scaleX);

          // Avoid oversized buttons/circles when scaling up from mobile to PC
          if (!isShrinking && elItem.type === "button") {
            newW = Math.min(Math.max(origBoxW, 180), 260);
            newX = Math.round((toWidth - newW) * ((elItem.x + origBoxW / 2) / fromWidth));
          } else if (!isShrinking && elItem.type === "shape" && elItem.shapeKind === "circle" && origBoxW <= 160) {
            newW = origBoxW;
            newX = Math.round(pad + relX * scaleX);
          } else if (elItem.type === "navbar") {
            newX = Math.min(pad, 36);
            newW = toWidth - newX * 2;
          }

          newW = Math.max(28, Math.min(innerW, newW));
          newX = Math.max(12, Math.min(toWidth - newW - 12, newX));

          var kids = cardChildrenMap[elItem.id];
          if (kids && kids.length) {
            var dxCard = newX - elItem.x;
            var cardScaleX = newW / Math.max(1, origBoxW);
            elItem.x = newX;
            elItem.y = bandTop;
            elItem.width = newW;

            var maxKidBottom = bandTop + origBoxH;
            kids.forEach(function (k) {
              var kRelX = k.x - (newX - dxCard);
              var kW = Math.max(28, Math.min(newW - 24, Math.round(k.width * cardScaleX)));
              k.x = Math.max(newX + 12, Math.min(newX + newW - kW - 12, Math.round(newX + kRelX * cardScaleX)));
              k.y = Math.round(bandTop + (k.y - band.top));
              k.width = kW;
              adjustScaledHeightAndFont(k, k.width, k.height, scaleX);
              maxKidBottom = Math.max(maxKidBottom, k.y + k.height + 14);
            });
            elItem.height = Math.max(origBoxH, maxKidBottom - bandTop);
          } else {
            elItem.x = newX;
            elItem.y = bandTop;
            elItem.width = newW;
            adjustScaledHeightAndFont(elItem, origBoxW, origBoxH, scaleX);
          }

          maxBandBottom = Math.max(maxBandBottom, elItem.y + elItem.height);
        }
        var bandDelta = maxBandBottom - (band.bottom + yOffsetAccum);
        if (bandDelta > 0) yOffsetAccum += bandDelta;
        globalBottom = Math.max(globalBottom, maxBandBottom);
      }
    }

    var finalH = Math.max(minPageH, globalBottom + 36);
    fullBackdrops.forEach(function (bg) {
      bg.x = 0;
      bg.y = 0;
      bg.width = toWidth;
      bg.height = finalH;
    });

    return { elements: cleanupTempFields(elements), height: Math.round(finalH) };
  }

  function layoutSubRow(rowItems, pad, startY, innerW, cardChildrenMap, fromWidth, toWidth) {
    var totalW = rowItems.reduce(function (acc, r, i) {
      return acc + r.targetW + (i > 0 ? 16 : 0);
    }, 0);
    var cursorX = pad + Math.max(0, Math.round((innerW - totalW) / 2));
    var maxBottom = startY;

    rowItems.forEach(function (entry) {
      var el = entry.el;
      var origW = el.width;
      var origH = el.height;
      var kids = cardChildrenMap[el.id];
      el.x = cursorX;
      el.y = startY;
      el.width = Math.min(innerW, entry.targetW);

      if (kids && kids.length) {
        var childY = startY + 14;
        var childInnerW = Math.max(40, el.width - 28);
        sortReadingOrder(kids).forEach(function (k) {
          applyMobileItemGeometry(k, el.x + 14, childY, childInnerW, fromWidth, toWidth);
          childY = k.y + k.height + 10;
        });
        el.height = Math.max(origH, childY - startY + 6);
      } else {
        adjustScaledHeightAndFont(el, origW, origH, el.width / Math.max(1, origW));
      }

      cursorX += el.width + 16;
      maxBottom = Math.max(maxBottom, el.y + el.height);
    });
    return maxBottom;
  }

  function adjustScaledHeightAndFont(el, origW, origH, scaleRatio) {
    if (el.type === "image" || el.type === "video" || el.type === "embed") {
      el.height = Math.max(36, Math.round(el.width * (origH / Math.max(1, origW))));
    } else if (el.type === "heading" || el.type === "text" || el.type === "quote") {
      var fontScale = Math.max(0.76, Math.min(1.15, Math.sqrt(scaleRatio)));
      var minFont = el.type === "heading" ? 20 : 13;
      if (el.fontSize) {
        el.fontSize = Math.max(minFont, Math.round(el.fontSize * fontScale));
      }
      var needed = estimateTextHeight(el, el.width, el.fontSize || 16);
      el.height = Math.max(36, needed, Math.round(origH * (scaleRatio < 1 ? 0.92 : 1)));
    } else if (el.type === "shape" && el.shapeKind === "circle") {
      el.height = el.width;
    }
  }

  function applyMobileItemGeometry(el, leftPad, topY, innerW, fromWidth, toWidth, origCenterRatio) {
    var origW = Math.max(28, el.width);
    var origH = Math.max(20, el.height);

    if (el.type === "navbar") {
      el.x = 12;
      el.y = topY;
      el.width = toWidth - 24;
      el.fontSize = Math.max(12, Math.min(el.fontSize || 15, 14));
      var linkCount = String(el.linksText || "").split(",").filter(Boolean).length;
      el.height = linkCount > 3 ? 72 : 58;
      return;
    }

    if (el.type === "divider") {
      el.x = leftPad;
      el.y = topY;
      el.width = innerW;
      return;
    }

    if (el.type === "button") {
      var btnW = Math.min(innerW, Math.max(origW, 180));
      var centered = origCenterRatio != null && origCenterRatio > 0.36 && origCenterRatio < 0.64;
      el.width = Math.round(btnW);
      el.height = Math.max(42, Math.min(origH, 54));
      el.x = centered ? Math.round((toWidth - el.width) / 2) : leftPad;
      el.y = topY;
      el.fontSize = Math.max(13, Math.min(el.fontSize || 15, 16));
      return;
    }

    if (el.type === "shape" && el.shapeKind === "circle" && origW <= 160) {
      var size = Math.min(innerW, origW);
      el.width = size;
      el.height = size;
      el.x = Math.round((toWidth - size) / 2);
      el.y = topY;
      return;
    }

    if (el.type === "image" || el.type === "video" || el.type === "embed") {
      var mediaW = origW < innerW * 0.65 ? Math.max(origW, Math.round(innerW * 0.72)) : innerW;
      mediaW = Math.min(innerW, mediaW);
      el.width = mediaW;
      el.height = Math.max(80, Math.round(mediaW * (origH / origW)));
      el.x = Math.round(leftPad + (innerW - mediaW) / 2);
      el.y = topY;
      return;
    }

    if (el.type === "audio") {
      el.x = leftPad;
      el.y = topY;
      el.width = innerW;
      el.height = Math.max(104, origH);
      return;
    }

    if (el.type === "heading" || el.type === "text" || el.type === "quote") {
      el.x = leftPad;
      el.y = topY;
      el.width = innerW;
      var targetFont = el.fontSize || 16;
      if (el.type === "heading") {
        targetFont = Math.max(22, Math.min(targetFont, 30));
      } else {
        targetFont = Math.max(14, Math.min(targetFont, 17));
      }
      el.fontSize = targetFont;
      el.height = Math.max(40, estimateTextHeight(el, innerW, targetFont));
      return;
    }

    // Default shape / box
    el.x = leftPad;
    el.y = topY;
    el.width = innerW;
  }

  function cleanupTempFields(elements) {
    elements.forEach(function (el) {
      delete el._zIdx;
    });
    return elements;
  }

    return reflowElementsToWidth;
  }

  var reflowElementsToWidth = createResponsiveReflowEngine();

  function getResponsiveRuntimeScript() {
    return "(" + createResponsiveReflowEngine.toString() + ")()";
  }

  global.PageCraftLayoutAnim = {
    ANIMATION_PRESETS: ANIMATION_PRESETS,
    EASING_PRESETS: EASING_PRESETS,
    HOVER_PRESETS: HOVER_PRESETS,
    getAnimationsCss: getAnimationsCss,
    formatAnimationStyle: formatAnimationStyle,
    reflowElementsToWidth: reflowElementsToWidth,
    getResponsiveRuntimeScript: getResponsiveRuntimeScript
  };
})(window);
