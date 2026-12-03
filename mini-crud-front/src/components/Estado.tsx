export function Cargando() {
  return <div className="center" role="status">Cargando…</div>
}
export function ErrorMensaje({ mensaje, onReintentar }: { mensaje: string; onReintentar?: () => void }) {
  return (
    <div className="alert" role="alert">
      <strong>⚠ {mensaje}</strong>
      {onReintentar && <p><button className="link-btn" onClick={onReintentar}>Reintentar</button></p>}
    </div>
  )
}
