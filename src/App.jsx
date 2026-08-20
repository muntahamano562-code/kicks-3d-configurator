import { useState, lazy, Suspense, useEffect } from 'react'
import StaticProduct from './components/StaticProduct.jsx'

const ThreeScene = lazy(() => import('./components/ThreeScene.jsx'))

const COLORS = [
  { id: 'blue', label: 'Electric Blue', hex: '#4f63ff' },
  { id: 'crimson', label: 'Crimson', hex: '#e23b54' },
  { id: 'emerald', label: 'Emerald', hex: '#1fb86b' },
  { id: 'midnight', label: 'Midnight', hex: '#27314f' },
]

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const handler = (e) => setReduced(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])

  return reduced
}

function detectLowPower() {
  if (typeof navigator === 'undefined') return false
  const cores = navigator.hardwareConcurrency
  const memory = navigator.deviceMemory
  if (typeof cores === 'number' && cores <= 2) return true
  if (typeof memory === 'number' && memory <= 2) return true
  return false
}

function LoadingFallback() {
  return (
    <div className="loading-fallback">
      <h2 className="static-title">KICKS 01</h2>
      <p className="static-reason">Preparing 3D experience…</p>
    </div>
  )
}

function App() {
  const [selected, setSelected] = useState(COLORS[0].id)
  const [autoRotate, setAutoRotate] = useState(false)
  const active = COLORS.find((c) => c.id === selected)

  const reducedMotion = usePrefersReducedMotion()
  const lowPower = detectLowPower()
  const useStatic = reducedMotion || lowPower

  const reason = reducedMotion
    ? 'Reduced motion is enabled, so a static preview is shown.'
    : 'Your device is low on resources, so a static preview is shown.'

  return (
    <div className="scene">
      {useStatic ? (
        <StaticProduct color={active.hex} colorName={active.label} reason={reason} />
      ) : (
        <Suspense fallback={<LoadingFallback />}>
          <ThreeScene color={active.hex} autoRotate={autoRotate} />
        </Suspense>
      )}

      <aside className="panel" aria-label="Sneaker customization">
        <header className="panel-head">
          <h1>KICKS 01</h1>
          <p>Customize your pair.</p>
        </header>

        <div className="swatches" role="group" aria-label="Choose a color">
          {COLORS.map((c) => {
            const isActive = c.id === selected
            return (
              <button
                key={c.id}
                type="button"
                className="swatch"
                style={{ '--swatch': c.hex }}
                aria-label={`${c.label} color`}
                aria-pressed={isActive}
                onClick={() => setSelected(c.id)}
              >
                <span className="swatch-dot" aria-hidden="true" />
                {isActive && <span className="swatch-check" aria-hidden="true">✓</span>}
                <span className="swatch-name">{c.label}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="rotate-toggle"
          aria-pressed={autoRotate}
          disabled={useStatic}
          onClick={() => setAutoRotate((v) => !v)}
        >
          Auto Rotate: {autoRotate ? 'On' : 'Off'}
          <span className="rotate-state" aria-hidden="true">
            {autoRotate ? '●' : '○'}
          </span>
        </button>
      </aside>
    </div>
  )
}

export default App
