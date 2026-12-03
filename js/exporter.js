(function (global) {
  "use strict";

  var Media = global.PageCraftMedia;

  function serializeElementHtml(el) {
    if (el.hidden) return "";

    var LayoutAnim = global.PageCraftLayoutAnim;
    var Catalog = global.PageCraftCatalog;
    var radius = el.shapeKind === "circle" ? 9999 : (el.borderRadius || 0);
    var wrapperStyles = [
      "position:absolute",
      "left:" + el.x + "px",
      "top:" + el.y + "px",
      "width:" + el.width + "px",
      "height:" + el.height + "px",
      "opacity:" + ((el.opacity != null ? el.opacity : 100) / 100),
      "border-radius:" + radius + "px",
      "box-sizing:border-box"
    ];
    if (el.rotation) {
      wrapperStyles.push("transform:rotate(" + el.rotation + "deg)");
      wrapperStyles.push("transform-origin:center center");
    }
    var shadowCss = Media.formatBoxShadow ? Media.formatBoxShadow(el) : (el.shadow ? "0 14px 34px rgba(15,23,42,0.22)" : "none");
    if (shadowCss && shadowCss !== "none") {
      wrapperStyles.push("box-shadow:" + shadowCss);
    }
    if (el.type !== "shape" && el.type !== "button" && el.borderWidth && el.borderWidth > 0) {
      wrapperStyles.push("border:" + el.borderWidth + "px " + (el.borderStyle || "solid") + " " + (el.borderColor || "#cbd5e1"));
    }
    if (el.mixBlendMode && el.mixBlendMode !== "normal") {
      wrapperStyles.push("mix-blend-mode:" + el.mixBlendMode);
    }
    if (el.cursor && el.cursor !== "auto") {
      wrapperStyles.push("cursor:" + el.cursor);
    }

    var hoverCls =
      el.animation && el.animation.hoverEffect && el.animation.hoverEffect !== "none"
        ? " pc-hover-" + el.animation.hoverEffect
        : "";
    var extraCls = el.customClass ? " " + String(el.customClass).replace(/[^A-Za-z0-9_-]+/g, " ").trim() : "";
    var customIdAttr = el.customId ? ' id="' + Media.escapeAttr(String(el.customId).replace(/[^A-Za-z0-9_-]/g, "")) + '"' : "";
    var animCss = LayoutAnim ? LayoutAnim.formatAnimationStyle(el.animation) : "";
    var innerWrapStyle = [
      "width:100%",
      "height:100%",
      "overflow:hidden",
      "border-radius:" + radius + "px"
    ];
    if (animCss) {
      innerWrapStyle.push("animation:" + animCss);
    }

    var inner = "";

    if (el.type === "heading" || el.type === "text") {
      inner =
        '<div data-font-target="1" style="width:100%;height:100%;box-sizing:border-box;white-space:pre-wrap;word-break:break-word;' +
        "line-height:" + (el.lineHeight || 1.4) + ";" +
        "letter-spacing:" + (el.letterSpacing || 0) + "px;" +
        (el.textShadow ? "text-shadow:0 2px 10px rgba(15,23,42,0.32);" : "") +
        "font-size:" + el.fontSize + "px;" +
        "font-weight:" + el.fontWeight + ";" +
        "font-style:" + el.fontStyle + ";" +
        "text-decoration:" + el.textDecoration + ";" +
        "font-family:" + Media.escapeAttr(el.fontFamily) + ";" +
        "color:" + el.color + ";" +
        "background:" + (el.bgColor || "transparent") + ";" +
        "text-align:" + (el.textAlign || "left") + ";" +
        "padding:" + (el.padding != null ? el.padding : 8) + "px;" +
        "border-radius:" + radius + "px;" +
        '">' + Media.escapeHtml(el.text) + "</div>";
    } else if (el.type === "quote") {
      inner =
        '<blockquote data-font-target="1" style="margin:0;width:100%;height:100%;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;padding:16px 20px;' +
        "line-height:" + (el.lineHeight || 1.45) + ";" +
        "letter-spacing:" + (el.letterSpacing || 0) + "px;" +
        "background:" + (el.bgColor || "#f1f5f9") + ";" +
        "color:" + (el.color || "#1e293b") + ";" +
        "border-left:4px solid " + (el.accentColor || "#6366f1") + ";" +
        "border-radius:" + radius + "px;" +
        "font-family:" + Media.escapeAttr(el.fontFamily) + ";" +
        "font-size:" + el.fontSize + "px;" +
        "font-weight:" + (el.fontWeight || "500") + ";" +
        "font-style:" + el.fontStyle + ";" +
        "text-decoration:" + (el.textDecoration || "none") + ";" +
        "text-align:" + (el.textAlign || "left") + ";" +
        '">' +
          "<div>" + Media.escapeHtml(el.text) + "</div>" +
          (el.author ? '<footer style="margin-top:8px;font-size:0.82em;font-style:normal;opacity:0.75;">' + Media.escapeHtml(el.author) + "</footer>" : "") +
        "</blockquote>";
    } else if (el.type === "button") {
      var targetAttr = el.newTab ? ' target="_blank" rel="noopener noreferrer"' : "";
      var btnApp = Catalog && Catalog.getButtonAppearance
        ? Catalog.getButtonAppearance(el)
        : { background: el.bgColor || "#4f46e5", color: el.color || "#ffffff", border: "none", borderRadius: radius, letterSpacing: "0px" };
      inner =
        '<a data-font-target="1" href="' + Media.escapeAttr(el.href || "#") + '"' + targetAttr + ' style="width:100%;height:100%;box-sizing:border-box;display:flex;align-items:center;justify-content:center;text-decoration:none;font-weight:' +
        el.fontWeight + ";font-size:" + el.fontSize + "px;font-family:" + Media.escapeAttr(el.fontFamily) +
        ";letter-spacing:" + btnApp.letterSpacing +
        ";background:" + btnApp.background + ";color:" + btnApp.color + ";border:" + btnApp.border +
        ";border-radius:" + btnApp.borderRadius + 'px;">' + Media.escapeHtml(el.text) + "</a>";
    } else if (el.type === "image") {
      var sx = el.flipX ? -1 : 1;
      var sy = el.flipY ? -1 : 1;
      var imgTrans = sx !== 1 || sy !== 1 ? "transform:scale(" + sx + "," + sy + ");" : "";
      var filterCss = Media.formatCssFilter(el.filters);
      inner =
        '<img src="' + Media.escapeAttr(el.src) + '" alt="' + Media.escapeAttr(el.alt || "") + '" style="width:100%;height:100%;display:block;' +
        "object-fit:" + (el.objectFit || "cover") + ";" +
        "filter:" + filterCss + ";" + imgTrans +
        "border-radius:" + radius + 'px;" />';
    } else if (el.type === "video") {
      var vAttrs = [
        el.src ? 'src="' + Media.escapeAttr(el.src) + '"' : "",
        el.poster ? 'poster="' + Media.escapeAttr(el.poster) + '"' : "",
        el.controls !== false ? "controls" : "",
        el.loop ? "loop" : "",
        el.muted ? "muted" : "",
        el.autoplay ? "autoplay" : "",
        "playsinline",
        el.playbackRate && el.playbackRate !== 1 ? 'data-rate="' + el.playbackRate + '"' : ""
      ]
        .filter(Boolean)
        .join(" ");
      inner = '<video ' + vAttrs + ' style="width:100%;height:100%;display:block;background:#000;object-fit:' + (el.objectFit || "cover") + ';"></video>';
    } else if (el.type === "audio") {
      var aAttrs = [
        'src="' + Media.escapeAttr(el.src) + '"',
        el.controls !== false ? "controls" : "",
        el.loop ? "loop" : "",
        el.muted ? "muted" : "",
        el.autoplay ? "autoplay" : "",
        el.volume != null && el.volume !== 1 ? 'data-volume="' + el.volume + '"' : "",
        el.playbackRate && el.playbackRate !== 1 ? 'data-rate="' + el.playbackRate + '"' : ""
      ]
        .filter(Boolean)
        .join(" ");

      if (el.styleMode === "minimal") {
        inner =
          '<div style="width:100%;height:100%;display:flex;align-items:center;padding:10px 14px;box-sizing:border-box;background:' + (el.bgColor || "#111827") + ';">' +
            '<audio ' + aAttrs + ' style="width:100%;"></audio>' +
          "</div>";
      } else {
        inner =
          '<div style="width:100%;height:100%;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:12px 14px;box-sizing:border-box;background:' +
          (el.bgColor || "#111827") + ";color:" + (el.color || "#f8fafc") + ';">' +
            '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
              '<div style="width:34px;height:34px;border-radius:9px;background:' + (el.accentColor || "#6366f1") + ';display:flex;align-items:center;justify-content:center;color:#fff;flex-shrink:0;">♪</div>' +
              '<div style="min-width:0;flex:1;">' +
                '<div style="font-weight:650;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + Media.escapeHtml(el.title || "Audio Track") + "</div>" +
                '<div style="font-size:11.5px;opacity:0.72;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + Media.escapeHtml(el.artist || "") + "</div>" +
              "</div>" +
            "</div>" +
            '<audio ' + aAttrs + ' style="width:100%;height:34px;"></audio>' +
          "</div>";
      }
    } else if (el.type === "embed") {
      if (el.rawHtml && el.rawHtml.trim()) {
        inner = '<iframe sandbox="allow-scripts allow-same-origin" srcdoc="' + Media.escapeAttr(el.rawHtml) + '"' + (el.allowFullscreen ? " allowfullscreen" : "") + ' style="width:100%;height:100%;border:0;"></iframe>';
      } else if (el.embedUrl && el.embedUrl.trim()) {
        inner = '<iframe src="' + Media.escapeAttr(Media.normalizeEmbedUrl(el.embedUrl)) + '"' + (el.allowFullscreen ? " allowfullscreen" : "") + ' style="width:100%;height:100%;border:0;"></iframe>';
      }
    } else if (el.type === "shape") {
      var shapeR = radius;
      if (el.shapeKind === "pill") shapeR = 999;
      else if (el.shapeKind === "rect") shapeR = 0;
      inner =
        '<div style="width:100%;height:100%;box-sizing:border-box;background:' + (el.bgColor || "#e2e8f0") +
        ";border:" + (el.borderWidth || 0) + "px solid " + (el.borderColor || "transparent") +
        ";border-radius:" + shapeR + 'px;"></div>';
    } else if (el.type === "divider") {
      inner =
        '<div style="width:100%;height:100%;display:flex;align-items:center;">' +
          '<div style="width:100%;border-top:' + (el.lineThickness || 2) + "px " + (el.lineStyle || "solid") + " " + (el.lineColor || "#cbd5e1") + ';"></div>' +
        "</div>";
    } else if (el.type === "navbar" || el.type === "dropdown" || el.type === "tabs" || el.type === "accordion") {
      var Catalog = global.PageCraftCatalog;
      inner = Catalog && Catalog.renderInteractiveInnerHtml ? Catalog.renderInteractiveInnerHtml(el) : "";
    }

    return (
      '    <div' + customIdAttr + ' class="pc-el' + hoverCls + extraCls + '" data-pc-id="' + Media.escapeAttr(el.id) + '" data-pc-type="' + Media.escapeAttr(el.type) + '" style="' + wrapperStyles.join(";") + '">\n' +
      '      <div class="pc-anim-target" style="' + innerWrapStyle.join(";") + '">\n' +
      "        " + inner + "\n" +
      "      </div>\n" +
      "    </div>"
    );
  }

  function buildLightweightLayoutMeta(elements) {
    return elements
      .filter(function (el) { return !el.hidden; })
      .map(function (el) {
        return {
          id: el.id,
          type: el.type,
          x: el.x,
          y: el.y,
          width: el.width,
          height: el.height,
          fontSize: el.fontSize,
          shapeKind: el.shapeKind,
          text: el.text,
          author: el.author,
          linksText: el.linksText,
          padding: el.padding
        };
      });
  }

  function generateStandaloneHtml(page, elements, nodeGraph) {
    var LayoutAnim = global.PageCraftLayoutAnim;
    var NodeCompiler = global.PageCraftNodeCompiler;
    var bodyContent = elements
      .map(serializeElementHtml)
      .filter(Boolean)
      .join("\n");

    var safeBg = String(page.background || "#ffffff").replace(/[<>]/g, "");
    var safeStageBg = String(page.stageBackground || "#0f172a").replace(/[<>]/g, "");
    var safeFont = String(page.fontFamily || "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif").replace(/[<>]/g, "");
    var animCss = LayoutAnim ? LayoutAnim.getAnimationsCss() : "";
    var widgetCss = LayoutAnim && LayoutAnim.getInteractiveWidgetCss ? LayoutAnim.getInteractiveWidgetCss() : "";
    var widgetRunnerFactory = LayoutAnim && LayoutAnim.getInteractiveWidgetRuntimeScript ? LayoutAnim.getInteractiveWidgetRuntimeScript() : "null";
    var compiledNodes = NodeCompiler && nodeGraph
      ? NodeCompiler.compileNodeGraph(nodeGraph, elements, { mode: "export" })
      : { cssText: "", behaviors: [] };
    var nodeCss = compiledNodes.cssText || "";
    var behaviorPayload = JSON.stringify(compiledNodes.behaviors || []).replace(/<\//g, "<\\/");
    var behaviorRunnerFactory = NodeCompiler && NodeCompiler.getBehaviorRuntimeScript ? NodeCompiler.getBehaviorRuntimeScript() : "null";

    var layoutPayload = JSON.stringify({
      baseWidth: page.width,
      baseHeight: page.height,
      items: buildLightweightLayoutMeta(elements)
    }).replace(/<\//g, "<\\/");
    var runtimeFactory = LayoutAnim && LayoutAnim.getResponsiveRuntimeScript ? LayoutAnim.getResponsiveRuntimeScript() : "null";

    return [
      "<!DOCTYPE html>",
      '<html lang="en">',
      "<head>",
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      "  <title>" + Media.escapeHtml(page.title || "Untitled Webpage") + "</title>",
      "  <style>",
      "    * { box-sizing: border-box; }",
      "    html, body { margin: 0; padding: 0; min-height: 100%; font-family: " + safeFont + "; background: " + safeStageBg + "; }",
      "    .page-stage { width: 100%; min-height: 100vh; display: flex; justify-content: center; overflow-x: hidden; }",
      "    .page-canvas { position: relative; flex-shrink: 0; width: " + page.width + "px; min-height: " + page.height + "px; background: " + safeBg + "; font-family: " + safeFont + "; overflow: hidden; }",
      animCss,
      widgetCss,
      nodeCss,
      "  </style>",
      "</head>",
      "<body>",
      '  <div class="page-stage">',
      '    <main class="page-canvas pc-export-page" id="pc-page-canvas">',
      bodyContent,
      "    </main>",
      "  </div>",
      "  <script>",
      "    document.querySelectorAll('[data-volume]').forEach(function(m){ m.volume = Number(m.dataset.volume); });",
      "    document.querySelectorAll('[data-rate]').forEach(function(m){ m.playbackRate = Number(m.dataset.rate); });",
      "    (function(){ var attach = " + widgetRunnerFactory + "; var c = document.getElementById('pc-page-canvas'); if (attach && c) attach(c); })();",
      "    (function(){",
      "      var meta = " + layoutPayload + ";",
      "      var reflow = " + runtimeFactory + ";",
      "      var canvas = document.getElementById('pc-page-canvas');",
      "      if (!canvas || !reflow) return;",
      "      function applyResponsiveLayout() {",
      "        var vw = Math.max(320, document.documentElement.clientWidth || window.innerWidth);",
      "        var targetW = vw >= meta.baseWidth ? meta.baseWidth : vw;",
      "        var res = targetW === meta.baseWidth ? { elements: meta.items, height: meta.baseHeight } : reflow(meta.items, meta.baseWidth, targetW, meta.baseHeight);",
      "        canvas.style.width = targetW + 'px';",
      "        canvas.style.minHeight = res.height + 'px';",
      "        res.elements.forEach(function(item) {",
      "          var node = canvas.querySelector('[data-pc-id=\"' + item.id + '\"]');",
      "          if (!node) return;",
      "          node.style.left = item.x + 'px';",
      "          node.style.top = item.y + 'px';",
      "          node.style.width = item.width + 'px';",
      "          node.style.height = item.height + 'px';",
      "          if (item.fontSize) {",
      "            var ft = node.querySelector('[data-font-target]');",
      "            if (ft) ft.style.fontSize = item.fontSize + 'px';",
      "          }",
      "        });",
      "      }",
      "      applyResponsiveLayout();",
      "      var t = null;",
      "      window.addEventListener('resize', function(){ clearTimeout(t); t = setTimeout(applyResponsiveLayout, 60); });",
      "    })();",
      (compiledNodes.behaviors.length
        ? "    (function(){ var b = " + behaviorPayload + "; var run = " + behaviorRunnerFactory + "; if (run && b.length) run(b, { isExport: true }); })();"
        : ""),
      "  <" + "/script>",
      "</body>",
      "</html>"
    ].filter(Boolean).join("\n");
  }

  function downloadFile(filename, content, mimeType) {
    var blob = new Blob([content], { type: mimeType || "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  global.PageCraftExporter = {
    generateStandaloneHtml: generateStandaloneHtml,
    downloadFile: downloadFile
  };
})(window);
