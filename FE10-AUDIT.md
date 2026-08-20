# FE-10 Performance Audit

## Project
KICKS 01 — 3D Sneaker Configurator

A React + Vite + React Three Fiber app that renders a lightweight, procedural
low-poly sneaker with color customization, auto-rotate, and responsible
loading fallbacks.

---

## Build Size

Measured with `npm run build` (Vite v8.2.2, production mode), on 2026-08-20.

| Asset | Raw size | Gzip size |
| --- | --- | --- |
| `index.html` | 0.47 kB | (not separately gzipped by Vite report) |
| Initial JS (`index-*.js`) | 195.13 kB | 61.74 kB |
| 3D chunk (`ThreeScene-*.js`) | 900.83 kB | 239.50 kB |
| CSS (`index-*.css`) | 2.94 kB | 1.03 kB |

**Bundle warning:** Vite warns that the `ThreeScene` chunk exceeds 500 kB.
This is expected — it is the Three.js / R3F / Drei library code. It is
**lazy-loaded**, so it is not part of the initial page payload (see below).

### Important distinction
The **initial page payload** is only `index.html` + `index-*.js` (195.13 kB /
61.74 kB gzip) + `index-*.css` (2.94 kB / 1.03 kB gzip). The 900.83 kB 3D
chunk is a separate file fetched on demand.

This was verified by inspecting the production build:
- `dist/index.html` contains a single module script: `index-*.js`.
- The main bundle references the 3D code via a dynamic `import('./ThreeScene-*.js')`
  (confirmed in the minified output), i.e. a code-split lazy chunk, not an
  eagerly loaded `<script>`.

---

## Loading Strategy

- **React.lazy + Suspense:** `App.jsx` lazy-loads `src/components/ThreeScene.jsx`
  via `lazy(() => import('./components/ThreeScene.jsx'))`. The Canvas is only
  mounted when the 3D experience is allowed to render.
- **Separate 3D chunk:** The lazy `ThreeScene` component pulls in three,
  @react-three/fiber and @react-three/drei, keeping the initial bundle small.
- **Loading fallback:** While the chunk downloads, `<Suspense>` shows a
  lightweight HTML/CSS `LoadingFallback` ("Preparing 3D experience…").
- **Static fallback (`StaticProduct`):** An HTML/CSS product card shown when
  the 3D scene should not run.
- **Reduced-motion fallback:** If `window.matchMedia('(prefers-reduced-motion:
  reduce)')` matches, the 3D Canvas is not rendered at all and the static
  fallback is shown instead.
- **Low-power fallback:** If `navigator.hardwareConcurrency <= 2` or
  `navigator.deviceMemory <= 2` (guarded with `typeof` for unsupported
  browsers), the static fallback is shown instead of the 3D Canvas.

These fallbacks mean the heavy 3D chunk is only requested when the device is
capable and the user has not requested reduced motion.

---

## Frame Rate / Rendering

**FPS was NOT measured.** No browser or headless browser with WebGL/devtools
profiling was available in the audit environment, so no frame-rate number is
reported. Per the assignment rules, no FPS value is invented.

What can be stated from **code inspection** (not a measurement):
- `Sneaker.jsx` uses a single `useFrame` loop. It performs no React state
  updates and no per-frame object allocations; it only mutates
  `group.current.position.y` (a sine float) and `group.current.rotation.y`
  (`delta * 0.4`). The `delta`-based rotation is frame-rate independent.
- Geometry is intentionally low-poly: `RoundedBox` with `smoothness={3}`,
  cylinder 8 segments, torus `[…, 10, 20]`.
- Lighting is three simple lights; no shadows, post-processing, particles or
  HDR.

To actually measure FPS, run the production build (`npm run build && npm run
preview`) and use the browser DevTools Performance/FPS meter or
`stats.js`/R3F `<Stats />` on a real device. That step was not performed here.

---

## Mobile Strategy

- **DPR cap:** `dpr={[1, isMobile ? 1.5 : 2]}` on the Canvas. Mobile renders at
  up to 1.5× device pixel ratio; desktop up to 2×. This bounds fragment-shader
  cost on high-DPI phones.
- **Mobile antialiasing:** `gl={{ antialias: !isMobile }}`. MSAA is disabled on
  mobile (the most expensive GPU feature for little gain at low DPR) and kept
  on desktop.
- **Adaptive R3F performance:** `performance={{ min: 0.5 }}` lets R3F lower the
  internal resolution automatically if the frame rate drops, then recover.
