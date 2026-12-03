(function (global) {
  "use strict";

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function svgToDataUrl(svgString) {
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgString.trim());
  }

  var PRESET_IMAGES = [
    {
      name: "Aurora Peaks",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#312e81"/><stop offset="55%" stop-color="#6366f1"/><stop offset="100%" stop-color="#ec4899"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g1)"/>' +
          '<circle cx="620" cy="125" r="56" fill="#fde68a" opacity="0.88"/>' +
          '<path d="M0 390 L180 230 L330 340 L510 190 L800 410 L800 520 L0 520 Z" fill="#1e1b4b" opacity="0.65"/>' +
          '<path d="M0 440 L240 300 L420 400 L640 270 L800 390 L800 520 L0 520 Z" fill="#0f172a" opacity="0.88"/>' +
          '</svg>'
      )
    },
    {
      name: "Ocean Waves",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#0f172a"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g2)"/>' +
          '<circle cx="200" cy="130" r="64" fill="#e0f2fe" opacity="0.25"/>' +
          '<path d="M0 320 Q 160 250 340 320 T 800 310 L800 520 L0 520 Z" fill="#0284c7" opacity="0.65"/>' +
          '<path d="M0 380 Q 220 315 440 380 T 800 375 L800 520 L0 520 Z" fill="#0369a1" opacity="0.85"/>' +
          '<path d="M0 435 Q 200 390 420 440 T 800 430 L800 520 L0 520 Z" fill="#0c4a6e"/>' +
          '</svg>'
      )
    },
    {
      name: "Emerald Prism",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g3" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#064e3b"/><stop offset="50%" stop-color="#10b981"/><stop offset="100%" stop-color="#34d399"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g3)"/>' +
          '<polygon points="400,60 640,430 160,430" fill="#ecfdf5" opacity="0.2"/>' +
          '<polygon points="400,130 560,400 240,400" fill="#ffffff" opacity="0.24"/>' +
          '<circle cx="400" cy="290" r="78" fill="#065f46" opacity="0.35"/>' +
          '</svg>'
      )
    },
    {
      name: "Warm Sunset",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g4" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="#7c2d12"/><stop offset="55%" stop-color="#f97316"/><stop offset="100%" stop-color="#fde047"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g4)"/>' +
          '<circle cx="400" cy="260" r="105" fill="#fffbeb" opacity="0.9"/>' +
          '<rect y="330" width="800" height="190" fill="#431407" opacity="0.72"/>' +
          '<path d="M0 370 Q 220 340 430 370 T 800 365 L800 520 L0 520 Z" fill="#270c04" opacity="0.82"/>' +
          '</svg>'
      )
    },
    {
      name: "Cyber Synth",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g5" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#090d16"/><stop offset="50%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#0f766e"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g5)"/>' +
          '<circle cx="400" cy="210" r="95" fill="#22d3ee" opacity="0.22"/>' +
          '<circle cx="400" cy="210" r="62" fill="#f43f5e" opacity="0.62"/>' +
          '<path d="M0 360 L800 360 M0 400 L800 400 M0 450 L800 450 M400 310 L0 520 M400 310 L260 520 M400 310 L540 520 M400 310 L800 520" stroke="#38bdf8" stroke-width="2" opacity="0.45" fill="none"/>' +
          '</svg>'
      )
    },
    {
      name: "Monochrome Peaks",
      src: svgToDataUrl(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520">' +
          '<defs><linearGradient id="g6" x1="0" y1="0" x2="1" y2="1">' +
          '<stop offset="0%" stop-color="#141414"/><stop offset="55%" stop-color="#383838"/><stop offset="100%" stop-color="#737373"/>' +
          '</linearGradient></defs>' +
          '<rect width="800" height="520" fill="url(#g6)"/>' +
          '<circle cx="620" cy="125" r="56" fill="#e5e5e5" opacity="0.88"/>' +
          '<path d="M0 390 L180 230 L330 340 L510 190 L800 410 L800 520 L0 520 Z" fill="#1f1f1f" opacity="0.72"/>' +
          '<path d="M0 440 L240 300 L420 400 L640 270 L800 390 L800 520 L0 520 Z" fill="#0a0a0a" opacity="0.92"/>' +
          '</svg>'
      )
    }
  ];

  function createVideoPosterSvg() {
    return svgToDataUrl(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
        '<defs><linearGradient id="vp" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0%" stop-color="#0f172a"/><stop offset="50%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/>' +
        '</linearGradient></defs>' +
        '<rect width="640" height="360" fill="url(#vp)"/>' +
        '<circle cx="320" cy="160" r="46" fill="rgba(99,102,241,0.28)" stroke="#818cf8" stroke-width="2"/>' +
        '<polygon points="306,138 306,182 346,160" fill="#e0e7ff"/>' +
        '<text x="320" y="242" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="16" font-weight="600">Video Frame — Right-click to Load Video</text>' +
        '</svg>'
    );
  }

  var cachedAudioUrl = null;
  function createDemoAudioDataUrl() {
    if (cachedAudioUrl) return cachedAudioUrl;

    var sampleRate = 22050;
    var durationSec = 3.2;
    var numSamples = Math.floor(sampleRate * durationSec);
    var dataSize = numSamples * 2;
    var buffer = new ArrayBuffer(44 + dataSize);
    var view = new DataView(buffer);

    function writeString(offset, str) {
      for (var i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    var chords = [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0],  // Am7
      [174.61, 220.0, 261.63, 349.23], // Fmaj7
      [196.0, 246.94, 293.66, 392.0]   // G6
    ];
    var chordDur = durationSec / chords.length;

    for (var i = 0; i < numSamples; i++) {
      var t = i / sampleRate;
      var chordIdx = Math.min(chords.length - 1, Math.floor(t / chordDur));
      var localT = t - chordIdx * chordDur;
      var env = Math.min(1, localT / 0.06) * Math.min(1, (chordDur - localT) / 0.14);
      var masterFade = Math.min(1, t / 0.08) * Math.min(1, (durationSec - t) / 0.2);

      var freqs = chords[chordIdx];
      var sample = 0;
      for (var n = 0; n < freqs.length; n++) {
        sample += Math.sin(2 * Math.PI * freqs[n] * t) * 0.16;
      }
      var val = Math.max(-1, Math.min(1, sample * env * masterFade));
      view.setInt16(44 + i * 2, Math.floor(val * 32767), true);
    }

    var bytes = new Uint8Array(buffer);
    var binary = "";
    var chunk = 0x8000;
    for (var offset = 0; offset < bytes.length; offset += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(offset, offset + chunk));
    }
    cachedAudioUrl = "data:audio/wav;base64," + btoa(binary);
    return cachedAudioUrl;
  }

  var cachedVideoUrl = null;
  var pendingVideoPromise = null;

  function generateDemoVideoDataUrl() {
    if (cachedVideoUrl) return Promise.resolve(cachedVideoUrl);
    if (pendingVideoPromise) return pendingVideoPromise;

    if (typeof MediaRecorder === "undefined") {
      return Promise.resolve(null);
    }

    pendingVideoPromise = new Promise(function (resolve) {
      try {
        var canvas = document.createElement("canvas");
        canvas.width = 480;
        canvas.height = 270;
        if (typeof canvas.captureStream !== "function") {
          resolve(null);
          return;
        }

        var ctx = canvas.getContext("2d");
        var stream = canvas.captureStream(24);
        var mimeType = "video/webm";
        if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported("video/webm;codecs=vp8")) {
          mimeType = "video/webm;codecs=vp8";
        } else if (MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported("video/webm")) {
          resolve(null);
          return;
        }

        var recorder = new MediaRecorder(stream, { mimeType: mimeType });
        var chunks = [];
        recorder.ondataavailable = function (e) {
          if (e.data && e.data.size > 0) chunks.push(e.data);
        };
        recorder.onstop = function () {
          var blob = new Blob(chunks, { type: "video/webm" });
          var reader = new FileReader();
          reader.onloadend = function () {
            cachedVideoUrl = reader.result || null;
            resolve(cachedVideoUrl);
          };
          reader.onerror = function () {
            resolve(null);
          };
          reader.readAsDataURL(blob);
        };

        var start = performance.now();
        var durationMs = 1500;
        recorder.start();

        function drawFrame(now) {
          var elapsed = now - start;
          var p = Math.min(1, elapsed / durationMs);
          var angle = p * Math.PI * 2;

          var grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
          grad.addColorStop(0, "#1e1b4b");
          grad.addColorStop(0.5, "#312e81");
          grad.addColorStop(1, "#4c1d95");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          for (var i = 0; i < 5; i++) {
            var bx = 240 + Math.cos(angle + i * 1.25) * 115;
            var by = 135 + Math.sin(angle * 2 + i * 1.1) * 55;
            ctx.beginPath();
            ctx.arc(bx, by, 26 + i * 4, 0, Math.PI * 2);
            ctx.fillStyle = "hsla(" + ((i * 55 + p * 180) % 360) + ", 82%, 65%, 0.42)";
            ctx.fill();
          }

          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.font = "600 20px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("Sample Motion Clip", 240, 132);
          ctx.fillStyle = "rgba(212,212,212,0.85)";
          ctx.font = "13px sans-serif";
          ctx.fillText("Right-click to upload MP4 / WebM or paste URL", 240, 158);

          if (elapsed < durationMs) {
            requestAnimationFrame(drawFrame);
          } else {
            recorder.stop();
          }
        }
        requestAnimationFrame(drawFrame);
      } catch (err) {
        resolve(null);
      }
    });

    return pendingVideoPromise;
  }

  function readFileAsDataUrl(file) {
    return new Promise(function (resolve, reject) {
      if (!file) {
        reject(new Error("No file provided"));
        return;
      }
      // For huge local videos (> 18MB), an object URL avoids memory spikes in FileReader
      if (file.size > 18 * 1024 * 1024) {
        resolve({ url: URL.createObjectURL(file), isObjectUrl: true, name: file.name });
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        resolve({ url: String(reader.result || ""), isObjectUrl: false, name: file.name });
      };
      reader.onerror = function () {
        reject(new Error("Failed to read file"));
      };
      reader.readAsDataURL(file);
    });
  }

  function normalizeEmbedUrl(rawUrl) {
    var trimmed = String(rawUrl || "").trim();
    if (!trimmed) return "";

    var ytMatch =
      trimmed.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{6,})/) ||
      trimmed.match(/youtube\.com\/embed\/([A-Za-z0-9_-]{6,})/);
    if (ytMatch && ytMatch[1]) {
      return "https://www.youtube.com/embed/" + ytMatch[1];
    }

    var vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
    if (vimeoMatch && vimeoMatch[1]) {
      return "https://player.vimeo.com/video/" + vimeoMatch[1];
    }

    return trimmed;
  }

  function formatCssFilter(filters) {
    if (!filters) return "none";
    var parts = [];
    if (filters.brightness != null && filters.brightness !== 100) {
      parts.push("brightness(" + filters.brightness + "%)");
    }
    if (filters.contrast != null && filters.contrast !== 100) {
      parts.push("contrast(" + filters.contrast + "%)");
    }
    if (filters.saturate != null && filters.saturate !== 100) {
      parts.push("saturate(" + filters.saturate + "%)");
    }
    if (filters.hueRotate != null && filters.hueRotate !== 0) {
      parts.push("hue-rotate(" + filters.hueRotate + "deg)");
    }
    if (filters.blur != null && filters.blur > 0) {
      parts.push("blur(" + filters.blur + "px)");
    }
    if (filters.grayscale != null && filters.grayscale > 0) {
      parts.push("grayscale(" + filters.grayscale + "%)");
    }
    if (filters.sepia != null && filters.sepia > 0) {
      parts.push("sepia(" + filters.sepia + "%)");
    }
    return parts.length ? parts.join(" ") : "none";
  }

  var SHADOW_PRESETS = [
    { value: "none", label: "None", css: "none" },
    { value: "soft", label: "Soft", css: "0 4px 14px rgba(0, 0, 0, 0.12)" },
    { value: "medium", label: "Medium", css: "0 14px 34px rgba(0, 0, 0, 0.22)" },
    { value: "deep", label: "Deep", css: "0 24px 54px rgba(0, 0, 0, 0.34)" },
    { value: "glow", label: "Ring Glow", css: "0 0 0 3px rgba(120, 120, 120, 0.35), 0 14px 32px rgba(0, 0, 0, 0.28)" }
  ];

  function formatBoxShadow(el) {
    if (!el || !el.shadow || el.shadow === "none") return "none";
    if (el.shadow === true) return SHADOW_PRESETS[2].css;
    for (var i = 0; i < SHADOW_PRESETS.length; i++) {
      if (SHADOW_PRESETS[i].value === el.shadow) return SHADOW_PRESETS[i].css;
    }
    return SHADOW_PRESETS[2].css;
  }

  var IMAGE_FILTER_PRESETS = [
    { label: "Original", filters: { brightness: 100, contrast: 100, saturate: 100, hueRotate: 0, blur: 0, grayscale: 0, sepia: 0 } },
    { label: "Vivid", filters: { brightness: 106, contrast: 116, saturate: 145, hueRotate: 0, blur: 0, grayscale: 0, sepia: 0 } },
    { label: "Noir", filters: { brightness: 102, contrast: 132, saturate: 0, hueRotate: 0, blur: 0, grayscale: 100, sepia: 0 } },
    { label: "Vintage", filters: { brightness: 104, contrast: 96, saturate: 88, hueRotate: 0, blur: 0, grayscale: 0, sepia: 55 } },
    { label: "Cool Film", filters: { brightness: 98, contrast: 112, saturate: 110, hueRotate: 195, blur: 0, grayscale: 0, sepia: 0 } },
    { label: "Matte", filters: { brightness: 108, contrast: 84, saturate: 85, hueRotate: 0, blur: 0, grayscale: 0, sepia: 10 } }
  ];

  var CURATED_FONTS = [
    { label: "Modern Sans (System)", value: "system-ui, -apple-system, sans-serif" },
    { label: "Clean UI (Segoe / Inter)", value: '"Segoe UI", Inter, Roboto, sans-serif' },
    { label: "Editorial Serif (Georgia)", value: "Georgia, serif" },
    { label: "Display Serif (Palatino)", value: '"Palatino Linotype", "Book Antiqua", serif' },
    { label: "Humanist (Verdana)", value: "Verdana, Geneva, sans-serif" },
    { label: "Rounded Sans (Trebuchet)", value: '"Trebuchet MS", sans-serif' },
    { label: "Bold Impact (Display)", value: 'Impact, "Arial Black", sans-serif' },
    { label: "Technical Mono (Cascadia)", value: '"Cascadia Code", Consolas, monospace' },
    { label: "Classic Times", value: '"Times New Roman", serif' },
    { label: "Editorial Brush (Cursive)", value: '"Comic Sans MS", cursive, sans-serif' }
  ];

  global.PageCraftMedia = {
    escapeHtml: escapeHtml,
    escapeAttr: escapeAttr,
    PRESET_IMAGES: PRESET_IMAGES,
    CURATED_FONTS: CURATED_FONTS,
    SHADOW_PRESETS: SHADOW_PRESETS,
    IMAGE_FILTER_PRESETS: IMAGE_FILTER_PRESETS,
    createVideoPosterSvg: createVideoPosterSvg,
    createDemoAudioDataUrl: createDemoAudioDataUrl,
    generateDemoVideoDataUrl: generateDemoVideoDataUrl,
    readFileAsDataUrl: readFileAsDataUrl,
    normalizeEmbedUrl: normalizeEmbedUrl,
    formatCssFilter: formatCssFilter,
    formatBoxShadow: formatBoxShadow
  };
})(window);
