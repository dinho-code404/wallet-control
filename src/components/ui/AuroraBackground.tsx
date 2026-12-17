/** Ambient aurora mesh + film grain. Purely decorative, sits behind everything. */
export function AuroraBackground() {
  return (
    <div className="aurora" aria-hidden="true">
      <div className="aurora__blob aurora__blob--sage" />
      <div className="aurora__blob aurora__blob--mint" />
      <div className="aurora__blob aurora__blob--moss" />
      <div className="aurora__blob aurora__blob--honey" />
      <div className="aurora__vignette" />
      <div className="aurora__grain grain" />
    </div>
  )
}
