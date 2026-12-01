(function (global) {
  "use strict";

  var COMPONENT_CATALOG = [
    {
      type: "image",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Image",
      sub: "JPG, PNG, SVG, URL",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>'
    },
    {
      type: "video",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Video",
      sub: "MP4, WebM, Upload",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>'
    },
    {
      type: "audio",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Audio",
      sub: "MP3, WAV, Player",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>'
    },
    {
      type: "embed",
      group: "multimedia",
      groupTitle: "Multimedia",
      label: "Embed",
      sub: "YouTube, Iframe",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>'
    },
    {
      type: "heading",
      group: "typography",
      groupTitle: "Typography",
      label: "Heading",
      sub: "Title / Display",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4v16M18 4v16M6 12h12"/></svg>'
    },
    {
      type: "text",
      group: "typography",
      groupTitle: "Typography",
      label: "Text Block",
      sub: "Paragraph / Copy",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="14" y2="18"/></svg>'
    },
    {
      type: "quote",
      group: "typography",
      groupTitle: "Typography",
      label: "Quote Card",
      sub: "Callout / Quote",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"/><path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"/></svg>'
    },
    {
      type: "button",
      group: "typography",
      groupTitle: "Typography",
      label: "Button",
      sub: "Clickable Link",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="10" rx="5"/><line x1="9" y1="12" x2="15" y2="12"/></svg>'
    },
    {
      type: "shape",
      group: "layout",
      groupTitle: "Layout & Shapes",
      label: "Box / Card",
      sub: "Container / Panel",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="3"/></svg>'
    },
    {
      type: "circle",
      group: "layout",
      groupTitle: "Layout & Shapes",
      label: "Circle",
      sub: "Badge / Accent",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/></svg>'
    },
    {
      type: "divider",
      group: "layout",
      groupTitle: "Layout & Shapes",
      label: "Divider",
      sub: "Horizontal Rule",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/></svg>'
    },
    {
      type: "navbar",
      group: "layout",
      groupTitle: "Layout & Shapes",
      label: "Navbar",
      sub: "Header Bar",
      icon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="6" y1="12" x2="10" y2="12"/><line x1="14" y1="12" x2="18" y2="12"/></svg>'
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
          color: "#0f172a",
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
          color: "#334155",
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
          color: "#1e293b",
          bgColor: "#f1f5f9",
          accentColor: "#6366f1",
          textAlign: "left",
          borderRadius: 12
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
          bgColor: "#4f46e5",
          borderRadius: 10,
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
          bgColor: "#111827",
          color: "#f8fafc",
          accentColor: "#6366f1",
          borderRadius: 14,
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
          borderRadius: 10,
          shadow: true
        };
        break;
      case "shape":
        spec = {
          name: "Box / Card",
          width: 280,
          height: 180,
          shapeKind: "rounded",
          bgColor: "#eef2ff",
          borderColor: "#c7d2fe",
          borderWidth: 1,
          borderRadius: 16
        };
        break;
      case "circle":
        spec = {
          name: "Circle",
          width: 140,
          height: 140,
          shapeKind: "circle",
          bgColor: "#6366f1",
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
          lineColor: "#cbd5e1",
          lineThickness: 2,
          lineStyle: "solid"
        };
        break;
      case "navbar":
        spec = {
          name: "Navbar",
          width: 1020,
          height: 64,
          brandText: "StudioWeb",
          linksText: "Home, Features, Media, Contact",
          bgColor: "#0f172a",
          color: "#f8fafc",
          fontSize: 15,
          fontFamily: "system-ui, -apple-system, sans-serif",
          borderRadius: 12,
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
      }
    ];
  }

  global.PageCraftCatalog = {
    COMPONENT_CATALOG: COMPONENT_CATALOG,
    createDefaultElement: createDefaultElement,
    buildStarterTemplates: buildStarterTemplates
  };
})(window);
