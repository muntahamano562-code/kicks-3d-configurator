# KICKS 01 — 3D Sneaker Configurator

## Overview

An interactive, browser-based 3D sneaker configurator built with **React**, **Vite**,
**React Three Fiber**, and **React Drei**. It renders a lightweight procedural
sneaker that users can orbit, recolor, and auto-rotate, with responsible loading
and accessible fallbacks.

## Features

The following features are currently implemented:

- Real-time 3D sneaker rendering
- OrbitControls (mouse drag and touch) for rotating the scene
- Four sneaker color options:
  - Electric Blue
  - Crimson
  - Emerald
  - Midnight
- Auto Rotate ON/OFF toggle
- Responsive mobile layout (panel becomes a bottom bar on narrow screens)
- Touch interaction (drag to orbit, pinch to zoom)
- Reduced-motion static fallback
- Low-power static fallback
- Lazy-loaded 3D scene (React.lazy + Suspense)
- Loading fallback while the 3D chunk downloads

## 3D Implementation

- **Procedural geometry** built from Three.js primitives — no external model files.
- **RoundedBox** geometry (from Drei) for the sole, midsole, upper, toe box, heel,
  tongue, and side-logo stripes.
- **Cylinder geometry** for the laces.
- **Torus geometry** for the collar / ankle opening.
- **meshStandardMaterial** materials with light roughness/metalness tuning.
- **Three-light setup**: one ambient light plus two directional lights.
- **Perspective camera** positioned to clearly frame the sneaker.
- **OrbitControls** (pan disabled, with sensible min/max distance).

## Performance

Measured from the production build (see `FE10-AUDIT.md`):

| Asset | Raw | Gzip |
| --- | --- | --- |
| Initial JS | 195.13 kB | 61.74 kB |
| 3D chunk | 900.83 kB | 239.50 kB |
| CSS | 2.94 kB | 1.03 kB |

The 3D scene is **lazy-loaded into a separate chunk** (`ThreeScene-*.js`) via
`React.lazy` + `Suspense`, so the Three.js code is **not part of the initial JS
payload** and is only downloaded when the 3D experience is actually allowed to render.

Additional runtime performance measures:

- Mobile **DPR cap of 1.5**, desktop **DPR cap of 2**
- Mobile **antialiasing disabled** (kept on desktop)
- R3F **adaptive performance** (`performance={{ min: 0.5 }}`)
- No textures
- No external 3D model
- No post-processing
- No particles
- No HDR environment
- No per-frame React state updates (the `useFrame` loop only mutates
  transforms, it does not trigger React renders)

> Frame rate (FPS) was **not measured** in this project, so no FPS number is
> claimed here.

## Accessibility / Responsible Loading

- **prefers-reduced-motion** detection via `matchMedia`; when set, the 3D Canvas
  is not rendered and a static fallback is shown instead.
- **Low-power detection** using `navigator.hardwareConcurrency` and
  (when available) `navigator.deviceMemory`; low-power devices show the static
  fallback.
- **Static fallback** (`StaticProduct`) — an HTML/CSS product card that still
  reflects the selected color.
- **Loading fallback** — a lightweight HTML/CSS message shown while the 3D chunk
  downloads.
- **Accessible buttons**: real `<button>` elements with `aria-label` and
  `aria-pressed` for selected state.
- **Keyboard focus states** preserved (visible `focus-visible` outlines).
- **Mobile layout** keeps the customization panel accessible without covering the
  object.

## FE-10 Audit

The detailed FE-10 performance audit (build sizes, loading strategy, mobile
strategy, risk review, and limitations) is available in:

`FE10-AUDIT.md`

## Tech Stack

- React
- Vite
- Three.js
- React Three Fiber
- React Drei
- JavaScript
- CSS

## Run Locally

Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

The production build currently succeeds (verified with `npm run build`).

## Project Structure

```text
src/
  components/
    ThreeScene.jsx
    StaticProduct.jsx
  App.jsx
  Sneaker.jsx
  index.css
  main.jsx

FE10-AUDIT.md
README.md
package.json
```

## What I Would Add With More Time

These are **future ideas** and are **NOT implemented**:

- A real compressed GLB sneaker model
- More material customization
- More detailed product configuration
- Real-device FPS profiling
- Further Three.js / Drei code splitting

## Assignment Requirements Checklist

- [x] Real 3D scene
- [x] Meaningful interaction beyond orbiting
- [x] Responsible loading
- [x] Static fallback
- [x] Reduced-motion handling
- [x] Low-power handling
- [x] Mobile/touch support
- [x] FE-10 performance review
- [x] Build succeeds
- [ ] Live deployment / public URL (not performed in this step)
