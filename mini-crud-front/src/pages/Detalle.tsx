import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConsumidorLayout } from '../components/Layout'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { Modal } from '../components/Modal'
import { useAsync } from '../hooks/useAsync'
import { useSession } from '../hooks/useSession'
import { productosService, solicitudesService } from '../services/api'
import { calcularTotal, formatCOP, validarCantidad } from '../utils/format'
import { Foto, slugProducto } from '../components/Foto'

export default function Detalle() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useSession()
  const { data: p, loading, error, reload } = useAsync(() => productosService.obtener(Number(id)), [id])
  const [cantidad, setCantidad] = useState(5)
  const [enviando, setEnviando] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null)
  const [enviada, setEnviada] = useState(false)

  if (loading) return <ConsumidorLayout><Cargando /></ConsumidorLayout>
  if (error || !p) return <ConsumidorLayout><ErrorMensaje mensaje={error ?? 'Producto no encontrado.'} onReintentar={reload} /></ConsumidorLayout>

  const errorCantidad = p.disponible > 0 ? validarCantidad(cantidad, p.disponible) : 'Este producto no está disponible.'
  const total = calcularTotal(cantidad, p.precio)

  const enviar = async () => {
    if (!usuario || errorCantidad) return
    setEnviando(true)
    setErrorEnvio(null)
    try {
      await solicitudesService.crear({ productoId: p.id, cantidad, consumidorId: usuario.id, consumidorNombre: usuario.nombre })
      setEnviada(true)
    } catch (e) {
      setErrorEnvio((e as Error).message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <ConsumidorLayout>
      <p style={{ marginBottom: 16 }}><Link to="/catalogo">← Volver al catálogo</Link></p>
      <div className="detail">
        <Foto src={`/img/productos/${slugProducto(p.nombre)}.jpg`} alt={p.nombre} fallback={p.emoji} />
        <div style={{ display: 'grid', gap: 16 }}>
          <div>
            {p.disponible > 0 ? <span className="badge badge-ok">Disponible</span> : <span className="badge badge-no">No disponible</span>}
            <h1 style={{ marginTop: 8 }}>{p.nombre}</h1>
            <p className="price" style={{ fontSize: 20 }}>{formatCOP(p.precio)} / kilo</p>
          </div>
          <div className="card info-block">
            <span className="avatar" aria-hidden="true">MG</span>
            <div>
              <h3>Manuel Gómez</h3>
              <p className="muted">{p.finca} · {p.municipio}</p>
              <p className="muted">Cantidad disponible: {p.disponible} kilos</p>
            </div>
          </div>
          <div className="card">
            <div className={`field${errorCantidad && p.disponible > 0 ? ' invalid' : ''}`}>
              <label htmlFor="cantidad">Cantidad (kilos)</label>
              <div className="qty">
                <button type="button" className="btn btn-secondary" aria-label="Disminuir" onClick={() => setCantidad((c) => Math.max(1, c - 1))}>−</button>
                <input id="cantidad" type="number" min={1} max={p.disponible} value={Number.isNaN(cantidad) ? '' : cantidad}
                  onChange={(e) => setCantidad(e.target.valueAsNumber)} aria-describedby="cantidad-msg" />
                <button type="button" className="btn btn-secondary" aria-label="Aumentar" onClick={() => setCantidad((c) => (Number.isNaN(c) ? 1 : c + 1))}>+</button>
              </div>
              <span id="cantidad-msg" className={errorCantidad ? 'error-msg' : 'hint'} role={errorCantidad ? 'alert' : undefined}>
                {errorCantidad ?? `Máximo ${p.disponible} kilos disponibles`}
              </span>
            </div>
            <div className="total"><span>Total estimado</span><strong>{formatCOP(total)}</strong></div>
            {errorEnvio && <ErrorMensaje mensaje={errorEnvio} />}
            <br />
            <button className="btn btn-primary btn-block" disabled={!!errorCantidad || enviando} onClick={enviar}>
              {enviando ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </div>
        </div>
      </div>
      {enviada && (
        <Modal titulo="Solicitud enviada">
          <p>Manuel Gómez recibirá tu solicitud de {cantidad} kilos de {p.nombre.toLowerCase()}. Te avisaremos cuando responda.</p>
          <button className="btn btn-primary" onClick={() => navigate('/historial')}>Ver mis solicitudes</button>
          <button className="btn btn-secondary" onClick={() => navigate('/catalogo')}>Seguir explorando</button>
        </Modal>
      )}
    </ConsumidorLayout>
  )
}
