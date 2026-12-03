(function (global) {
  "use strict";

  var COMPONENT_CATALOG = [
    {
      type: "image",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Image",
      sub: "Photo, SVG, URL",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="1.5"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>'
    },
    {
      type: "video",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Video",
      sub: "MP4, WebM clip",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="1.5"/></svg>'
    },
    {
      type: "audio",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Audio",
      sub: "MP3, WAV player",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
    },
    {
      type: "embed",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Embed",
      sub: "YouTube, iframe",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
    },
    {
      type: "heading",
      group: "typography",
      groupTitle: "Typography",
      label: "Heading",
      sub: "Display title",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 4v16M18 4v16M6 12h12"/></svg>'
    },
    {
      type: "text",
      group: "typography",
      groupTitle: "Typography",
      label: "Text Block",
      sub: "Body copy",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>'
    },
    {
      type: "quote",
      group: "typography",
      groupTitle: "Typography",
      label: "Quote Card",
      sub: "Callout block",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>'
    },
    {
      type: "button",
      group: "interactive",
      groupTitle: "Interactive",
      label: "Button",
      sub: "Link CTA trigger",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="7" width="18" height="10" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/></svg>'
    },
    {
      type: "navbar",
      group: "interactive",
      groupTitle: "Interactive",
      label: "Navbar",
      sub: "Menu + submenus",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="5" width="20" height="14" rx="1.5"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="18" y2="12"/></svg>'
    },
    {
      type: "dropdown",
      group: "interactive",
      groupTitle: "Interactive",
      label: "Dropdown",
      sub: "Toggle menu list",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="7" rx="1.5"/><path d="M16 7.5l1.5 1.5L19 7.5"/><rect x="3" y="13" width="18" height="7" rx="1.5" opacity="0.55"/></svg>'
    },
    {
      type: "tabs",
      group: "interactive",
      groupTitle: "Interactive",
      label: "Tabs Panel",
      sub: "Tabbed content",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M9 4v5M15 4v5"/></svg>'
    },
    {
      type: "accordion",
      group: "interactive",
      groupTitle: "Interactive",
      label: "Accordion",
      sub: "Collapsible FAQ",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/></svg>'
    },
    {
      type: "shape",
      group: "layout",
      groupTitle: "Layout",
      label: "Container",
      sub: "Box / card frame",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="4" width="18" height="16" rx="1.5"/></svg>'
    },
    {
      type: "circle",
      group: "layout",
      groupTitle: "Layout",
      label: "Badge",
      sub: "Circular accent",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="8.5"/></svg>'
    },
    {
      type: "divider",
      group: "layout",
      groupTitle: "Layout",
      label: "Divider",
      sub: "Section rule",
      icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7"><line x1="3" y1="12" x2="21" y2="12"/></svg>'
    }
  ];

  var idCounter = 100;
  function generateElementId() {
    idCounter += 1;
    return "el_" + Date.now().toString(36) + "_" + idCounter.toString(36);
  }

  function createDefaultElement(type, x, y, overrides) {
    var Media = global.PageCraftMedia;
    var base = {
      id: generateElementId(),
      type: type === "circle" ? "shape" : type,
      name: type.charAt(0).toUpperCase() + type.slice(1),
      x: Math.round(x || 80),
      y: Math.round(y || 80),
      width: 280,
      height: 160,
      rotation: 0,
      opacity: 100,
      borderRadius: 0,
      shadow: false,
      locked: false,
      hidden: false,
      animation: {
        name: "none",
        duration: 0.7,
        delay: 0,
        easing: "ease-out",
        iteration: "1",
        hoverEffect: type === "button" ? "lift" : "none"
      }
    };

    var spec = {};
    switch (type) {
      case "heading":
        spec = {
          name: "Heading",
          width: 480,
          height: 68,
          text: "Build Interactive Webpages",
          fontSize: 38,
          fontWeight: "700",
          fontStyle: "normal",
          textDecoration: "none",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#141414",
          bgColor: "transparent",
          textAlign: "left",
          padding: 8
        };
        break;
      case "text":
        spec = {
          name: "Text Block",
          width: 390,
          height: 112,
          text: "Select any element to move and resize freely. Right-click images, audio, video, or text to customize playback, styling, and filters.",
          fontSize: 16,
          fontWeight: "400",
          fontStyle: "normal",
          textDecoration: "none",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#404040",
          bgColor: "transparent",
          textAlign: "left",
          padding: 8
        };
        break;
      case "quote":
        spec = {
          name: "Quote Card",
          width: 380,
          height: 128,
          text: "\"Good design is as little design as possible — clear, expressive, and effortless.\"",
          author: "— Studio Journal",
          fontSize: 16,
          fontWeight: "500",
          fontStyle: "italic",
          textDecoration: "none",
          fontFamily: "Georgia, serif",
          color: "#1f1f1f",
          bgColor: "#f2f2f2",
          accentColor: "#404040",
          textAlign: "left",
          borderRadius: 4
        };
        break;
      case "button":
        spec = {
          name: "Button",
          width: 176,
          height: 48,
          text: "Explore More",
          href: "https://example.com",
          newTab: true,
          fontSize: 15,
          fontWeight: "600",
          fontStyle: "normal",
          textDecoration: "none",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#ffffff",
          bgColor: "#141414",
          borderRadius: 4,
          shadow: true
        };
        break;
      case "image":
        spec = {
          name: "Image",
          width: 320,
          height: 220,
          src: Media.PRESET_IMAGES[0].src,
          alt: "Creative artwork",
          objectFit: "cover",
          borderRadius: 12,
          shadow: true,
          flipX: false,
          flipY: false,
          filters: {
            brightness: 100,
            contrast: 100,
            saturate: 100,
            blur: 0,
            grayscale: 0,
            sepia: 0
          }
        };
        break;
      case "video":
        spec = {
          name: "Video",
          width: 400,
          height: 236,
          src: "",
          poster: Media.createVideoPosterSvg(),
          controls: true,
          loop: false,
          muted: false,
          autoplay: false,
          playbackRate: 1,
          objectFit: "cover",
          borderRadius: 12,
          shadow: true
        };
        break;
      case "audio":
        spec = {
          name: "Audio Player",
          width: 340,
          height: 112,
          src: Media.createDemoAudioDataUrl(),
          title: "Ambient Studio Chime",
          artist: "Built-in Demo Audio",
          controls: true,
          loop: false,
          muted: false,
          autoplay: false,
          volume: 0.9,
          playbackRate: 1,
          styleMode: "card",
          bgColor: "#141414",
          color: "#f5f5f5",
          accentColor: "#737373",
          borderRadius: 4,
          shadow: true
        };
        break;
      case "embed":
        spec = {
          name: "Web Embed",
          width: 420,
          height: 250,
          embedUrl: "",
          rawHtml: "",
          allowFullscreen: true,
          borderRadius: 4,
          shadow: true
        };
        break;
      case "shape":
        spec = {
          name: "Box / Card",
          width: 280,
          height: 180,
          shapeKind: "rounded",
          bgColor: "#f2f2f2",
          borderColor: "#d4d4d4",
          borderWidth: 1,
          borderRadius: 4
        };
        break;
      case "circle":
        spec = {
          name: "Circle",
          width: 140,
          height: 140,
          shapeKind: "circle",
          bgColor: "#404040",
          borderColor: "transparent",
          borderWidth: 0,
          borderRadius: 9999
        };
        break;
      case "divider":
        spec = {
          name: "Divider",
          width: 460,
          height: 24,
          lineColor: "#cccccc",
          lineThickness: 2,
          lineStyle: "solid"
        };
        break;
      case "navbar":
        spec = {
          name: "Navbar",
          width: 1020,
          height: 64,
          brandText: "Acme Studio",
          linksText: "Home, Solutions, Resources, Contact",
          menuItems: [
            { label: "Home", href: "#top", submenu: [] },
            {
              label: "Solutions",
              href: "#solutions",
              submenu: [
                { label: "Web Builder", href: "#builder" },
                { label: "Media Studio", href: "#media" },
                { label: "Responsive Grids", href: "#responsive" }
              ]
            },
            {
              label: "Resources",
              href: "#resources",
              submenu: [
                { label: "Templates", href: "#templates" },
                { label: "Documentation", href: "#docs" }
              ]
            },
            { label: "Contact", href: "#contact", submenu: [] }
          ],
          bgColor: "#141414",
          color: "#f5f5f5",
          submenuBg: "#ffffff",
          submenuText: "#141414",
          accentColor: "#404040",
          triggerMode: "hover",
          fontSize: 15,
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: 4,
          shadow: true
        };
        break;
      case "dropdown":
        spec = {
          name: "Dropdown Menu",
          width: 210,
          height: 44,
          label: "Quick Actions",
          items: [
            { label: "Product Overview", href: "#overview" },
            { label: "Case Studies", href: "#cases" },
            { label: "Pricing Plans", href: "#pricing" },
            { label: "Contact Sales", href: "#contact" }
          ],
          bgColor: "#ffffff",
          color: "#141414",
          borderColor: "#cccccc",
          submenuBg: "#ffffff",
          submenuText: "#141414",
          accentColor: "#404040",
          triggerMode: "click",
          fontSize: 14,
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: 4,
          shadow: true
        };
        break;
      case "tabs":
        spec = {
          name: "Tabs Panel",
          width: 480,
          height: 210,
          activeIndex: 0,
          tabs: [
            {
              title: "Overview",
              body: "Design clean, structured layouts with text, audio, video, and responsive navigation."
            },
            {
              title: "Architecture",
              body: "Wire CSS styles and interactive JS actions visually in the Node FX workspace without writing code."
            },
            {
              title: "Deployment",
              body: "Export self-contained HTML or deploy anywhere with Docker, Streamlit, or GitHub Pages."
            }
          ],
          bgColor: "#ffffff",
          color: "#141414",
          borderColor: "#dcdcdc",
          accentColor: "#141414",
          fontSize: 14,
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: 4,
          shadow: true
        };
        break;
      case "accordion":
        spec = {
          name: "Accordion FAQ",
          width: 480,
          height: 240,
          openIndex: 0,
          items: [
            {
              title: "How does responsive auto-alignment work?",
              body: "Layouts automatically reflow rows, card containers, and typography cleanly across Desktop, Tablet, and Mobile."
            },
            {
              title: "Can I add custom interactive menus?",
              body: "Yes — Navbars support multi-level dropdown submenus, alongside standalone Dropdowns, Tabs, and Accordions."
            },
            {
              title: "Does the exported HTML include everything?",
              body: "All layout rules, CSS animations, interactive menus, and Node FX behaviors are bundled cleanly."
            }
          ],
          bgColor: "#ffffff",
          color: "#141414",
          borderColor: "#dcdcdc",
          accentColor: "#141414",
          fontSize: 14,
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: 4,
          shadow: true
        };
        break;
    }

    var merged = Object.assign({}, base, spec, overrides || {});
    if (overrides && overrides.filters) {
      merged.filters = Object.assign({}, spec.filters || {}, overrides.filters);
    }
    if (overrides && overrides.animation) {
      merged.animation = Object.assign({}, base.animation, spec.animation || {}, overrides.animation);
    }
    return merged;
  }

  function normalizeNavbarItems(el) {
    if (Array.isArray(el.menuItems) && el.menuItems.length) {
      return el.menuItems;
    }
    return String(el.linksText || "Home, Features, Media, Contact")
      .split(",")
      .map(function (s) { return s.trim(); })
      .filter(Boolean)
      .map(function (label) {
        return { label: label, href: "#", submenu: [] };
      });
  }

  function renderInteractiveInnerHtml(el) {
    var Media = global.PageCraftMedia;
    var radius = (el.borderRadius || 0) + "px";

    if (el.type === "navbar") {
      var items = normalizeNavbarItems(el);
      var subBg = el.submenuBg || "#ffffff";
      var subText = el.submenuText || "#141414";
      var trig = el.triggerMode || "hover";

      var linksHtml = items
        .map(function (item) {
          var subs = Array.isArray(item.submenu) ? item.submenu : [];
          var caret = subs.length ? ' <span style="font-size:0.75em;opacity:0.75;">▾</span>' : "";
          var subHtml = "";
          if (subs.length) {
            subHtml =
              '<div class="pc-submenu-panel" style="background:' + subBg + ';color:' + subText + ';">' +
                subs
                  .map(function (sub) {
                    return '<a class="pc-submenu-link" href="' + Media.escapeAttr(sub.href || "#") + '" style="color:' + subText + ';">' + Media.escapeHtml(sub.label) + "</a>";
                  })
                  .join("") +
              "</div>";
          }
          return (
            '<div class="pc-nav-item" data-trigger="' + Media.escapeAttr(trig) + '">' +
              '<a class="pc-nav-link" href="' + Media.escapeAttr(item.href || "#") + '">' + Media.escapeHtml(item.label) + caret + "</a>" +
              subHtml +
            "</div>"
          );
        })
        .join("");

      return (
        '<nav data-font-target="1" class="el-navbar-wrap" style="background:' + (el.bgColor || "#141414") + ';color:' + (el.color || "#f5f5f5") +
        ';font-size:' + (el.fontSize || 15) + 'px;font-family:' + Media.escapeAttr(el.fontFamily || "sans-serif") + ';border-radius:' + radius + ';">' +
          '<span class="el-navbar-brand">' + Media.escapeHtml(el.brandText || "Brand") + "</span>" +
          '<div class="el-navbar-links">' + linksHtml + "</div>" +
        "</nav>"
      );
    }

    if (el.type === "dropdown") {
      var ddItems = Array.isArray(el.items) ? el.items : [];
      var ddSubBg = el.submenuBg || "#ffffff";
      var ddSubText = el.submenuText || "#141414";
      var ddList = ddItems
        .map(function (it) {
          return '<a class="pc-submenu-link" href="' + Media.escapeAttr(it.href || "#") + '" style="color:' + ddSubText + ';">' + Media.escapeHtml(it.label) + "</a>";
        })
        .join("");

      return (
        '<div class="pc-dropdown-wrap" data-trigger="' + Media.escapeAttr(el.triggerMode || "click") + '">' +
          '<button type="button" data-font-target="1" class="pc-dropdown-trigger" style="background:' + (el.bgColor || "#ffffff") +
          ';color:' + (el.color || "#141414") + ';border:1px solid ' + (el.borderColor || "#cccccc") +
          ';border-radius:' + radius + ';font-size:' + (el.fontSize || 14) + 'px;font-family:' + Media.escapeAttr(el.fontFamily || "sans-serif") + ';">' +
            '<span>' + Media.escapeHtml(el.label || "Menu") + "</span>" +
            '<span style="font-size:0.8em;opacity:0.7;">▾</span>' +
          "</button>" +
          '<div class="pc-dropdown-menu" style="background:' + ddSubBg + ';color:' + ddSubText + ';">' + ddList + "</div>" +
        "</div>"
      );
    }

    if (el.type === "tabs") {
      var tabList = Array.isArray(el.tabs) ? el.tabs : [];
      var actIdx = Math.max(0, Math.min(tabList.length - 1, Number(el.activeIndex) || 0));
      var accent = el.accentColor || "#141414";
      var barHtml = tabList
        .map(function (t, i) {
          var active = i === actIdx;
          return (
            '<button type="button" class="pc-tab-btn' + (active ? " active" : "") + '" data-tab-idx="' + i + '" style="' +
            (active ? "border-bottom-color:" + accent + ";color:" + accent + ";" : "") + '">' +
              Media.escapeHtml(t.title || "Tab " + (i + 1)) +
            "</button>"
          );
        })
        .join("");
      var panelsHtml = tabList
        .map(function (t, i) {
          var active = i === actIdx;
          return (
            '<div class="pc-tab-panel' + (active ? " active" : "") + '" data-tab-panel="' + i + '">' +
              Media.escapeHtml(t.body || "") +
            "</div>"
          );
        })
        .join("");

      return (
        '<div data-font-target="1" class="pc-tabs-wrap" data-accent="' + Media.escapeAttr(accent) + '" style="background:' + (el.bgColor || "#ffffff") +
        ';color:' + (el.color || "#141414") + ';border:1px solid ' + (el.borderColor || "#dcdcdc") +
        ';border-radius:' + radius + ';font-size:' + (el.fontSize || 14) + 'px;font-family:' + Media.escapeAttr(el.fontFamily || "sans-serif") + ';">' +
          '<div class="pc-tabs-bar">' + barHtml + "</div>" +
          '<div class="pc-tabs-panels">' + panelsHtml + "</div>" +
        "</div>"
      );
    }

    if (el.type === "accordion") {
      var accItems = Array.isArray(el.items) ? el.items : [];
      var openIdx = el.openIndex != null ? Number(el.openIndex) : 0;
      var accHtml = accItems
        .map(function (it, i) {
          var isOpen = i === openIdx;
          return (
            '<div class="pc-acc-item' + (isOpen ? " open" : "") + '">' +
              '<button type="button" class="pc-acc-trigger">' +
                '<span>' + Media.escapeHtml(it.title || "Question") + "</span>" +
                '<span class="pc-acc-chevron">▾</span>' +
              "</button>" +
              '<div class="pc-acc-body">' + Media.escapeHtml(it.body || "") + "</div>" +
            "</div>"
          );
        })
        .join("");

      return (
        '<div data-font-target="1" class="pc-accordion-wrap" style="background:' + (el.bgColor || "#ffffff") +
        ';color:' + (el.color || "#141414") + ';border:1px solid ' + (el.borderColor || "#dcdcdc") +
        ';border-radius:' + radius + ';font-size:' + (el.fontSize || 14) + 'px;font-family:' + Media.escapeAttr(el.fontFamily || "sans-serif") + ';">' +
          accHtml +
        "</div>"
      );
    }

    return "";
  }

  function anim(name, delay, duration, iteration, hoverEffect, easing) {
    return {
      name: name || "none",
      delay: delay || 0,
      duration: duration || 0.7,
      iteration: iteration || "1",
      hoverEffect: hoverEffect || "none",
      easing: easing || "ease-out"
    };
  }

  function buildStarterTemplates() {
    var Media = global.PageCraftMedia;
    return [
      {
        id: "blank",
        badge: "Clean Start",
        name: "Blank Webpage",
        description: "Empty white canvas ready for your own freeform layout.",
        page: {
          title: "Untitled Webpage",
          width: 1120,
          height: 760,
          background: "#ffffff"
        },
        elements: []
      },
      {
        id: "multimedia-showcase",
        badge: "Featured",
        name: "Multimedia Creator Page",
        description: "Hero heading, image artwork, playable audio card, and animated CTA.",
        page: {
          title: "Sound & Visuals Studio",
          width: 1120,
          height: 780,
          background: "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)"
        },
        elements: [
          createDefaultElement("navbar", 48, 28, {
            width: 1024,
            height: 60,
            brandText: "WaveCraft",
            linksText: "Listen, Watch, Gallery, Contact",
            animation: anim("slideDown", 0, 0.55)
          }),
          createDefaultElement("heading", 56, 132, {
            width: 520,
            height: 110,
            text: "Create, Mix & Publish Your Web Story",
            fontSize: 42,
            animation: anim("slideUp", 0.08, 0.65)
          }),
          createDefaultElement("text", 56, 256, {
            width: 490,
            height: 92,
            text: "Drag any block to rearrange this layout, resize handles to reframe media, and right-click any item to tweak audio, video, animations, or visual filters.",
            animation: anim("fadeIn", 0.18, 0.7)
          }),
          createDefaultElement("button", 56, 366, {
            width: 185,
            height: 48,
            text: "Start Listening",
            bgColor: "#4f46e5",
            animation: anim("zoomIn", 0.25, 0.5, "1", "lift")
          }),
          createDefaultElement("audio", 56, 444, {
            width: 480,
            height: 116,
            title: "Midnight Horizons (Demo)",
            artist: "PageCraft Synth Engine",
            accentColor: "#ec4899",
            animation: anim("slideUp", 0.3, 0.65, "1", "lift")
          }),
          createDefaultElement("image", 604, 132, {
            width: 460,
            height: 310,
            src: Media.PRESET_IMAGES[0].src,
            alt: "Aurora Peaks artwork",
            animation: anim("zoomIn", 0.12, 0.75, "1", "grow")
          }),
          createDefaultElement("quote", 604, 466, {
            width: 460,
            height: 116,
            text: "\"Every pixel and soundwave is freely movable and editable right from your browser.\"",
            author: "— Right-click anything to customize",
            animation: anim("fadeIn", 0.35, 0.7)
          })
        ]
      },
      {
        id: "podcast-hub",
        badge: "Audio + Video",
        name: "Podcast & Video Hub",
        description: "Dark-mode media landing page with video frame, episode audio, and show notes.",
        page: {
          title: "The Makers Podcast",
          width: 1120,
          height: 800,
          background: "#0f172a"
        },
        elements: [
          createDefaultElement("shape", 48, 36, {
            width: 1024,
            height: 70,
            bgColor: "#1e293b",
            borderColor: "#334155",
            borderRadius: 14,
            animation: anim("slideDown", 0, 0.5)
          }),
          createDefaultElement("heading", 74, 48, {
            width: 420,
            height: 46,
            text: "EPISODE 42 • CREATIVE WEB",
            fontSize: 22,
            color: "#f8fafc",
            animation: anim("fadeIn", 0.1, 0.6)
          }),
          createDefaultElement("video", 56, 136, {
            width: 560,
            height: 320,
            animation: anim("zoomIn", 0.12, 0.7)
          }),
          createDefaultElement("heading", 648, 136, {
            width: 416,
            height: 98,
            text: "Designing Dynamic Web Experiences",
            fontSize: 34,
            color: "#f8fafc",
            animation: anim("slideRight", 0.15, 0.65)
          }),
          createDefaultElement("text", 648, 248, {
            width: 416,
            height: 108,
            text: "Tune in to our deep dive on interactive layouts, browser audio synthesis, and visual storytelling.",
            color: "#cbd5e1",
            animation: anim("fadeIn", 0.25, 0.7)
          }),
          createDefaultElement("audio", 648, 372, {
            width: 416,
            height: 114,
            title: "Episode 42 — Full Audio",
            artist: "Makers Radio",
            bgColor: "#1e293b",
            accentColor: "#38bdf8",
            animation: anim("slideUp", 0.3, 0.65, "1", "glow")
          }),
          createDefaultElement("divider", 56, 500, {
            width: 1008,
            lineColor: "#334155"
          }),
          createDefaultElement("image", 56, 540, {
            width: 310,
            height: 190,
            src: Media.PRESET_IMAGES[1].src,
            alt: "Ocean Waves cover",
            animation: anim("slideUp", 0.15, 0.6, "1", "lift")
          }),
          createDefaultElement("image", 404, 540, {
            width: 310,
            height: 190,
            src: Media.PRESET_IMAGES[2].src,
            alt: "Emerald Prism cover",
            animation: anim("slideUp", 0.28, 0.6, "1", "lift")
          }),
          createDefaultElement("image", 752, 540, {
            width: 310,
            height: 190,
            src: Media.PRESET_IMAGES[3].src,
            alt: "Warm Sunset cover",
            animation: anim("slideUp", 0.4, 0.6, "1", "lift")
          })
        ]
      },
      {
        id: "product-launch",
        badge: "SaaS / Tech",
        name: "Product Launch Landing",
        description: "Cosmic gradient hero, demo video, 3 feature cards that auto-stack on tablet & mobile.",
        page: {
          title: "NovaStudio — Next-Gen Audio & Visuals",
          width: 1120,
          height: 880,
          background: "linear-gradient(160deg, #090d16 0%, #1e1b4b 55%, #0f172a 100%)"
        },
        elements: [
          createDefaultElement("navbar", 48, 24, {
            width: 1024,
            height: 60,
            brandText: "NovaStudio",
            linksText: "Product, Demo, Pricing, Early Access",
            bgColor: "#1e293b",
            animation: anim("slideDown", 0, 0.5)
          }),
          createDefaultElement("heading", 180, 114, {
            width: 760,
            height: 92,
            text: "Ship Interactive Media Pages in Minutes",
            fontSize: 44,
            color: "#ffffff",
            textAlign: "center",
            animation: anim("slideUp", 0.08, 0.65)
          }),
          createDefaultElement("text", 230, 214, {
            width: 660,
            height: 66,
            text: "Drag, resize, animate, and publish crisp web experiences across desktop, tablet, and mobile viewports.",
            fontSize: 17,
            color: "#cbd5e1",
            textAlign: "center",
            animation: anim("fadeIn", 0.18, 0.7)
          }),
          createDefaultElement("button", 465, 294, {
            width: 190,
            height: 48,
            text: "Launch Workspace",
            bgColor: "#6366f1",
            color: "#ffffff",
            borderRadius: 99,
            animation: anim("bounceIn", 0.25, 0.7, "1", "glow")
          }),
          createDefaultElement("video", 260, 368, {
            width: 600,
            height: 250,
            animation: anim("zoomIn", 0.2, 0.75)
          }),
          createDefaultElement("shape", 48, 650, {
            width: 320,
            height: 175,
            bgColor: "#1e293b",
            borderColor: "#334155",
            borderRadius: 16,
            shadow: true,
            animation: anim("slideUp", 0.15, 0.6, "1", "lift")
          }),
          createDefaultElement("heading", 70, 672, {
            width: 276,
            height: 38,
            text: "Freeform Canvas",
            fontSize: 20,
            color: "#f8fafc"
          }),
          createDefaultElement("text", 70, 716, {
            width: 276,
            height: 88,
            text: "Move, rotate, and resize audio, video, and imagery anywhere with smart alignment guides.",
            fontSize: 14,
            color: "#94a3b8"
          }),
          createDefaultElement("shape", 400, 650, {
            width: 320,
            height: 175,
            bgColor: "#1e293b",
            borderColor: "#334155",
            borderRadius: 16,
            shadow: true,
            animation: anim("slideUp", 0.28, 0.6, "1", "lift")
          }),
          createDefaultElement("heading", 422, 672, {
            width: 276,
            height: 38,
            text: "CSS Animations",
            fontSize: 20,
            color: "#f8fafc"
          }),
          createDefaultElement("text", 422, 716, {
            width: 276,
            height: 88,
            text: "Right-click any element to pick entrance keyframes, timing delays, loops, and hover effects.",
            fontSize: 14,
            color: "#94a3b8"
          }),
          createDefaultElement("shape", 752, 650, {
            width: 320,
            height: 175,
            bgColor: "#1e293b",
            borderColor: "#334155",
            borderRadius: 16,
            shadow: true,
            animation: anim("slideUp", 0.4, 0.6, "1", "lift")
          }),
          createDefaultElement("heading", 774, 672, {
            width: 276,
            height: 38,
            text: "Auto-Responsive",
            fontSize: 20,
            color: "#f8fafc"
          }),
          createDefaultElement("text", 774, 716, {
            width: 276,
            height: 88,
            text: "Automatically adapts columns and typography smoothly from PC to tablet and mobile screens.",
            fontSize: 14,
            color: "#94a3b8"
          })
        ]
      },
      {
        id: "creative-portfolio",
        badge: "Portfolio",
        name: "Creative Designer Portfolio",
        description: "Editorial gallery layout with floating accent badge, visual showcase, and client quote.",
        page: {
          title: "Elena Vance — Visual Designer",
          width: 1120,
          height: 840,
          background: "#f8fafc"
        },
        elements: [
          createDefaultElement("navbar", 48, 28, {
            width: 1024,
            height: 58,
            brandText: "Elena.Studio",
            linksText: "Work, About, Reel, Hire Me",
            bgColor: "#ffffff",
            color: "#0f172a",
            animation: anim("fadeIn", 0, 0.5)
          }),
          createDefaultElement("circle", 880, 120, {
            width: 130,
            height: 130,
            bgColor: "#e0e7ff",
            animation: anim("float", 0, 3.2, "infinite", "none", "ease-in-out")
          }),
          createDefaultElement("heading", 56, 126, {
            width: 680,
            height: 106,
            text: "Crafting Expressive Digital Brands & Motion",
            fontSize: 44,
            fontFamily: "Georgia, serif",
            color: "#0f172a",
            animation: anim("slideLeft", 0.08, 0.7)
          }),
          createDefaultElement("text", 56, 240, {
            width: 580,
            height: 82,
            text: "Independent art director blending editorial typography, spatial soundscapes, and responsive interactive media.",
            fontSize: 17,
            color: "#475569",
            animation: anim("fadeIn", 0.18, 0.7)
          }),
          createDefaultElement("button", 56, 336, {
            width: 175,
            height: 46,
            text: "Book a Project",
            bgColor: "#0f172a",
            borderRadius: 99,
            animation: anim("slideUp", 0.25, 0.55, "1", "lift")
          }),
          createDefaultElement("image", 56, 420, {
            width: 320,
            height: 230,
            src: Media.PRESET_IMAGES[2].src,
            alt: "Emerald Prism Design",
            animation: anim("zoomIn", 0.15, 0.65, "1", "grow")
          }),
          createDefaultElement("image", 400, 420, {
            width: 320,
            height: 230,
            src: Media.PRESET_IMAGES[3].src,
            alt: "Sunset Identity",
            animation: anim("zoomIn", 0.25, 0.65, "1", "grow")
          }),
          createDefaultElement("image", 744, 420, {
            width: 320,
            height: 230,
            src: Media.PRESET_IMAGES[1].src,
            alt: "Ocean Editorial",
            animation: anim("zoomIn", 0.35, 0.65, "1", "grow")
          }),
          createDefaultElement("quote", 56, 680, {
            width: 1008,
            height: 112,
            text: "\"Elena transformed our product launch into a living multimedia showcase our customers couldn't stop exploring.\"",
            author: "— Marcus Chen, Product Lead at Atelier",
            bgColor: "#ffffff",
            accentColor: "#0f172a",
            shadow: true,
            animation: anim("slideUp", 0.35, 0.65)
          })
        ]
      },
      {
        id: "music-ep-release",
        badge: "Music / EP",
        name: "Music EP & Audio Release",
        description: "Album cover showcase with 3 playable audio tracks, artist notes, and streaming CTA.",
        page: {
          title: "Solaris EP — Now Streaming",
          width: 1120,
          height: 780,
          background: "linear-gradient(135deg, #18181b 0%, #3b0764 100%)"
        },
        elements: [
          createDefaultElement("image", 64, 84, {
            width: 390,
            height: 390,
            src: Media.PRESET_IMAGES[0].src,
            alt: "Solaris Album Cover",
            borderRadius: 20,
            animation: anim("zoomIn", 0.1, 0.75, "1", "glow")
          }),
          createDefaultElement("heading", 500, 84, {
            width: 540,
            height: 76,
            text: "SOLARIS — ECHOES EP",
            fontSize: 42,
            color: "#fafafa",
            animation: anim("slideRight", 0.1, 0.65)
          }),
          createDefaultElement("text", 500, 166, {
            width: 540,
            height: 72,
            text: "Four ambient synthesizer tracks recorded live. Right-click any player below to upload your own MP3 or WAV stems.",
            color: "#d4d4d8",
            animation: anim("fadeIn", 0.2, 0.7)
          }),
          createDefaultElement("audio", 500, 256, {
            width: 540,
            height: 108,
            title: "01. Starlight Prelude",
            artist: "Solaris",
            bgColor: "#18181b",
            accentColor: "#a855f7",
            animation: anim("slideUp", 0.22, 0.6, "1", "lift")
          }),
          createDefaultElement("audio", 500, 380, {
            width: 540,
            height: 108,
            title: "02. Neon Horizon",
            artist: "Solaris",
            bgColor: "#18181b",
            accentColor: "#ec4899",
            animation: anim("slideUp", 0.34, 0.6, "1", "lift")
          }),
          createDefaultElement("audio", 500, 504, {
            width: 540,
            height: 108,
            title: "03. Midnight Drift",
            artist: "Solaris",
            bgColor: "#18181b",
            accentColor: "#38bdf8",
            animation: anim("slideUp", 0.46, 0.6, "1", "lift")
          }),
          createDefaultElement("button", 64, 512, {
            width: 220,
            height: 50,
            text: "Get Tour Tickets",
            bgColor: "#ec4899",
            color: "#ffffff",
            borderRadius: 99,
            animation: anim("pulse", 0.5, 2.2, "infinite", "glow", "ease-in-out")
          })
        ]
      },
      {
        id: "event-invite",
        badge: "Events",
        name: "Interactive Event Invitation",
        description: "Warm editorial invite with preview video, schedule callout card, and animated RSVP button.",
        page: {
          title: "Design & Sound Summit 2026",
          width: 1120,
          height: 820,
          background: "linear-gradient(135deg, #fff7ed 0%, #ffedd5 50%, #fde68a 100%)"
        },
        elements: [
          createDefaultElement("heading", 160, 56, {
            width: 800,
            height: 92,
            text: "Design & Sound Summit 2026",
            fontSize: 44,
            fontFamily: "Georgia, serif",
            color: "#431407",
            textAlign: "center",
            animation: anim("slideDown", 0.05, 0.7)
          }),
          createDefaultElement("text", 220, 152, {
            width: 680,
            height: 62,
            text: "An afternoon of live creative coding, spatial audio workshops, and visual storytelling in San Francisco.",
            fontSize: 17,
            color: "#7c2d12",
            textAlign: "center",
            animation: anim("fadeIn", 0.18, 0.7)
          }),
          createDefaultElement("video", 80, 246, {
            width: 520,
            height: 300,
            borderRadius: 16,
            animation: anim("zoomIn", 0.2, 0.75)
          }),
          createDefaultElement("shape", 640, 246, {
            width: 400,
            height: 220,
            bgColor: "#ffffff",
            borderColor: "#fdba74",
            borderRadius: 18,
            shadow: true,
            animation: anim("slideRight", 0.22, 0.7)
          }),
          createDefaultElement("heading", 668, 272, {
            width: 344,
            height: 44,
            text: "Saturday, Oct 24 • 2:00 PM",
            fontSize: 22,
            color: "#9a3412"
          }),
          createDefaultElement("text", 668, 326, {
            width: 344,
            height: 118,
            text: "Pier 27 Studio Hall\nKeynotes, hands-on synth labs, and interactive web showcases. Complimentary refreshments included.",
            fontSize: 15,
            color: "#7c2d12"
          }),
          createDefaultElement("button", 640, 492, {
            width: 240,
            height: 54,
            text: "Reserve Free Seat",
            bgColor: "#ea580c",
            borderRadius: 12,
            animation: anim("bounceIn", 0.35, 0.7, "1", "lift")
          }),
          createDefaultElement("quote", 80, 588, {
            width: 960,
            height: 120,
            text: "\"The most inspiring hands-on multimedia gathering of the year.\"",
            author: "— Creative Web Weekly",
            bgColor: "#fffbeb",
            accentColor: "#ea580c",
            color: "#431407",
            animation: anim("slideUp", 0.35, 0.65)
          })
        ]
      },
      {
        id: "corporate-interactive",
        badge: "Clean Pro",
        name: "Clean SaaS + Interactive Menus",
        description: "Crisp professional layout with Navbar submenus, Tabs, Accordion FAQ, and media.",
        page: {
          title: "Northstar Cloud — Platform Overview",
          width: 1120,
          height: 920,
          background: "#f8fafc"
        },
        elements: [
          createDefaultElement("navbar", 48, 24, {
            width: 1024,
            height: 64,
            brandText: "Northstar",
            bgColor: "#ffffff",
            color: "#0f172a",
            submenuBg: "#ffffff",
            submenuText: "#0f172a",
            accentColor: "#2563eb",
            borderRadius: 10
          }),
          createDefaultElement("heading", 56, 128, {
            width: 560,
            height: 104,
            text: "Modern Digital Experiences, Built Cleanly",
            fontSize: 40,
            color: "#0f172a",
            animation: anim("slideUp", 0.05, 0.6)
          }),
          createDefaultElement("text", 56, 244, {
            width: 520,
            height: 82,
            text: "A structured corporate layout featuring interactive dropdown submenus, tabbed content panels, expandable FAQ items, and rich media.",
            fontSize: 16,
            color: "#475569",
            animation: anim("fadeIn", 0.14, 0.65)
          }),
          createDefaultElement("button", 56, 344, {
            width: 176,
            height: 46,
            text: "Request Demo",
            bgColor: "#2563eb",
            borderRadius: 8,
            animation: anim("fadeIn", 0.2, 0.6, "1", "lift")
          }),
          createDefaultElement("dropdown", 250, 344, {
            width: 210,
            height: 46,
            label: "Explore Solutions",
            bgColor: "#ffffff",
            color: "#0f172a"
          }),
          createDefaultElement("image", 624, 124, {
            width: 448,
            height: 274,
            src: Media.PRESET_IMAGES[1].src,
            alt: "Platform overview",
            borderRadius: 12,
            animation: anim("zoomIn", 0.12, 0.7)
          }),
          createDefaultElement("divider", 56, 444, {
            width: 1016,
            lineColor: "#e2e8f0"
          }),
          createDefaultElement("tabs", 56, 488, {
            width: 492,
            height: 260,
            animation: anim("slideUp", 0.2, 0.65)
          }),
          createDefaultElement("accordion", 580, 488, {
            width: 492,
            height: 260,
            animation: anim("slideUp", 0.28, 0.65)
          })
        ]
      },
      {
        id: "link-in-bio",
        badge: "Mobile First",
        name: "Creator Link-in-Bio Card",
        description: "Mobile-sized creator profile card that scales smoothly upward to tablet & desktop.",
        page: {
          title: "Alex Rivera — Links & Audio",
          width: 390,
          height: 760,
          background: "linear-gradient(160deg, #0f172a 0%, #1e293b 100%)"
        },
        elements: [
          createDefaultElement("image", 135, 34, {
            width: 120,
            height: 120,
            src: Media.PRESET_IMAGES[3].src,
            alt: "Creator avatar",
            borderRadius: 999,
            animation: anim("float", 0, 3.0, "infinite", "glow", "ease-in-out")
          }),
          createDefaultElement("heading", 24, 170, {
            width: 342,
            height: 46,
            text: "Alex Rivera",
            fontSize: 28,
            color: "#f8fafc",
            textAlign: "center",
            animation: anim("slideUp", 0.08, 0.6)
          }),
          createDefaultElement("text", 24, 220, {
            width: 342,
            height: 62,
            text: "Audio producer & visual web creator sharing weekly synth patches and design templates.",
            fontSize: 14,
            color: "#cbd5e1",
            textAlign: "center",
            animation: anim("fadeIn", 0.16, 0.65)
          }),
          createDefaultElement("audio", 20, 298, {
            width: 350,
            height: 108,
            title: "Weekly Voice Note #18",
            artist: "Alex Rivera",
            bgColor: "#1e293b",
            accentColor: "#ec4899",
            animation: anim("slideUp", 0.22, 0.6, "1", "lift")
          }),
          createDefaultElement("button", 24, 430, {
            width: 342,
            height: 50,
            text: "Listen on Spotify & Apple",
            bgColor: "#6366f1",
            borderRadius: 12,
            animation: anim("slideUp", 0.28, 0.55, "1", "lift")
          }),
          createDefaultElement("button", 24, 496, {
            width: 342,
            height: 50,
            text: "Download Free Synth Pack",
            bgColor: "#ec4899",
            borderRadius: 12,
            animation: anim("slideUp", 0.36, 0.55, "1", "lift")
          }),
          createDefaultElement("button", 24, 562, {
            width: 342,
            height: 50,
            text: "Watch Studio Tour",
            bgColor: "#0ea5e9",
            borderRadius: 12,
            animation: anim("slideUp", 0.44, 0.55, "1", "lift")
          })
        ]
      },
      {
        id: "aurora-fintech",
        badge: "Showcase + FX",
        name: "Aurora Glass Fintech Showcase",
        description: "Flagship glassmorphism cards, animated KPI counter, interactive tabs, and wired Node FX behaviors.",
        page: {
          title: "Kinetix Finance — Autonomous Treasury",
          width: 1120,
          height: 920,
          background: "radial-gradient(circle at 15% 15%, #312e81 0%, #0f172a 55%, #020617 100%)"
        },
        elements: [
          createDefaultElement("navbar", 48, 24, {
            width: 1024,
            height: 62,
            brandText: "KINETIX",
            bgColor: "#0f172a",
            color: "#f8fafc",
            accentColor: "#22d3ee",
            borderRadius: 14,
            animation: anim("slideDown", 0, 0.5)
          }),
          createDefaultElement("heading", 56, 122, {
            width: 580,
            height: 112,
            text: "Programmable Capital at Global Scale",
            fontSize: 44,
            color: "#ffffff",
            animation: anim("blurIn", 0.08, 0.7)
          }),
          createDefaultElement("text", 56, 244, {
            width: 540,
            height: 76,
            text: "Real-time liquidity orchestration, automated yield routing, and frosted glass telemetry widgets pre-wired in Node FX.",
            fontSize: 16,
            color: "#cbd5e1",
            animation: anim("fadeIn", 0.16, 0.65)
          }),
          createDefaultElement("button", 56, 338, {
            width: 196,
            height: 48,
            text: "Trigger Live Burst",
            bgColor: "#06b6d4",
            color: "#082f49",
            borderRadius: 99,
            animation: anim("popUp", 0.22, 0.6, "1", "glow")
          }),
          createDefaultElement("image", 648, 118, {
            width: 424,
            height: 270,
            src: Media.PRESET_IMAGES[0].src,
            alt: "Aurora Liquidity Visual",
            borderRadius: 20,
            animation: anim("zoomIn", 0.14, 0.75, "1", "shineSweep")
          }),
          createDefaultElement("shape", 56, 426, {
            width: 316,
            height: 148,
            bgColor: "rgba(30, 41, 59, 0.72)",
            borderColor: "rgba(56, 189, 248, 0.35)",
            borderRadius: 18,
            shadow: true,
            animation: anim("riseIn", 0.18, 0.65, "1", "lift")
          }),
          createDefaultElement("heading", 78, 446, {
            width: 270,
            height: 46,
            text: "$482M",
            fontSize: 34,
            color: "#38bdf8"
          }),
          createDefaultElement("text", 78, 498, {
            width: 270,
            height: 54,
            text: "Daily automated treasury volume settled with sub-second finality.",
            fontSize: 13.5,
            color: "#cbd5e1"
          }),
          createDefaultElement("shape", 402, 426, {
            width: 316,
            height: 148,
            bgColor: "rgba(30, 41, 59, 0.72)",
            borderColor: "rgba(168, 85, 247, 0.35)",
            borderRadius: 18,
            shadow: true,
            animation: anim("riseIn", 0.26, 0.65, "1", "lift")
          }),
          createDefaultElement("heading", 424, 446, {
            width: 270,
            height: 46,
            text: "99.99%",
            fontSize: 34,
            color: "#c084fc"
          }),
          createDefaultElement("text", 424, 498, {
            width: 270,
            height: 54,
            text: "Active multi-region routing uptime across 42 global corridors.",
            fontSize: 13.5,
            color: "#cbd5e1"
          }),
          createDefaultElement("shape", 748, 426, {
            width: 324,
            height: 148,
            bgColor: "rgba(30, 41, 59, 0.72)",
            borderColor: "rgba(52, 211, 153, 0.35)",
            borderRadius: 18,
            shadow: true,
            animation: anim("riseIn", 0.34, 0.65, "1", "lift")
          }),
          createDefaultElement("heading", 770, 446, {
            width: 280,
            height: 46,
            text: "140 ms",
            fontSize: 34,
            color: "#34d399"
          }),
          createDefaultElement("text", 770, 498, {
            width: 280,
            height: 54,
            text: "Average cross-ledger settlement speed with instant FX hedging.",
            fontSize: 13.5,
            color: "#cbd5e1"
          }),
          createDefaultElement("tabs", 56, 606, {
            width: 1016,
            height: 250,
            bgColor: "#0f172a",
            color: "#e2e8f0",
            borderColor: "#334155",
            accentColor: "#22d3ee",
            borderRadius: 16,
            animation: anim("slideUp", 0.32, 0.65)
          })
        ],
        nodeGraph: {
          nodes: [
            { id: "n_fx_glass", type: "css_glass_fx", x: 60, y: 70, bypassed: false, params: { tintColor: "#1e293b", alpha: 0.52, blur: 16, borderAlpha: 0.28, radius: 18 } },
            { id: "n_fx_hover", type: "css_hover", x: 60, y: 310, bypassed: false, params: { scale: 1.03, liftY: -6, duration: 0.25, glow: true, glowColor: "#22d3ee" } },
            { id: "n_fx_tgt_card", type: "target_tag", x: 390, y: 170, bypassed: false, params: { tagGroup: "shape" } },
            { id: "n_fx_click", type: "js_on_click", x: 60, y: 540, bypassed: false, params: { preventDefault: true } },
            { id: "n_fx_burst", type: "js_confetti_burst", x: 340, y: 540, bypassed: false, params: { color: "#22d3ee", count: 14, spread: 80 } },
            { id: "n_fx_tgt_btn", type: "target_tag", x: 650, y: 540, bypassed: false, params: { tagGroup: "button" } }
          ],
          links: [
            { id: "l_fx_1", fromNode: "n_fx_glass", fromPort: 0, toNode: "n_fx_tgt_card", toPort: 0 },
            { id: "l_fx_2", fromNode: "n_fx_hover", fromPort: 0, toNode: "n_fx_tgt_card", toPort: 0 },
            { id: "l_fx_3", fromNode: "n_fx_click", fromPort: 0, toNode: "n_fx_burst", toPort: 0 },
            { id: "l_fx_4", fromNode: "n_fx_burst", fromPort: 0, toNode: "n_fx_tgt_btn", toPort: 1 }
          ],
          panX: 40,
          panY: 30,
          zoom: 0.92
        }
      },
      {
        id: "cyber-synth-launch",
        badge: "Neon + FX",
        name: "Cyberpunk Synth & Game Hub",
        description: "Electric neon showcase with trailer video, audio stem, clipped visuals, and click-to-play FX.",
        page: {
          title: "NEON PULSE 2099 — Interactive Experience",
          width: 1120,
          height: 860,
          background: "linear-gradient(150deg, #050816 0%, #1e1b4b 45%, #3b0764 100%)"
        },
        elements: [
          createDefaultElement("heading", 64, 46, {
            width: 680,
            height: 88,
            text: "NEON PULSE // 2099",
            fontSize: 48,
            color: "#22d3ee",
            animation: anim("popRotate", 0.05, 0.7)
          }),
          createDefaultElement("text", 64, 140, {
            width: 560,
            height: 70,
            text: "Spatial cyberpunk sound design & playable browser demo. Click the neon trigger or hover gallery frames.",
            fontSize: 16,
            color: "#e2e8f0",
            animation: anim("fadeIn", 0.14, 0.65)
          }),
          createDefaultElement("button", 64, 224, {
            width: 210,
            height: 48,
            text: "Play Synth Stem",
            bgColor: "#f43f5e",
            color: "#ffffff",
            borderRadius: 8,
            animation: anim("pulse", 0.2, 2.0, "infinite", "glow")
          }),
          createDefaultElement("audio", 64, 294, {
            width: 480,
            height: 110,
            title: "Track 01 — Overdrive Circuit",
            artist: "Kuroda Synth Labs",
            bgColor: "#0f172a",
            accentColor: "#22d3ee",
            animation: anim("slideLeft", 0.22, 0.65)
          }),
          createDefaultElement("video", 584, 52, {
            width: 472,
            height: 310,
            borderRadius: 16,
            animation: anim("zoomIn", 0.16, 0.75)
          }),
          createDefaultElement("image", 64, 444, {
            width: 300,
            height: 220,
            src: Media.PRESET_IMAGES[4].src,
            alt: "Cyber Grid Artwork",
            borderRadius: 18,
            animation: anim("slideUp", 0.2, 0.65, "1", "tilt")
          }),
          createDefaultElement("image", 410, 444, {
            width: 300,
            height: 220,
            src: Media.PRESET_IMAGES[0].src,
            alt: "Aurora Synth Cover",
            borderRadius: 18,
            animation: anim("slideUp", 0.3, 0.65, "1", "tilt")
          }),
          createDefaultElement("image", 756, 444, {
            width: 300,
            height: 220,
            src: Media.PRESET_IMAGES[2].src,
            alt: "Emerald Prism Cover",
            borderRadius: 18,
            animation: anim("slideUp", 0.4, 0.65, "1", "tilt")
          }),
          createDefaultElement("accordion", 64, 692, {
            width: 992,
            height: 140,
            bgColor: "#0f172a",
            color: "#f8fafc",
            borderColor: "#334155",
            accentColor: "#f43f5e",
            borderRadius: 12
          })
        ]
      },
      {
        id: "editorial-magazine",
        badge: "Editorial",
        name: "Editorial Lookbook & Film",
        description: "Warm magazine layout mixing serif typography, cinema embed, quote callout, and dropdown menu.",
        page: {
          title: "ATELIER ISSUE 09 — Sound & Form",
          width: 1120,
          height: 860,
          background: "#fafaf9"
        },
        elements: [
          createDefaultElement("navbar", 48, 24, {
            width: 1024,
            height: 60,
            brandText: "ATELIER // 09",
            bgColor: "#fafaf9",
            color: "#1c1917",
            submenuBg: "#ffffff",
            submenuText: "#1c1917",
            accentColor: "#b45309",
            borderRadius: 4
          }),
          createDefaultElement("heading", 56, 114, {
            width: 640,
            height: 118,
            text: "Architecture of Light, Motion & Sound",
            fontSize: 46,
            fontFamily: "Georgia, serif",
            color: "#1c1917",
            animation: anim("riseIn", 0.08, 0.75)
          }),
          createDefaultElement("dropdown", 760, 128, {
            width: 240,
            height: 46,
            label: "Browse Issue Chapters",
            bgColor: "#ffffff",
            color: "#1c1917",
            borderColor: "#d6d3d1"
          }),
          createDefaultElement("image", 56, 260, {
            width: 480,
            height: 310,
            src: Media.PRESET_IMAGES[3].src,
            alt: "Warm Horizon Feature",
            borderRadius: 6,
            animation: anim("kenBurns", 0, 8, "infinite", "none")
          }),
          createDefaultElement("quote", 572, 260, {
            width: 492,
            height: 150,
            text: "\"Every digital space deserves the tactile calm of print paired with the immediacy of living media.\"",
            author: "— Issue 09 Curatorial Essay",
            bgColor: "#fef3c7",
            color: "#451a03",
            accentColor: "#d97706",
            borderRadius: 6,
            animation: anim("slideRight", 0.16, 0.7)
          }),
          createDefaultElement("audio", 572, 434, {
            width: 492,
            height: 136,
            title: "Director Commentary — Part I",
            artist: "Atelier Audio Journal",
            bgColor: "#292524",
            color: "#fafaf9",
            accentColor: "#f59e0b",
            borderRadius: 6
          }),
          createDefaultElement("divider", 56, 608, {
            width: 1008,
            lineColor: "#d6d3d1"
          }),
          createDefaultElement("video", 56, 646, {
            width: 520,
            height: 186,
            borderRadius: 6
          }),
          createDefaultElement("text", 608, 654, {
            width: 456,
            height: 112,
            text: "Explore the full interactive showcase in Preview mode, or open Node FX to wire frosted cards, scroll triggers, and geometric image masks.",
            fontSize: 15.5,
            color: "#44403c"
          }),
          createDefaultElement("button", 608, 774, {
            width: 200,
            height: 46,
            text: "Subscribe to Journal",
            bgColor: "#b45309",
            color: "#ffffff",
            borderRadius: 4,
            animation: anim("fadeIn", 0.25, 0.65, "1", "lift")
          })
        ]
      }
    ];
  }

  function getButtonAppearance(el) {
    var variant = el.buttonVariant || "solid";
    var fill = el.bgColor || "#4f46e5";
    var fg = el.color || "#ffffff";
    var bw = el.borderWidth != null ? Number(el.borderWidth) : 0;
    var bc = el.borderColor && el.borderColor !== "transparent" ? el.borderColor : fill;
    var rad = variant === "pill" ? 999 : (el.borderRadius != null ? el.borderRadius : 10);

    if (variant === "outline") {
      return {
        background: "transparent",
        color: fg === "#ffffff" ? fill : fg,
        border: Math.max(2, bw || 2) + "px solid " + bc,
        borderRadius: rad,
        letterSpacing: (el.letterSpacing || 0) + "px"
      };
    }
    if (variant === "soft") {
      return {
        background: fill === "#0f172a" ? "#e2e8f0" : (fill + (fill.length === 7 ? "22" : "")),
        color: fg === "#ffffff" ? fill : fg,
        border: bw > 0 ? bw + "px " + (el.borderStyle || "solid") + " " + bc : "1px solid transparent",
        borderRadius: rad,
        letterSpacing: (el.letterSpacing || 0) + "px"
      };
    }
    return {
      background: fill,
      color: fg,
      border: bw > 0 ? bw + "px " + (el.borderStyle || "solid") + " " + bc : "none",
      borderRadius: rad,
      letterSpacing: (el.letterSpacing || 0) + "px"
    };
  }

  global.PageCraftCatalog = {
    COMPONENT_CATALOG: COMPONENT_CATALOG,
    createDefaultElement: createDefaultElement,
    normalizeNavbarItems: normalizeNavbarItems,
    renderInteractiveInnerHtml: renderInteractiveInnerHtml,
    getButtonAppearance: getButtonAppearance,
    buildStarterTemplates: buildStarterTemplates
  };
})(window);