- **Low-power fallback:** See Loading Strategy — low-power devices skip the 3D
  Canvas entirely.
- **Touch interaction:** The Canvas has `touch-action: none` and OrbitControls
  is enabled, so drag-to-rotate and pinch-zoom work on touch devices. The
  customization panel becomes a bottom bar on narrow viewports so it does not
  cover the object.

---

## Interaction Test

Verified by **code inspection and build success** (not by live browser clicks,
since no browser was available in the audit environment):

- **OrbitControls drag:** `<OrbitControls enablePan={false} minDistance={4}
  maxDistance={12} />` present; user can orbit the camera when 3D is enabled.
- **Touch interaction:** Canvas `touch-action: none` + OrbitControls; supported.
- **Color switching:** `selected` state in `App` → `color={active.hex}` prop →
  `Sneaker` updates `meshStandardMaterial` colors; no 3D reload.
- **Auto Rotate ON:** `autoRotate` prop true → `useFrame` rotates the sneaker
  group on its Y axis.
- **Auto Rotate OFF:** `autoRotate` false → rotation stops; OrbitControls still
  usable.
- **Responsive mobile panel:** CSS `@media (max-width: 600px)` moves the panel
  to a bottom bar with a horizontal swatch row.

---

## Performance Risks

- **Large lazy 3D chunk (900.83 kB / 239.50 kB gzip).** This is the dominant
  cost, but it is isolated behind `React.lazy` and only downloaded when the 3D
  scene is actually used. It is an honest, expected cost of using Three.js.
- **No per-frame allocations** found in `Sneaker.jsx` (verified by inspection).
- **No unnecessary React re-renders** introduced by the animation loop; color
  and `autoRotate` changes re-render `Sneaker`, which recreates a small number
  of `THREE.Color` objects — this happens on user action, not per frame, and
  is negligible.
- **No excessive lights / effects / large assets:** lighting is minimal and
  there are no textures, models, or post-processing.
- **No unnecessary dependencies:** only three, @react-three/fiber,
  @react-three/drei (plus React + Vite tooling).

---

## What Was Done

Optimizations already implemented in the project:
1. `React.lazy` + `Suspense` so the 3D scene is a separate, on-demand chunk.
2. Initial UI bundle kept small (~195 kB / 61.74 kB gzip).
3. Canvas `dpr` capped: 1.5× mobile, 2× desktop.
4. MSAA disabled on mobile, enabled on desktop.
5. `powerPreference: 'high-performance'` WebGL hint.
6. R3F adaptive `performance={{ min: 0.5 }}`.
7. Mobile detection via `matchMedia('(max-width: 768px)')` /
   `'(pointer: coarse)'` (no UA sniffing).
8. Reduced-motion fallback (no 3D Canvas rendered).
9. Low-power fallback (hardwareConcurrency / deviceMemory).
10. Lightweight HTML/CSS loading and static fallbacks.
11. Low-poly procedural geometry; no shadows/post-processing/particles/HDR.

---

## What I Would Improve With More Time

These are **suggestions only** and were NOT implemented:
- Further code-splitting Drei so only the used helpers (`RoundedBox`,
  `OrbitControls`) are bundled, reducing the lazy chunk.
- If a real GLB model were introduced, apply Draco/meshopt compression and
  `useGLTF` preloading to shrink payload and decode cost.
- Real-device profiling on several mid-range phones (and throttled CPU) to
  capture actual FPS and thermal behavior.
- Add an on-screen FPS/stats meter behind a dev flag for live diagnosis.
- Preload the 3D chunk during browser idle time (`requestIdleCallback`) when the
  device is capable, to smooth the first interaction without hurting initial
  load.
- Cache the loaded 3D chunk with HTTP caching / service worker for repeat visits.

---

## Conclusion

For the assignment's stated performance requirements, the current
implementation is **appropriate**. The initial page payload is small
(~195 kB JS / 62 kB gzip + ~3 kB CSS), the expensive Three.js code is fully
isolated in a lazy chunk fetched only when the 3D experience is actually used,
and reduced-motion / low-power users never download or run the 3D Canvas.
Runtime cost is bounded on mobile via DPR caps, disabled mobile MSAA, and R3F
adaptive performance, while the geometry and lighting remain deliberately
lightweight. The only notable cost — the ~900 kB Three.js lazy chunk — is
honest, expected, and kept off the critical path. No live FPS measurement was
possible in the audit environment; frame-rate claims would be unsupported and
are intentionally omitted.
