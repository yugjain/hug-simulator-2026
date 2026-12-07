# Hug Simulator 2026

A minimalist, mobile-first interactive engineering simulation by **Yug Interactive Studios**, built to diagnose and remediate excessive back-tapping during hugs.

## Features

- **3 Interactive Modules**:
  - **Module 01 / 03 — The Approach**: Wait for Bakti's welcoming gesture, take 3 measured steps, and initiate the hug.
  - **Module 02 / 03 — Arm Coordination**: Cycle both arms out of `Networking` and `Wrestling` postures into `Neutral position`.
  - **Module 03 / 03 — Back-Tapping Restraint & Exit**: Resist the tempting `Back Pat` button as the impulse meter climbs, then release cleanly on cue.
- **Flat-Vector SVG Characters**: Smoothly animated geometric characters in a dark forest-green diagnostic interface.
- **Mobile-First Zero-Scroll Design**: Engineered for iPhone Safari (`100dvh`, `44x44px` minimum touch targets) and desktop keyboard shortcuts.
- **Telemetry, Achievements & Certificate**: Tracks Warmth, Coordination, Awareness, Awkwardness, and Back-Tap Count, unlocks 5 badges, persists high scores in `localStorage`, and generates a downloadable PNG certificate (`CERTIFIED HUG PRACTITIONER`).
- **Engineering Changelog**: Includes release notes (`v1.0` to `v1.2`) and an Issue Tracker (`HUG-001`, `HUG-002`).

## Prerequisites

Zero build tools or external API keys required. Any static HTTP server works:
- Python 3 (`python3`) or Node.js (`npx serve`)

## 3-Minute Quickstart

1. **Clone the repository**:
   ```bash
   git clone git@github.com:yugjain/hug-simulator-2026.git
   cd hug-simulator-2026
   ```
2. **Start a local static server**:
   ```bash
   python3 -m http.server 8766
   ```
3. **Open in your browser**:
   Visit `http://localhost:8766` on desktop or mobile.

## Running Tests

Requires Node.js 20+:
```bash
node --test tests/scoring.test.mjs
```

## Deploying

This is a 100% static site (`index.html`, `styles.css`, `src/`). Push to GitHub and enable **GitHub Pages** (Settings -> Pages -> Deploy from `main` branch `/ (root)`), or drop the folder onto Netlify / Vercel.

## Troubleshooting

- **ES Modules fail over `file://`**: Opening `index.html` directly via `file://` is blocked by browser CORS policies for ES modules. Always serve over `http://` (e.g. `python3 -m http.server`).
- **No sound on iPhone Safari**: Ensure the `Sound: On` toggle in the top bar is enabled and your device is not in Silent Mode.
