import { ConsumidorLayout } from '../components/Layout'
import { EstadoBadge } from '../components/Badge'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { useSession, USUARIOS } from '../hooks/useSession'
import { useSolicitudes } from '../hooks/useSolicitudes'
import { formatCOP } from '../utils/format'

export default function Historial() {
  const { usuario } = useSession()
  const { data, loading, error, reload } = useSolicitudes({ consumidorId: usuario?.id })
  return (
    <ConsumidorLayout>
      <h1>Mis solicitudes</h1>
      <p className="muted" style={{ marginBottom: 16 }}>Revisa cómo va cada una.</p>
      {loading && <Cargando />}
      {error && <ErrorMensaje mensaje={error} onReintentar={reload} />}
      {data && data.length === 0 && <p className="muted">Aún no has enviado solicitudes.</p>}
      <div className="req-list">
        {data?.map((s) => (
          <article key={s.id} className="card req">
            <div className="row"><h3>{s.productoNombre}</h3><EstadoBadge estado={s.estado} /></div>
            <p className="muted">{s.cantidad} kilos · {formatCOP(s.total)}</p>
            {s.estado === 'aceptada' && (
              <p><strong>Contacto del productor:</strong> {USUARIOS.productor.nombre} · {USUARIOS.productor.telefono}</p>
            )}
          </article>
        ))}
      </div>
    </ConsumidorLayout>
  )
}
