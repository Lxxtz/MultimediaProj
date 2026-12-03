(function (global) {
  "use strict";

  var SOCKET_COLORS = {
    style: "#ebebeb",
    flow: "#a3a3a3",
    action: "#d4d4d4"
  };

  var CATEGORY_META = {
    target: { label: "Targets", color: "#ffffff", bg: "rgba(255, 255, 255, 0.1)" },
    css: { label: "CSS Effects", color: "#d4d4d4", bg: "rgba(255, 255, 255, 0.08)" },
    trigger: { label: "JS Triggers", color: "#9e9e9e", bg: "rgba(255, 255, 255, 0.06)" },
    action: { label: "JS Actions", color: "#e5e5e5", bg: "rgba(255, 255, 255, 0.07)" }
  };

  var TAG_TARGET_OPTIONS = [
    { value: "*", label: "All Elements (*)" },
    { value: "image", label: "All Images (<img>)" },
    { value: "video", label: "All Videos (<video>)" },
    { value: "audio", label: "All Audio (<audio>)" },
    { value: "typography", label: "All Headings & Text" },
    { value: "button", label: "All Buttons (<a>)" },
    { value: "shape", label: "All Cards & Shapes" },
    { value: "interactive", label: "All Interactive (Nav/Tabs/FAQ)" },
    { value: "navbar", label: "All Navbars" },
    { value: "dropdown", label: "All Dropdown Menus" },
    { value: "tabs", label: "All Tabs Panels" },
    { value: "accordion", label: "All Accordions" }
  ];

  var NODE_DEFINITIONS = {
    // TARGET NODES
    target_element: {
      type: "target_element",
      title: "Element Target",
      category: "target",
      desc: "Apply wired CSS & JS directly to one specific webpage element.",
      inputs: [
        { name: "CSS Style", type: "style", multi: true },
        { name: "JS Behavior", type: "action", multi: true }
      ],
      outputs: [],
      defaults: { elementId: "" },
      widgets: [
        { key: "elementId", label: "Element", kind: "elementPicker" }
      ]
    },
    target_tag: {
      type: "target_tag",
      title: "Tag / Group Target",
      category: "target",
      desc: "Apply wired CSS & JS to every element matching a tag/type.",
      inputs: [
        { name: "CSS Style", type: "style", multi: true },
        { name: "JS Behavior", type: "action", multi: true }
      ],
      outputs: [],
      defaults: { tagGroup: "image" },
      widgets: [
        { key: "tagGroup", label: "Tag / Group", kind: "select", options: TAG_TARGET_OPTIONS }
      ]
    },

    // CSS EFFECT NODES (Clean & Professional, No Glassmorphism)
    css_surface: {
      type: "css_surface",
      title: "Surface & Elevation",
      category: "css",
      desc: "Clean solid background fill, subtle shadow depth, text color, and crisp radius.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { bgColor: "#ffffff", elevation: "medium", borderColor: "#dcdcdc", radius: 4, overrideText: false, textColor: "#141414" },
      widgets: [
        { key: "bgColor", label: "Surface Color", kind: "color" },
        {
          key: "elevation",
          label: "Elevation",
          kind: "select",
          options: [
            { value: "flat", label: "Flat (Crisp Border)" },
            { value: "soft", label: "Soft Card Shadow" },
            { value: "medium", label: "Elevated Panel" },
            { value: "deep", label: "Deep Hero Card" }
          ]
        },
        { key: "borderColor", label: "Border", kind: "color" },
        { key: "radius", label: "Radius", kind: "range", min: 0, max: 36, step: 2, unit: "px" },
        { key: "overrideText", label: "Set Text Color", kind: "toggle" },
        { key: "textColor", label: "Text Color", kind: "color" }
      ]
    },
    css_typography: {
      type: "css_typography",
      title: "Typography & Spacing",
      category: "css",
      desc: "Refine font weight, tracking, line height, and text casing.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { weight: "600", letterSpacing: 0, lineHeight: 1.45, transform: "none" },
      widgets: [
        {
          key: "weight",
          label: "Weight",
          kind: "select",
          options: [
            { value: "400", label: "Regular (400)" },
            { value: "500", label: "Medium (500)" },
            { value: "600", label: "Semibold (600)" },
            { value: "700", label: "Bold (700)" }
          ]
        },
        { key: "letterSpacing", label: "Tracking", kind: "range", min: -1, max: 6, step: 0.5, unit: "px" },
        { key: "lineHeight", label: "Line Height", kind: "range", min: 1.1, max: 2.2, step: 0.05, unit: "" },
        {
          key: "transform",
          label: "Casing",
          kind: "select",
          options: [
            { value: "none", label: "Normal" },
            { value: "uppercase", label: "UPPERCASE" },
            { value: "capitalize", label: "Capitalize Words" }
          ]
        }
      ]
    },
    css_glow: {
      type: "css_glow",
      title: "Accent Shadow & Ring",
      category: "css",
      desc: "Clean outer shadow or focused accent ring around elements.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { color: "#525252", spread: 20, intensity: 0.45, inset: false },
      widgets: [
        { key: "color", label: "Accent Color", kind: "color" },
        { key: "spread", label: "Spread", kind: "range", min: 4, max: 56, step: 2, unit: "px" },
        { key: "intensity", label: "Opacity", kind: "range", min: 0.1, max: 0.95, step: 0.05, unit: "" },
        { key: "inset", label: "Inner Ring", kind: "toggle" }
      ]
    },
    css_gradient: {
      type: "css_gradient",
      title: "Gradient Surface",
      category: "css",
      desc: "Rich linear gradient on backgrounds or text.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { color1: "#262626", color2: "#8c8c8c", angle: 135, applyTo: "background" },
      widgets: [
        { key: "color1", label: "Start", kind: "color" },
        { key: "color2", label: "End", kind: "color" },
        { key: "angle", label: "Angle", kind: "range", min: 0, max: 360, step: 5, unit: "°" },
        {
          key: "applyTo",
          label: "Apply To",
          kind: "select",
          options: [
            { value: "background", label: "Background Fill" },
            { value: "text", label: "Text Gradient" }
          ]
        }
      ]
    },
    css_border: {
      type: "css_border",
      title: "Border & Frame",
      category: "css",
      desc: "Custom stroke width, line style, color, and corner radius.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { width: 2, style: "solid", color: "#737373", radius: 6 },
      widgets: [
        { key: "width", label: "Width", kind: "range", min: 0, max: 14, step: 1, unit: "px" },
        {
          key: "style",
          label: "Style",
          kind: "select",
          options: [
            { value: "solid", label: "Solid" },
            { value: "dashed", label: "Dashed" },
            { value: "dotted", label: "Dotted" },
            { value: "double", label: "Double" }
          ]
        },
        { key: "color", label: "Color", kind: "color" },
        { key: "radius", label: "Radius", kind: "range", min: 0, max: 64, step: 2, unit: "px" }
      ]
    },
    css_transform: {
      type: "css_transform",
      title: "Transform & Skew",
      category: "css",
      desc: "Scale, skew, tilt, or offset element geometry via CSS.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { scale: 1.0, skewX: 0, rotate: 0, translateY: 0 },
      widgets: [
        { key: "scale", label: "Scale", kind: "range", min: 0.6, max: 1.4, step: 0.05, unit: "×" },
        { key: "skewX", label: "Skew X", kind: "range", min: -25, max: 25, step: 1, unit: "°" },
        { key: "rotate", label: "Tilt", kind: "range", min: -45, max: 45, step: 1, unit: "°" },
        { key: "translateY", label: "Offset Y", kind: "range", min: -30, max: 30, step: 2, unit: "px" }
      ]
    },
    css_filter: {
      type: "css_filter",
      title: "Color Filter FX",
      category: "css",
      desc: "Hue shift, invert, contrast, saturation, and drop shadow.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { hue: 0, invert: 0, contrast: 110, saturate: 120, shadow: 10 },
      widgets: [
        { key: "hue", label: "Hue Rotate", kind: "range", min: 0, max: 360, step: 5, unit: "°" },
        { key: "invert", label: "Invert", kind: "range", min: 0, max: 100, step: 5, unit: "%" },
        { key: "contrast", label: "Contrast", kind: "range", min: 50, max: 200, step: 5, unit: "%" },
        { key: "saturate", label: "Saturate", kind: "range", min: 0, max: 250, step: 5, unit: "%" },
        { key: "shadow", label: "Drop Shadow", kind: "range", min: 0, max: 28, step: 2, unit: "px" }
      ]
    },
    css_hover: {
      type: "css_hover",
      title: "Hover State FX",
      category: "css",
      desc: "Smooth CSS transition on mouse hover (scale, lift, glow).",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { scale: 1.05, liftY: -6, duration: 0.25, glow: true, glowColor: "#525252" },
      widgets: [
        { key: "scale", label: "Hover Scale", kind: "range", min: 0.9, max: 1.25, step: 0.01, unit: "×" },
        { key: "liftY", label: "Lift Y", kind: "range", min: -24, max: 12, step: 1, unit: "px" },
        { key: "duration", label: "Speed", kind: "range", min: 0.1, max: 1.0, step: 0.05, unit: "s" },
        { key: "glow", label: "Hover Glow", kind: "toggle" },
        { key: "glowColor", label: "Glow Color", kind: "color" }
      ]
    },
    css_custom_props: {
      type: "css_custom_props",
      title: "Spacing, Blend & Cursor",
      category: "css",
      desc: "Customize inner padding, blend mode, opacity, layer boost, and pointer cursor.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { padding: 8, opacity: 100, blendMode: "normal", cursor: "pointer", zBoost: false },
      widgets: [
        { key: "padding", label: "Padding", kind: "range", min: 0, max: 40, step: 2, unit: "px" },
        { key: "opacity", label: "Opacity", kind: "range", min: 15, max: 100, step: 5, unit: "%" },
        {
          key: "blendMode",
          label: "Blend",
          kind: "select",
          options: [
            { value: "normal", label: "Normal" },
            { value: "multiply", label: "Multiply" },
            { value: "screen", label: "Screen" },
            { value: "overlay", label: "Overlay" }
          ]
        },
        {
          key: "cursor",
          label: "Cursor",
          kind: "select",
          options: [
            { value: "auto", label: "Default" },
            { value: "pointer", label: "Pointer (Hand)" },
            { value: "grab", label: "Grab" },
            { value: "zoom-in", label: "Zoom In" }
          ]
        },
        { key: "zBoost", label: "Bring Above Siblings", kind: "toggle" }
      ]
    },
    css_accent_bar: {
      type: "css_accent_bar",
      title: "Accent Stripe Frame",
      category: "css",
      desc: "Adds a crisp editorial accent border bar on left, top, or bottom edge.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { side: "left", thickness: 5, color: "#262626", radius: 4 },
      widgets: [
        {
          key: "side",
          label: "Edge",
          kind: "select",
          options: [
            { value: "left", label: "Left Edge" },
            { value: "top", label: "Top Edge" },
            { value: "bottom", label: "Bottom Edge" }
          ]
        },
        { key: "thickness", label: "Thickness", kind: "range", min: 2, max: 16, step: 1, unit: "px" },
        { key: "color", label: "Color", kind: "color" },
        { key: "radius", label: "Radius", kind: "range", min: 0, max: 28, step: 2, unit: "px" }
      ]
    },
    css_keyframe_anim: {
      type: "css_keyframe_anim",
      title: "Motion & Loop Animator",
      category: "css",
      desc: "Attach entrance or continuous CSS animations to matching elements.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { preset: "float", duration: 1.4, infinite: true },
      widgets: [
        {
          key: "preset",
          label: "Motion",
          kind: "select",
          options: [
            { value: "fadeIn", label: "Fade In" },
            { value: "slideUp", label: "Slide Up" },
            { value: "zoomIn", label: "Zoom In" },
            { value: "bounceIn", label: "Bounce In" },
            { value: "float", label: "Float (Loop)" },
            { value: "pulse", label: "Pulse (Loop)" },
            { value: "heartbeat", label: "Heartbeat (Loop)" },
            { value: "wiggle", label: "Wiggle (Loop)" },
            { value: "spinSlow", label: "Slow Spin (Loop)" }
          ]
        },
        { key: "duration", label: "Duration", kind: "range", min: 0.3, max: 4.0, step: 0.1, unit: "s" },
        { key: "infinite", label: "Loop Continuously", kind: "toggle" }
      ]
    },
    css_glass_fx: {
      type: "css_glass_fx",
      title: "Frosted Glass Surface",
      category: "css",
      desc: "Translucent backdrop blur, glass tint, and specular border edge.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { tintColor: "#ffffff", alpha: 0.18, blur: 16, borderAlpha: 0.28, radius: 16 },
      widgets: [
        { key: "tintColor", label: "Glass Tint", kind: "color" },
        { key: "alpha", label: "Tint Opacity", kind: "range", min: 0.05, max: 0.75, step: 0.03, unit: "" },
        { key: "blur", label: "Blur Radius", kind: "range", min: 2, max: 36, step: 2, unit: "px" },
        { key: "borderAlpha", label: "Edge Light", kind: "range", min: 0.05, max: 0.75, step: 0.05, unit: "" },
        { key: "radius", label: "Radius", kind: "range", min: 0, max: 36, step: 2, unit: "px" }
      ]
    },
    css_clip_mask: {
      type: "css_clip_mask",
      title: "Shape Mask & Crop",
      category: "css",
      desc: "Clip images, videos, or cards into geometric silhouettes.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { shape: "hexagon" },
      widgets: [
        {
          key: "shape",
          label: "Mask Shape",
          kind: "select",
          options: [
            { value: "circle", label: "Circle" },
            { value: "hexagon", label: "Hexagon" },
            { value: "diamond", label: "Diamond" },
            { value: "arch", label: "Editorial Arch" },
            { value: "slant", label: "Dynamic Slant" },
            { value: "chevron", label: "Chevron Badge" }
          ]
        }
      ]
    },
    css_text_fx: {
      type: "css_text_fx",
      title: "Text Glow & Outline",
      category: "css",
      desc: "Add neon or soft text glow and editorial stroke outline.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { glowColor: "#38bdf8", glowSize: 16, strokeWidth: 0, strokeColor: "#ffffff" },
      widgets: [
        { key: "glowColor", label: "Glow Color", kind: "color" },
        { key: "glowSize", label: "Glow Spread", kind: "range", min: 0, max: 36, step: 2, unit: "px" },
        { key: "strokeWidth", label: "Text Outline", kind: "range", min: 0, max: 3, step: 0.5, unit: "px" },
        { key: "strokeColor", label: "Outline Color", kind: "color" }
      ]
    },
    css_responsive_hide: {
      type: "css_responsive_hide",
      title: "Device Visibility",
      category: "css",
      desc: "Show or hide elements cleanly on Mobile, Tablet, or Desktop.",
      inputs: [],
      outputs: [{ name: "CSS Style", type: "style" }],
      defaults: { rule: "always" },
      widgets: [
        {
          key: "rule",
          label: "Show Rule",
          kind: "select",
          options: [
            { value: "always", label: "Always Visible" },
            { value: "hideMobile", label: "Hide on Mobile (≤480px)" },
            { value: "hideDesktop", label: "Hide on Desktop (>900px)" },
            { value: "mobileOnly", label: "Mobile Only (≤480px)" }
          ]
        }
      ]
    },

    // JS TRIGGER NODES
    js_on_click: {
      type: "js_on_click",
      title: "On Click",
      category: "trigger",
      desc: "Fires when the target element is clicked (works in Preview & Export).",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: { preventDefault: true },
      widgets: [
        { key: "preventDefault", label: "Prevent Link Jump", kind: "toggle" }
      ]
    },
    js_on_dblclick: {
      type: "js_on_dblclick",
      title: "On Double-Click",
      category: "trigger",
      desc: "Fires when the target element is double-clicked in Preview or Export.",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: {},
      widgets: []
    },
    js_on_hover: {
      type: "js_on_hover",
      title: "On Hover",
      category: "trigger",
      desc: "Fires when pointer enters the target element.",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: {},
      widgets: []
    },
    js_on_load: {
      type: "js_on_load",
      title: "On Page Load",
      category: "trigger",
      desc: "Fires automatically once page opens or enters Preview.",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: { delayMs: 250 },
      widgets: [
        { key: "delayMs", label: "Delay", kind: "range", min: 0, max: 5000, step: 50, unit: "ms" }
      ]
    },
    js_interval: {
      type: "js_interval",
      title: "Repeating Timer",
      category: "trigger",
      desc: "Triggers actions repeatedly every N seconds.",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: { seconds: 3 },
      widgets: [
        { key: "seconds", label: "Every", kind: "range", min: 1, max: 30, step: 1, unit: "s" }
      ]
    },
    js_on_scroll_view: {
      type: "js_on_scroll_view",
      title: "On Scroll Into View",
      category: "trigger",
      desc: "Fires automatically when the element scrolls onto screen.",
      inputs: [],
      outputs: [{ name: "Event Flow", type: "flow" }],
      defaults: { once: true },
      widgets: [
        { key: "once", label: "Fire Only Once", kind: "toggle" }
      ]
    },

    // JS ACTION NODES
    js_media_toggle: {
      type: "js_media_toggle",
      title: "Play / Pause Media",
      category: "action",
      desc: "Controls Audio or Video playback on trigger.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { mode: "toggle", affectId: "" },
      widgets: [
        {
          key: "mode",
          label: "Action",
          kind: "select",
          options: [
            { value: "toggle", label: "Toggle Play / Pause" },
            { value: "play", label: "Play" },
            { value: "pause", label: "Pause" },
            { value: "restart", label: "Restart From 0s" }
          ]
        },
        { key: "affectId", label: "Affect Media", kind: "elementPicker", allowSelf: true, filterTypes: ["audio", "video"] }
      ]
    },
    js_animate_burst: {
      type: "js_animate_burst",
      title: "Animate Burst",
      category: "action",
      desc: "Plays an instant JS motion burst (pulse, shake, bounce, spin).",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { effect: "pulse", duration: 550, affectId: "" },
      widgets: [
        {
          key: "effect",
          label: "Effect",
          kind: "select",
          options: [
            { value: "pulse", label: "Pulse" },
            { value: "shake", label: "Shake" },
            { value: "bounce", label: "Bounce" },
            { value: "spin", label: "Spin 360°" },
            { value: "flash", label: "Flash" }
          ]
        },
        { key: "duration", label: "Duration", kind: "range", min: 250, max: 1600, step: 50, unit: "ms" },
        { key: "affectId", label: "Affect Element", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_toggle_visibility: {
      type: "js_toggle_visibility",
      title: "Show / Hide Element",
      category: "action",
      desc: "Fades an element in or out dynamically.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { mode: "toggle", affectId: "" },
      widgets: [
        {
          key: "mode",
          label: "Mode",
          kind: "select",
          options: [
            { value: "toggle", label: "Toggle Visibility" },
            { value: "hide", label: "Hide" },
            { value: "show", label: "Show" }
          ]
        },
        { key: "affectId", label: "Affect Element", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_toast: {
      type: "js_toast",
      title: "Show Toast Banner",
      category: "action",
      desc: "Pops up a sleek floating notification banner.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { message: "Action triggered!", accent: "#1f1f1f" },
      widgets: [
        { key: "message", label: "Message", kind: "text" },
        { key: "accent", label: "Accent", kind: "color" }
      ]
    },
    js_set_text: {
      type: "js_set_text",
      title: "Swap / Update Text",
      category: "action",
      desc: "Changes text on buttons, headings, or paragraphs dynamically.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { newText: "Activated!", toggleBack: true, affectId: "" },
      widgets: [
        { key: "newText", label: "New Text", kind: "text" },
        { key: "toggleBack", label: "Toggle Original Text", kind: "toggle" },
        { key: "affectId", label: "Affect Element", kind: "elementPicker", allowSelf: true, filterTypes: ["heading", "text", "button", "quote"] }
      ]
    },
    js_toggle_highlight: {
      type: "js_toggle_highlight",
      title: "Toggle Highlight",
      category: "action",
      desc: "Toggles an active glowing ring & scale highlight.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { color: "#737373", scale: 1.05, affectId: "" },
      widgets: [
        { key: "color", label: "Ring Color", kind: "color" },
        { key: "scale", label: "Scale", kind: "range", min: 1.0, max: 1.2, step: 0.02, unit: "×" },
        { key: "affectId", label: "Affect Element", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_open_url: {
      type: "js_open_url",
      title: "Navigate / Scroll",
      category: "action",
      desc: "Opens a URL or scrolls smoothly to the top of the page.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { url: "https://example.com", mode: "scrollTop" },
      widgets: [
        {
          key: "mode",
          label: "Action",
          kind: "select",
          options: [
            { value: "scrollTop", label: "Scroll to Top" },
            { value: "newTab", label: "Open URL (New Tab)" },
            { value: "sameTab", label: "Open URL (Same Tab)" }
          ]
        },
        { key: "url", label: "URL", kind: "text" }
      ]
    },
    js_toggle_submenu: {
      type: "js_toggle_submenu",
      title: "Open / Close Menu",
      category: "action",
      desc: "Toggles a Navbar submenu or Dropdown menu open/closed.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { mode: "toggle", affectId: "" },
      widgets: [
        {
          key: "mode",
          label: "Action",
          kind: "select",
          options: [
            { value: "toggle", label: "Toggle Submenu" },
            { value: "open", label: "Open Submenu" },
            { value: "close", label: "Close All Menus" }
          ]
        },
        { key: "affectId", label: "Target Menu", kind: "elementPicker", allowSelf: true, filterTypes: ["navbar", "dropdown"] }
      ]
    },
    js_switch_interactive: {
      type: "js_switch_interactive",
      title: "Switch Tab / FAQ",
      category: "action",
      desc: "Activates a specific Tab or expands an Accordion item.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { index: 1, affectId: "" },
      widgets: [
        { key: "index", label: "Item # (1-5)", kind: "range", min: 1, max: 5, step: 1, unit: "" },
        { key: "affectId", label: "Target Widget", kind: "elementPicker", allowSelf: true, filterTypes: ["tabs", "accordion"] }
      ]
    },
    js_toggle_theme: {
      type: "js_toggle_theme",
      title: "Flip Card Light / Dark",
      category: "action",
      desc: "Toggles a card or element between dark slate and crisp light surface colors.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { darkBg: "#141414", darkText: "#f5f5f5", affectId: "" },
      widgets: [
        { key: "darkBg", label: "Dark Fill", kind: "color" },
        { key: "darkText", label: "Dark Text", kind: "color" },
        { key: "affectId", label: "Affect Card", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_cycle_filter: {
      type: "js_cycle_filter",
      title: "Cycle Filter FX",
      category: "action",
      desc: "Cycles through Vivid, Noir B&W, Warm Vintage, and Original look on each trigger.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { affectId: "" },
      widgets: [
        { key: "affectId", label: "Affect Element", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_scroll_to_el: {
      type: "js_scroll_to_el",
      title: "Scroll To Element",
      category: "action",
      desc: "Smooth-scrolls the page cleanly to a chosen section or element.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { affectId: "" },
      widgets: [
        { key: "affectId", label: "Scroll Target", kind: "elementPicker", allowSelf: true }
      ]
    },
    js_counter_anim: {
      type: "js_counter_anim",
      title: "Number Count-Up",
      category: "action",
      desc: "Counts numbers smoothly up from 0 to a target metric value.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { targetVal: 482, prefix: "$", suffix: "M", duration: 900, affectId: "" },
      widgets: [
        { key: "targetVal", label: "End Value", kind: "range", min: 10, max: 2000, step: 10, unit: "" },
        { key: "prefix", label: "Prefix", kind: "text" },
        { key: "suffix", label: "Suffix", kind: "text" },
        { key: "duration", label: "Duration", kind: "range", min: 300, max: 2500, step: 100, unit: "ms" },
        { key: "affectId", label: "Affect Text", kind: "elementPicker", allowSelf: true, filterTypes: ["heading", "text"] }
      ]
    },
    js_confetti_burst: {
      type: "js_confetti_burst",
      title: "Sparkle Ripple Burst",
      category: "action",
      desc: "Emits glowing particle sparkles around the triggered element.",
      inputs: [{ name: "Trigger", type: "flow", multi: true }],
      outputs: [
        { name: "JS Behavior", type: "action" },
        { name: "Next Flow", type: "flow" }
      ],
      defaults: { color: "#38bdf8", count: 14, spread: 80 },
      widgets: [
        { key: "color", label: "Sparkle Color", kind: "color" },
        { key: "count", label: "Particles", kind: "range", min: 6, max: 28, step: 2, unit: "" },
        { key: "spread", label: "Radius", kind: "range", min: 30, max: 140, step: 10, unit: "px" }
      ]
    }
  };

  function hexToRgba(hex, alpha) {
    var clean = String(hex || "#ffffff").replace("#", "");
    if (clean.length === 3) {
      clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    }
    var num = parseInt(clean, 16);
    if (isNaN(num)) return "rgba(255,255,255," + alpha + ")";
    var r = (num >> 16) & 255;
    var g = (num >> 8) & 255;
    var b = num & 255;
    return "rgba(" + r + "," + g + "," + b + "," + alpha + ")";
  }

  function resolveTargetSelector(targetNode, options) {
    var opts = options || {};
    var isExport = opts.mode === "export";
    var scope = opts.scopeId ? ("#" + opts.scopeId) : (isExport ? "#pc-page-canvas" : "#webpage-canvas");
    var idAttr = isExport ? "data-pc-id" : "data-id";
    var typeAttr = isExport ? "data-pc-type" : "data-type";

    if (targetNode.type === "target_element") {
      var id = targetNode.params && targetNode.params.elementId;
      if (!id) return null;
      return scope + ' [' + idAttr + '="' + String(id).replace(/"/g, "") + '"]';
    }

    if (targetNode.type === "target_tag") {
      var grp = (targetNode.params && targetNode.params.tagGroup) || "*";
      if (grp === "*") {
        return scope + " [" + idAttr + "]";
      }
      if (grp === "typography") {
        return (
          scope + ' [' + typeAttr + '="heading"], ' +
          scope + ' [' + typeAttr + '="text"], ' +
          scope + ' [' + typeAttr + '="quote"]'
        );
      }
      if (grp === "interactive") {
        return (
          scope + ' [' + typeAttr + '="navbar"], ' +
          scope + ' [' + typeAttr + '="dropdown"], ' +
          scope + ' [' + typeAttr + '="tabs"], ' +
          scope + ' [' + typeAttr + '="accordion"], ' +
          scope + ' [' + typeAttr + '="button"]'
        );
      }
      return scope + ' [' + typeAttr + '="' + String(grp).replace(/"/g, "") + '"]';
    }

    return null;
  }

  function buildCssForStyleNode(styleNode, baseSel, isExport) {
    var p = styleNode.params || {};
    var innerCls = isExport ? ".pc-anim-target" : ".element-inner";
    var rules = [];

    if (styleNode.type === "css_glass_fx") {
      var gBlur = p.blur != null ? p.blur : 16;
      var gTint = hexToRgba(p.tintColor || "#ffffff", p.alpha != null ? p.alpha : 0.18);
      var gEdge = hexToRgba("#ffffff", p.borderAlpha != null ? p.borderAlpha : 0.28);
      var gRad = p.radius != null ? p.radius : 16;
      rules.push(baseSel + " { border-radius: " + gRad + "px !important; box-shadow: 0 18px 42px rgba(0,0,0,0.28) !important; }");
      rules.push(
        baseSel + " " + innerCls + " { " +
        "background: " + gTint + " !important; " +
        "backdrop-filter: blur(" + gBlur + "px) !important; " +
        "-webkit-backdrop-filter: blur(" + gBlur + "px) !important; " +
        "border: 1px solid " + gEdge + " !important; " +
        "border-radius: " + gRad + "px !important; }"
      );
    } else if (styleNode.type === "css_clip_mask") {
      var maskMap = {
        circle: "circle(48% at 50% 50%)",
        hexagon: "polygon(25% 3%, 75% 3%, 98% 50%, 75% 97%, 25% 97%, 2% 50%)",
        diamond: "polygon(50% 2%, 98% 50%, 50% 98%, 2% 50%)",
        arch: "inset(0 round 50% 50% 10px 10px)",
        slant: "polygon(0 8%, 100% 0, 100% 92%, 0 100%)",
        chevron: "polygon(0 0, 86% 0, 100% 50%, 86% 100%, 0 100%, 10% 50%)"
      };
      var clipVal = maskMap[p.shape || "hexagon"] || maskMap.hexagon;
      rules.push(baseSel + " " + innerCls + " { clip-path: " + clipVal + " !important; -webkit-clip-path: " + clipVal + " !important; }");
    } else if (styleNode.type === "css_text_fx") {
      var gs = p.glowSize != null ? p.glowSize : 16;
      var gc = p.glowColor || "#38bdf8";
      var sw = Number(p.strokeWidth) || 0;
      var sc = p.strokeColor || "#ffffff";
      rules.push(
        baseSel + " " + innerCls + " > * { " +
        (gs > 0 ? "text-shadow: 0 0 " + gs + "px " + gc + ", 0 2px 10px rgba(0,0,0,0.35) !important; " : "") +
        (sw > 0 ? "-webkit-text-stroke: " + sw + "px " + sc + " !important; " : "") + "}"
      );
    } else if (styleNode.type === "css_responsive_hide") {
      if (p.rule === "hideMobile") {
        rules.push("@media (max-width: 480px) { " + baseSel + " { display: none !important; } }");
      } else if (p.rule === "hideDesktop") {
        rules.push("@media (min-width: 901px) { " + baseSel + " { display: none !important; } }");
      } else if (p.rule === "mobileOnly") {
        rules.push("@media (min-width: 481px) { " + baseSel + " { display: none !important; } }");
      }
    } else if (styleNode.type === "css_surface" || styleNode.type === "css_glass") {
      var bg = p.bgColor || p.tintColor || "#ffffff";
      var borderCol = p.borderColor || "#dcdcdc";
      var rad = p.radius != null ? p.radius : 12;
      var elevMap = {
        flat: "none",
        soft: "0 4px 12px rgba(0, 0, 0, 0.08)",
        medium: "0 10px 26px rgba(0, 0, 0, 0.14)",
        deep: "0 20px 44px rgba(0, 0, 0, 0.22)"
      };
      var shadowVal = elevMap[p.elevation || "medium"] || elevMap.medium;
      rules.push(baseSel + " { border-radius: " + rad + "px !important; box-shadow: " + shadowVal + " !important; }");
      rules.push(
        baseSel + " " + innerCls + " { " +
        "background: " + bg + " !important; " +
        "border: 1px solid " + borderCol + " !important; " +
        "border-radius: " + rad + "px !important; }"
      );
      rules.push(baseSel + " " + innerCls + " > *:not(.video-empty-badge) { background: transparent !important; }");
      if (p.overrideText && p.textColor) {
        rules.push(baseSel + " " + innerCls + ", " + baseSel + " " + innerCls + " * { color: " + p.textColor + " !important; }");
      }
    } else if (styleNode.type === "css_typography") {
      rules.push(
        baseSel + " " + innerCls + " > * { " +
        "font-weight: " + (p.weight || "600") + " !important; " +
        "letter-spacing: " + (p.letterSpacing || 0) + "px !important; " +
        "line-height: " + (p.lineHeight || 1.45) + " !important; " +
        "text-transform: " + (p.transform || "none") + " !important; }"
      );
    } else if (styleNode.type === "css_glow") {
      var glowRgba = hexToRgba(p.color || "#525252", p.intensity != null ? p.intensity : 0.75);
      var spread = p.spread != null ? p.spread : 26;
      var inset = p.inset ? "inset " : "";
      if (p.inset) {
        rules.push(baseSel + " " + innerCls + " { box-shadow: inset 0 0 " + spread + "px " + glowRgba + " !important; }");
      } else {
        rules.push(baseSel + " { box-shadow: " + inset + "0 0 " + spread + "px " + glowRgba + " !important; }");
      }
    } else if (styleNode.type === "css_gradient") {
      var grad = "linear-gradient(" + (p.angle != null ? p.angle : 135) + "deg, " + (p.color1 || "#262626") + ", " + (p.color2 || "#8c8c8c") + ")";
      if (p.applyTo === "text") {
        rules.push(
          baseSel + " " + innerCls + " > * { " +
          "background-image: " + grad + " !important; " +
          "-webkit-background-clip: text !important; " +
          "background-clip: text !important; " +
          "color: transparent !important; }"
        );
      } else {
        rules.push(baseSel + " " + innerCls + " { background: " + grad + " !important; }");
        rules.push(baseSel + " " + innerCls + " > * { background: transparent !important; }");
      }
    } else if (styleNode.type === "css_border") {
      var bw = p.width != null ? p.width : 2;
      var bs = p.style || "solid";
      var bc = p.color || "#737373";
      var br = p.radius != null ? p.radius : 18;
      rules.push(baseSel + " { border-radius: " + br + "px !important; }");
      rules.push(
        baseSel + " " + innerCls + " { " +
        "border: " + bw + "px " + bs + " " + bc + " !important; " +
        "border-radius: " + br + "px !important; }"
      );
    } else if (styleNode.type === "css_transform") {
      var tf =
        "translateY(" + (p.translateY || 0) + "px) " +
        "scale(" + (p.scale != null ? p.scale : 1) + ") " +
        "skewX(" + (p.skewX || 0) + "deg) " +
        "rotate(" + (p.rotate || 0) + "deg)";
      rules.push(baseSel + " " + innerCls + " { overflow: visible !important; }");
      rules.push(baseSel + " " + innerCls + " > * { transform: " + tf + " !important; transition: transform 0.2s ease !important; }");
    } else if (styleNode.type === "css_filter") {
      var parts = [];
      if (p.hue) parts.push("hue-rotate(" + p.hue + "deg)");
      if (p.invert) parts.push("invert(" + p.invert + "%)");
      if (p.contrast != null && p.contrast !== 100) parts.push("contrast(" + p.contrast + "%)");
      if (p.saturate != null && p.saturate !== 100) parts.push("saturate(" + p.saturate + "%)");
      if (p.shadow) parts.push("drop-shadow(0 8px " + p.shadow + "px rgba(0,0,0,0.45))");
      if (parts.length) {
        rules.push(baseSel + " " + innerCls + " { filter: " + parts.join(" ") + " !important; }");
      }
    } else if (styleNode.type === "css_hover") {
      var dur = p.duration != null ? p.duration : 0.25;
      var hoverTf = "translateY(" + (p.liftY != null ? p.liftY : -6) + "px) scale(" + (p.scale != null ? p.scale : 1.05) + ")";
      var hoverGlow = p.glow ? "box-shadow: 0 14px 32px " + hexToRgba(p.glowColor || "#525252", 0.55) + " !important;" : "";
      rules.push(baseSel + " { transition: transform " + dur + "s ease, box-shadow " + dur + "s ease !important; }");
      rules.push(baseSel + ":hover { transform: " + hoverTf + " !important; " + hoverGlow + " z-index: 20; }");
    } else if (styleNode.type === "css_custom_props") {
      var opVal = (p.opacity != null ? p.opacity : 100) / 100;
      rules.push(
        baseSel + " { " +
        "opacity: " + opVal + " !important; " +
        "mix-blend-mode: " + (p.blendMode || "normal") + " !important; " +
        "cursor: " + (p.cursor || "auto") + " !important; " +
        (p.zBoost ? "z-index: 45 !important; " : "") + "}"
      );
      if (p.padding != null) {
        rules.push(baseSel + " " + innerCls + " > * { padding: " + p.padding + "px !important; }");
      }
    } else if (styleNode.type === "css_accent_bar") {
      var side = p.side || "left";
      var barProp = side === "top" ? "border-top" : side === "bottom" ? "border-bottom" : "border-left";
      var th = p.thickness != null ? p.thickness : 5;
      var col = p.color || "#262626";
      var barRad = p.radius != null ? p.radius : 12;
      rules.push(baseSel + " { border-radius: " + barRad + "px !important; }");
      rules.push(
        baseSel + " " + innerCls + " { " +
        barProp + ": " + th + "px solid " + col + " !important; " +
        "border-radius: " + barRad + "px !important; }"
      );
    } else if (styleNode.type === "css_keyframe_anim") {
      var animPreset = p.preset || "float";
      var animDur = p.duration != null ? p.duration : 1.4;
      var animIter = p.infinite !== false ? "infinite" : "1";
      var animFill = animIter === "infinite" ? "none" : "both";
      rules.push(
        baseSel + " " + innerCls + " { " +
        "animation: pc-" + animPreset + " " + animDur + "s ease-in-out 0s " + animIter + " " + animFill + " !important; }"
      );
    }

    return rules.join("\n");
  }

  function compileNodeGraph(graph, elements, options) {
    var opts = options || {};
    var isExport = opts.mode === "export";
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.links)) {
      return { cssText: "", behaviors: [], stats: { cssRules: 0, jsBehaviors: 0 } };
    }

    var nodeMap = {};
    graph.nodes.forEach(function (n) {
      nodeMap[n.id] = n;
    });

    var cssChunks = [];
    var behaviors = [];
    var cssRuleCount = 0;

    function getInboundLinks(nodeId, inputPortIdx) {
      return graph.links.filter(function (l) {
        return l.toNode === nodeId && (inputPortIdx == null || l.toPort === inputPortIdx);
      });
    }

    function collectTriggerChains(actionNodeId, visited) {
      var seen = visited || {};
      if (seen[actionNodeId]) return [];
      seen[actionNodeId] = true;

      var node = nodeMap[actionNodeId];
      if (!node || node.bypassed) return [];

      var def = NODE_DEFINITIONS[node.type];
      if (!def) return [];

      if (def.category === "trigger") {
        return [{ triggerNode: node, actions: [] }];
      }

      if (def.category === "action") {
        var inbound = getInboundLinks(actionNodeId, 0);
        if (!inbound.length) {
          // Allow standalone action wired directly to target to run on click by default
          return [{ triggerNode: { type: "js_on_click", params: { preventDefault: true } }, actions: [node] }];
        }
        var results = [];
        inbound.forEach(function (lnk) {
          var subChains = collectTriggerChains(lnk.fromNode, Object.assign({}, seen));
          subChains.forEach(function (chain) {
            results.push({
              triggerNode: chain.triggerNode,
              actions: chain.actions.concat([node])
            });
          });
        });
        return results;
      }
      return [];
    }

    graph.nodes.forEach(function (targetNode) {
      if (targetNode.bypassed) return;
      if (targetNode.type !== "target_element" && targetNode.type !== "target_tag") return;

      var selector = resolveTargetSelector(targetNode, opts);
      if (!selector) return;

      // Port 0: CSS Style inputs
      var styleLinks = getInboundLinks(targetNode.id, 0);
      styleLinks.forEach(function (lnk) {
        var src = nodeMap[lnk.fromNode];
        if (!src || src.bypassed) return;
        var def = NODE_DEFINITIONS[src.type];
        if (def && def.category === "css") {
          var css = buildCssForStyleNode(src, selector, isExport);
          if (css) {
            cssChunks.push(css);
            cssRuleCount += 1;
          }
        }
      });

      // Port 1: JS Behavior inputs
      var actionLinks = getInboundLinks(targetNode.id, 1);
      actionLinks.forEach(function (lnk) {
        var chains = collectTriggerChains(lnk.fromNode, {});
        chains.forEach(function (chain) {
          if (!chain.actions.length) return;
          behaviors.push({
            targetSelector: selector,
            triggerType: chain.triggerNode.type,
            triggerParams: chain.triggerNode.params || {},
            actions: chain.actions.map(function (a) {
              return { type: a.type, params: a.params || {} };
            })
          });
        });
      });
    });

    return {
      cssText: cssChunks.join("\n"),
      behaviors: behaviors,
      stats: {
        cssRules: cssRuleCount,
        jsBehaviors: behaviors.length
      }
    };
  }

  function createNodeBehaviorRunner() {
    function runBehaviors(behaviors, options) {
      var opts = options || {};
      var isExport = Boolean(opts.isExport);
      var scope = document.getElementById(opts.scopeId || (isExport ? "pc-page-canvas" : "webpage-canvas"));
      if (!scope || !Array.isArray(behaviors) || !behaviors.length) {
        return function () {};
      }

      var idAttr = isExport ? "data-pc-id" : "data-id";
      var innerCls = isExport ? ".pc-anim-target" : ".element-inner";
      var cleanups = [];

      function showBanner(msg, accent) {
        var toast = document.createElement("div");
        toast.textContent = msg || "Done!";
        toast.style.cssText =
          "position:fixed;bottom:20px;right:20px;z-index:9999;padding:10px 16px;border-radius:10px;" +
          "color:#fff;font-family:system-ui,sans-serif;font-size:13px;font-weight:600;" +
          "box-shadow:0 12px 30px rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.18);" +
          "background:" + (accent || "#1f1f1f") + ";";
        document.body.appendChild(toast);
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 2500);
      }

      function resolveAffectEl(sourceEl, affectId) {
        if (affectId) {
          return scope.querySelector('[' + idAttr + '="' + affectId + '"]') || sourceEl;
        }
        return sourceEl;
      }

      function executeAction(action, sourceEl) {
        var p = action.params || {};
        var targetEl = resolveAffectEl(sourceEl, p.affectId);

        if (action.type === "js_media_toggle") {
          var media = (targetEl && targetEl.querySelector("audio, video")) || scope.querySelector("audio, video");
          if (!media) return;
          if (p.mode === "play") media.play().catch(function () {});
          else if (p.mode === "pause") media.pause();
          else if (p.mode === "restart") {
            media.currentTime = 0;
            media.play().catch(function () {});
          } else {
            if (media.paused) media.play().catch(function () {});
            else media.pause();
          }
        } else if (action.type === "js_animate_burst") {
          var animEl = (targetEl && targetEl.querySelector(innerCls)) || targetEl;
          if (!animEl || typeof animEl.animate !== "function") return;
          var dur = p.duration || 550;
          var frames = [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }];
          if (p.effect === "shake") {
            frames = [
              { transform: "translateX(0)" },
              { transform: "translateX(-8px)" },
              { transform: "translateX(8px)" },
              { transform: "translateX(-5px)" },
              { transform: "translateX(0)" }
            ];
          } else if (p.effect === "bounce") {
            frames = [
              { transform: "translateY(0)" },
              { transform: "translateY(-16px)" },
              { transform: "translateY(0)" },
              { transform: "translateY(-7px)" },
              { transform: "translateY(0)" }
            ];
          } else if (p.effect === "spin") {
            frames = [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }];
          } else if (p.effect === "flash") {
            frames = [{ opacity: 1 }, { opacity: 0.2 }, { opacity: 1 }];
          }
          animEl.animate(frames, { duration: dur, easing: "ease-out" });
        } else if (action.type === "js_toggle_visibility") {
          if (!targetEl) return;
          var isHiddenNow = targetEl.dataset.pcHidden === "1";
          var nextHidden = p.mode === "hide" ? true : p.mode === "show" ? false : !isHiddenNow;
          targetEl.dataset.pcHidden = nextHidden ? "1" : "0";
          targetEl.style.transition = "opacity 0.25s ease";
          targetEl.style.opacity = nextHidden ? "0" : "1";
          targetEl.style.pointerEvents = nextHidden ? "none" : "";
        } else if (action.type === "js_toast") {
          showBanner(p.message, p.accent);
        } else if (action.type === "js_set_text") {
          if (!targetEl) return;
          var textNode =
            targetEl.querySelector(".el-text-content, .el-quote-body, .el-button-node, [data-font-target]") ||
            targetEl.querySelector(innerCls);
          if (!textNode) return;
          if (!textNode.dataset.origText) {
            textNode.dataset.origText = textNode.textContent;
          }
          if (p.toggleBack && textNode.textContent === (p.newText || "")) {
            textNode.textContent = textNode.dataset.origText;
          } else {
            textNode.textContent = p.newText || "";
          }
        } else if (action.type === "js_toggle_highlight") {
          if (!targetEl) return;
          var active = targetEl.dataset.pcHighlighted === "1";
          targetEl.dataset.pcHighlighted = active ? "0" : "1";
          targetEl.style.transition = "box-shadow 0.2s ease, transform 0.2s ease";
          if (!active) {
            targetEl.style.boxShadow = "0 0 0 3px " + (p.color || "#737373") + ", 0 10px 28px rgba(0,0,0,0.3)";
            targetEl.style.transform = "scale(" + (p.scale || 1.05) + ")";
          } else {
            targetEl.style.boxShadow = "";
            targetEl.style.transform = "";
          }
        } else if (action.type === "js_open_url") {
          if (p.mode === "scrollTop") {
            window.scrollTo({ top: 0, behavior: "smooth" });
          } else if (p.url) {
            if (p.mode === "sameTab") window.location.href = p.url;
            else window.open(p.url, "_blank", "noopener,noreferrer");
          }
        } else if (action.type === "js_toggle_submenu") {
          var menuHost = targetEl || scope.querySelector(".pc-nav-item, .pc-dropdown-wrap");
          if (!menuHost) return;
          var menuItem = menuHost.classList.contains("pc-nav-item") || menuHost.classList.contains("pc-dropdown-wrap")
            ? menuHost
            : (menuHost.querySelector(".pc-nav-item .pc-submenu-panel")
              ? menuHost.querySelector(".pc-nav-item .pc-submenu-panel").closest(".pc-nav-item")
              : menuHost.querySelector(".pc-dropdown-wrap"));
          if (!menuItem) return;
          if (p.mode === "close") {
            scope.querySelectorAll(".pc-nav-item.open, .pc-dropdown-wrap.open").forEach(function (n) {
              n.classList.remove("open");
            });
            scope.querySelectorAll(".pc-menu-elevated").forEach(function (n) { n.classList.remove("pc-menu-elevated"); });
          } else {
            var nextOpen = p.mode === "open" ? true : !menuItem.classList.contains("open");
            menuItem.classList.toggle("open", nextOpen);
            var outerHost = menuItem.closest("[data-id], [data-pc-id]");
            if (outerHost) outerHost.classList.toggle("pc-menu-elevated", nextOpen);
          }
        } else if (action.type === "js_switch_interactive") {
          if (!targetEl) return;
          var idxZero = Math.max(0, (Number(p.index) || 1) - 1);
          var tabBtns = targetEl.querySelectorAll(".pc-tab-btn");
          if (tabBtns.length) {
            var btnToClick = tabBtns[Math.min(idxZero, tabBtns.length - 1)];
            if (btnToClick) btnToClick.click();
          }
          var accItems = targetEl.querySelectorAll(".pc-acc-item");
          if (accItems.length) {
            accItems.forEach(function (item, i) {
              item.classList.toggle("open", i === Math.min(idxZero, accItems.length - 1));
            });
          }
        } else if (action.type === "js_toggle_theme") {
          if (!targetEl) return;
          var innerBox = targetEl.querySelector(innerCls) || targetEl;
          var isDarkNow = targetEl.dataset.pcDarkTheme === "1";
          targetEl.dataset.pcDarkTheme = isDarkNow ? "0" : "1";
          if (!isDarkNow) {
            targetEl.dataset.pcOrigBg = innerBox.style.background || "";
            targetEl.dataset.pcOrigColor = innerBox.style.color || "";
            innerBox.style.transition = "background 0.22s ease, color 0.22s ease";
            innerBox.style.background = p.darkBg || "#141414";
            innerBox.style.color = p.darkText || "#f5f5f5";
            innerBox.querySelectorAll("*").forEach(function (ch) {
              if (!ch.dataset.pcOrigChildColor) ch.dataset.pcOrigChildColor = ch.style.color || "";
              if (!ch.dataset.pcOrigChildBg) ch.dataset.pcOrigChildBg = ch.style.background || "";
              ch.style.color = p.darkText || "#f5f5f5";
              if (ch.style.background && ch.style.background !== "transparent") {
                ch.style.background = "transparent";
              }
            });
          } else {
            innerBox.style.background = targetEl.dataset.pcOrigBg || "";
            innerBox.style.color = targetEl.dataset.pcOrigColor || "";
            innerBox.querySelectorAll("*").forEach(function (ch) {
              ch.style.color = ch.dataset.pcOrigChildColor || "";
              ch.style.background = ch.dataset.pcOrigChildBg || "";
            });
          }
        } else if (action.type === "js_cycle_filter") {
          if (!targetEl) return;
          var filterBox = targetEl.querySelector(innerCls) || targetEl;
          var cycle = ["none", "contrast(1.18) saturate(1.45)", "grayscale(100%) contrast(1.25)", "sepia(65%) brightness(1.04)", "hue-rotate(140deg) saturate(1.2)"];
          var curStep = (Number(targetEl.dataset.pcFilterStep) || 0) + 1;
          if (curStep >= cycle.length) curStep = 0;
          targetEl.dataset.pcFilterStep = String(curStep);
          filterBox.style.transition = "filter 0.25s ease";
          filterBox.style.filter = cycle[curStep];
        } else if (action.type === "js_scroll_to_el") {
          if (targetEl && typeof targetEl.scrollIntoView === "function") {
            targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        } else if (action.type === "js_counter_anim") {
          if (!targetEl) return;
          var countEl =
            targetEl.querySelector(".el-text-content, .el-quote-body, .el-button-node, [data-font-target]") ||
            targetEl.querySelector(innerCls) ||
            targetEl;
          var endNum = Number(p.targetVal) || 100;
          var durMs = Math.max(200, Number(p.duration) || 900);
          var pref = p.prefix != null ? String(p.prefix) : "";
          var suff = p.suffix != null ? String(p.suffix) : "";
          var t0 = Date.now();
          var stepIv = setInterval(function () {
            var frac = Math.min(1, (Date.now() - t0) / durMs);
            var eased = 1 - Math.pow(1 - frac, 3);
            countEl.textContent = pref + Math.round(endNum * eased) + suff;
            if (frac >= 1) clearInterval(stepIv);
          }, 24);
        } else if (action.type === "js_confetti_burst") {
          if (!targetEl || typeof targetEl.getBoundingClientRect !== "function") return;
          var rect = targetEl.getBoundingClientRect();
          var cx = rect.left + rect.width / 2;
          var cy = rect.top + rect.height / 2;
          var count = Math.min(32, Math.max(4, Number(p.count) || 14));
          var rad = Math.max(24, Number(p.spread) || 80);
          var spCol = p.color || "#38bdf8";
          for (var si = 0; si < count; si++) {
            var dot = document.createElement("span");
            var ang = (Math.PI * 2 * si) / count;
            var dist = rad * (0.65 + (si % 3) * 0.2);
            var dx = Math.round(Math.cos(ang) * dist);
            var dy = Math.round(Math.sin(ang) * dist);
            dot.style.cssText =
              "position:fixed;left:" + cx + "px;top:" + cy + "px;width:7px;height:7px;border-radius:50%;pointer-events:none;z-index:9999;" +
              "background:" + spCol + ";box-shadow:0 0 8px " + spCol + ";";
            document.body.appendChild(dot);
            if (typeof dot.animate === "function") {
              dot.animate(
                [
                  { transform: "translate(-50%,-50%) scale(1)", opacity: 1 },
                  { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(0.2)", opacity: 0 }
                ],
                { duration: 620, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
              );
            }
            (function (nodeRef) {
              setTimeout(function () {
                if (nodeRef.parentNode) nodeRef.parentNode.removeChild(nodeRef);
              }, 640);
            })(dot);
          }
        }
      }

      function runActionList(actions, sourceEl) {
        actions.forEach(function (act) {
          executeAction(act, sourceEl);
        });
      }

      behaviors.forEach(function (b) {
        var targets = [];
        try {
          targets = Array.prototype.slice.call(document.querySelectorAll(b.targetSelector));
        } catch (err) {
          targets = [];
        }
        if (!targets.length) return;

        if (b.triggerType === "js_on_click") {
          targets.forEach(function (el) {
            var handler = function (e) {
              if (b.triggerParams && b.triggerParams.preventDefault) {
                e.preventDefault();
              }
              runActionList(b.actions, el);
            };
            el.addEventListener("click", handler);
            el.style.cursor = "pointer";
            cleanups.push(function () {
              el.removeEventListener("click", handler);
              el.style.cursor = "";
            });
          });
        } else if (b.triggerType === "js_on_dblclick") {
          targets.forEach(function (el) {
            var handler = function (e) {
              e.preventDefault();
              runActionList(b.actions, el);
            };
            el.addEventListener("dblclick", handler);
            cleanups.push(function () {
              el.removeEventListener("dblclick", handler);
            });
          });
        } else if (b.triggerType === "js_on_hover") {
          targets.forEach(function (el) {
            var handler = function () {
              runActionList(b.actions, el);
            };
            el.addEventListener("mouseenter", handler);
            cleanups.push(function () {
              el.removeEventListener("mouseenter", handler);
            });
          });
        } else if (b.triggerType === "js_on_load") {
          var delay = (b.triggerParams && b.triggerParams.delayMs) || 0;
          var timer = setTimeout(function () {
            targets.forEach(function (el) {
              runActionList(b.actions, el);
            });
          }, delay);
          cleanups.push(function () {
            clearTimeout(timer);
          });
        } else if (b.triggerType === "js_interval") {
          var sec = Math.max(1, (b.triggerParams && b.triggerParams.seconds) || 3);
          var iv = setInterval(function () {
            targets.forEach(function (el) {
              runActionList(b.actions, el);
            });
          }, sec * 1000);
          cleanups.push(function () {
            clearInterval(iv);
          });
        } else if (b.triggerType === "js_on_scroll_view") {
          var onceOnly = !b.triggerParams || b.triggerParams.once !== false;
          if (typeof IntersectionObserver === "function") {
            var io = new IntersectionObserver(function (entries) {
              entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                runActionList(b.actions, entry.target);
                if (onceOnly) io.unobserve(entry.target);
              });
            }, { threshold: 0.2 });
            targets.forEach(function (el) { io.observe(el); });
            cleanups.push(function () { io.disconnect(); });
          } else {
            var scrollT = setTimeout(function () {
              targets.forEach(function (el) { runActionList(b.actions, el); });
            }, 120);
            cleanups.push(function () { clearTimeout(scrollT); });
          }
        }
      });

      return function cleanup() {
        cleanups.forEach(function (fn) {
          try { fn(); } catch (e) {}
        });
      };
    }

    return runBehaviors;
  }

  var runBehaviors = createNodeBehaviorRunner();

  function getBehaviorRuntimeScript() {
    return "(" + createNodeBehaviorRunner.toString() + ")()";
  }

  global.PageCraftNodeCompiler = {
    SOCKET_COLORS: SOCKET_COLORS,
    CATEGORY_META: CATEGORY_META,
    TAG_TARGET_OPTIONS: TAG_TARGET_OPTIONS,
    NODE_DEFINITIONS: NODE_DEFINITIONS,
    compileNodeGraph: compileNodeGraph,
    runBehaviors: runBehaviors,
    getBehaviorRuntimeScript: getBehaviorRuntimeScript
  };
})(window);
