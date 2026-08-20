export default function StaticProduct({ color, colorName, reason }) {
  return (
    <section className="static-fallback" aria-label="KICKS 01 static product preview">
      <div className="static-card">
        <div className="static-swatch" style={{ background: color }} aria-hidden="true" />
        <h2 className="static-title">KICKS 01</h2>
        <p className="static-color">{colorName}</p>
        <p className="static-reason">{reason}</p>
      </div>
    </section>
  )
}
