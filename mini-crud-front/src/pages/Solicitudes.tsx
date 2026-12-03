import { useState } from 'react'
import { ProductorLayout } from '../components/Layout'
import { EstadoBadge } from '../components/Badge'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { useSession } from '../hooks/useSession'
import { useSolicitudes } from '../hooks/useSolicitudes'
import { solicitudesService } from '../services/api'
import type { EstadoSolicitud } from '../types'
import { formatCOP } from '../utils/format'

const FILTROS: { valor: 'todas' | EstadoSolicitud; texto: string }[] = [
  { valor: 'todas', texto: 'Todas' },
  { valor: 'pendiente', texto: 'Pendientes' },
  { valor: 'aceptada', texto: 'Aceptadas' },
  { valor: 'rechazada', texto: 'Rechazadas' },
]

export default function Solicitudes() {
  const { usuario } = useSession()
  const { data, loading, error, reload } = useSolicitudes({ productorId: usuario?.id })
  const [filtro, setFiltro] = useState<'todas' | EstadoSolicitud>('todas')
  const [errorAccion, setErrorAccion] = useState<string | null>(null)

  const responder = async (id: number, estado: 'aceptada' | 'rechazada') => {
    setErrorAccion(null)
    try {
      await solicitudesService.responder(id, estado)
    } catch (e) {
      setErrorAccion((e as Error).message)
    }
    await reload()
  }
  const visibles = (data ?? []).filter((s) => filtro === 'todas' || s.estado === filtro)

  return (
    <ProductorLayout>
      <h1>Solicitudes recibidas</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Acepta o rechaza según tu disponibilidad.</p>
      <div className="chips" role="group" aria-label="Filtrar por estado">
        {FILTROS.map((f) => (
          <button key={f.valor} className={`chip${filtro === f.valor ? ' on' : ''}`} aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)}>{f.texto}</button>
        ))}
      </div>
      {loading && <Cargando />}
      {error && <ErrorMensaje mensaje={error} onReintentar={reload} />}
      {errorAccion && <ErrorMensaje mensaje={errorAccion} />}
      <div className="table-wrap">
        <table>
          <caption className="visually-hidden">Solicitudes recibidas</caption>
          <thead><tr><th scope="col">Consumidor</th><th scope="col">Producto</th><th scope="col">Cantidad</th><th scope="col">Total</th><th scope="col">Estado</th><th scope="col">Acciones</th></tr></thead>
          <tbody>
            {visibles.map((s) => (
              <tr key={s.id}>
                <td>{s.consumidorNombre}</td><td>{s.productoNombre}</td><td>{s.cantidad} kilos</td><td>{formatCOP(s.total)}</td>
                <td><EstadoBadge estado={s.estado} /></td>
                <td>
                  {s.estado === 'pendiente' ? (
                    <div className="actions">
                      <button className="btn btn-primary btn-sm" onClick={() => responder(s.id, 'aceptada')}>Aceptar</button>
                      <button className="btn btn-danger btn-sm" onClick={() => responder(s.id, 'rechazada')}>Rechazar</button>
                    </div>
                  ) : <span className="muted">—</span>}
                </td>
              </tr>
            ))}
            {!loading && visibles.length === 0 && <tr><td colSpan={6}>No hay solicitudes en esta vista.</td></tr>}
          </tbody>
        </table>
      </div>
    </ProductorLayout>
  )
}
