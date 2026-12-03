# PageCraft — Visual Multimedia Webpage Builder

A zero-dependency, cross-device visual webpage builder that runs anywhere: directly in your browser, via Node.js, Python, Docker, Streamlit, or GitHub Pages.

## Features

- **Component Sidebar**: Add **Image**, **Video**, **Audio**, **Embed (YouTube/Vimeo/HTML)**, **Interactive UI** (**Navbar with Submenus**, **Dropdown Menu**, **Tabs Panel**, **Accordion FAQ**, **Button**), **Heading**, **Text Block**, **Quote Card**, **Box/Card**, **Circle**, and **Divider** via click or drag-and-drop.
- **Freeform Canvas**: Freely move, rotate, and resize any element with 8-point handles, smart alignment snap guides, layer stack management, and undo/redo (`Ctrl+Z` / `Ctrl+Y`).
- **Right-Click Multimedia Menu** *(long-press or tap `Edit Selected` on touchscreens)*:
  - **Images**: replace URL/file/built-in artwork, `Cover`/`Contain`/`Stretch` fit, flip H/V, brightness, contrast, saturation, blur, grayscale, sepia.
  - **Video & Audio**: upload local files or URLs, built-in offline demo audio synth & WebM clip generator, playback speed (`0.5×`–`2×`), volume, loop, mute, autoplay, controls, and styled player cards.
  - **Interactive UI**: edit Navbar links & nested dropdown submenus, Dropdown menu options, Tabs panels, and Accordion FAQ questions/answers.
  - **CSS Animations & Hover Effects**: 13 keyframe animations (`Fade In`, `Slide Up/Down/Left/Right`, `Zoom In`, `Bounce In`, `Flip In`, `Pulse`, `Gentle Float`, `Wiggle`, `Slow Spin`), duration/delay/easing controls, loop toggle, and hover micro-interactions.
- **Node FX & Logic Tab (ComfyUI-Style No-Code Graph + Live Preview)**: Switch to the **Node FX** tab (or right-click any element → `Customize in Node FX Graph...`) to wire CSS styling (`Surface & Elevation`, `Typography & Spacing`, `Accent Shadow & Ring`, `Gradient Surface`, `Border & Frame`, `Transform & Skew`, `Color Filter FX`, `Hover State FX`) and JS triggers/actions (`On Click`, `On Hover`, `On Page Load`, `Repeating Timer` → `Play / Pause Media`, `Animate Burst`, `Show / Hide`, `Toast Banner`, `Swap Text`, `Toggle Highlight`, `Open / Close Menu`, `Switch Tab / FAQ`, `Navigate / Scroll`) onto any specific **Element** or **Tag / Group**, with a side-by-side **Live Interactive Preview** pane (PC & Mobile viewports).
- **9 Starter Templates**: Blank, Multimedia Creator Page, Podcast & Video Hub, Product Launch Landing, Creative Designer Portfolio, Music EP Release, Interactive Event Invitation, Clean SaaS + Interactive Menus, and Creator Link-in-Bio Card.
- **Responsive Auto-Alignment**: Switching between **Desktop (`1120px`)**, **Tablet (`768px`)**, and **Mobile (`390px`)**—or resizing the browser window in **Preview** or exported HTML—automatically reflows columns, preserves card containment, and scales media cleanly.
- **Export Standalone HTML / JSON**: Download a self-contained `.html` webpage or `.json` project file.

---

## Quick Start (After `git clone`)

```bash
git clone https://github.com/Lxxtz/MultimediaProj.git
cd MultimediaProj
```

Pick whichever runtime is available on your device:

### 1. Zero-Install (Any Browser)
Double-click `index.html` (or open it directly in Chrome, Edge, Firefox, or Safari). All offline media generators, templates, animations, and HTML exports work without a server.

### 2. One-Command Cross-Platform Launcher
Auto-detects Node.js, Python 3, or opens the browser directly:
- **Windows**: Double-click `start.bat` or run `.\start.bat`
- **macOS / Linux**: Run `sh start.sh`

Then open `http://localhost:3000`.

### 3. Docker / Docker Compose
```bash
docker compose up --build
```
Or with plain Docker:
```bash
docker build -t pagecraft .
docker run --rm -p 3000:3000 pagecraft
```
Then open `http://localhost:3000` (health check available at `/health`).

### 4. Streamlit (Local or Streamlit Community Cloud)
```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```
To deploy free on **Streamlit Community Cloud**, point the app entrypoint to `streamlit_app.py`.

### 5. Node.js
```bash
npm start
```
Listens on `0.0.0.0:${PORT:-3000}` so you can also open it from a phone or tablet on the same Wi-Fi using your computer's local IP (`http://<your-lan-ip>:3000`).

### 6. Python Built-In Server
```bash
python3 -m http.server 3000 --bind 0.0.0.0
```

### 7. GitHub Pages
A workflow is included at `.github/workflows/deploy-pages.yml`. In your repository **Settings → Pages**, set **Source** to **GitHub Actions** to publish automatically on push.

---

## Project Structure

```text
├── index.html                        # Main studio shell
├── styles/editor.css                 # Studio & responsive touch styles
├── js/
│   ├── media-utils.js                # Offline SVG, WAV synth, WebM clip & URL helpers
│   ├── layout-anim.js                # CSS animations & responsive auto-align engine
│   ├── node-compiler.js              # Node FX definitions, CSS compiler & JS behavior runner
│   ├── templates.js                  # Component catalog & 8 starter templates
│   ├── exporter.js                   # Standalone responsive HTML5/JSON exporter
│   ├── context-menu.js               # Right-click multimedia & animation menu
│   ├── node-editor.js                # ComfyUI-style pan/zoom Bezier node graph editor
│   └── app.js                        # Canvas engine, drag/resize/rotate, touch & modals
├── server.js                         # Zero-dependency Node HTTP server (0.0.0.0:3000)
├── streamlit_app.py                  # Single-file Streamlit wrapper
├── requirements.txt                  # Python dependencies for Streamlit
├── Dockerfile & docker-compose.yml   # Containerized deployment
├── start.bat & start.sh              # Windows & macOS/Linux auto-launchers
└── .github/workflows/deploy-pages.yml
```
