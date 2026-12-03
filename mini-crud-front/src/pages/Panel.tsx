import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ProductorLayout } from '../components/Layout'
import { EstadoBadge } from '../components/Badge'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { useProductos } from '../hooks/useProductos'
import { useSession } from '../hooks/useSession'
import { useSolicitudes } from '../hooks/useSolicitudes'
import { productosService } from '../services/api'
import { formatCOP } from '../utils/format'

export default function Panel() {
  const { usuario } = useSession()
  const productos = useProductos()
  const solicitudes = useSolicitudes({ productorId: usuario?.id })
  const [errorAccion, setErrorAccion] = useState<string | null>(null)
  const [aEliminar, setAEliminar] = useState<number | null>(null)

  const mios = (productos.data ?? []).filter((p) => p.productorId === usuario?.id)
  const sol = solicitudes.data ?? []

  const eliminar = async (id: number) => {
    try {
      await productosService.eliminar(id)
      setAEliminar(null)
      await productos.reload()
    } catch (e) {
      setErrorAccion((e as Error).message)
    }
  }

  return (
    <ProductorLayout>
      <header className="row">
        <div><h1>Panel del productor</h1><p className="muted">Bienvenido, {usuario?.nombre.split(' ')[0]}.</p></div>
        <Link className="btn btn-primary" to="/publicar">+ Publicar producto</Link>
      </header>
      <div className="kpis">
        <div className="kpi"><strong>{mios.filter((p) => p.disponible > 0).length}</strong>Productos activos</div>
        <div className="kpi"><strong>{sol.filter((s) => s.estado === 'pendiente').length}</strong>Solicitudes pendientes</div>
        <div className="kpi"><strong>{sol.filter((s) => s.estado === 'aceptada').length}</strong>Entregas acordadas</div>
      </div>

      <h2 style={{ marginBottom: 16 }}>Mis productos</h2>
      {(productos.loading || solicitudes.loading) && <Cargando />}
      {(productos.error || solicitudes.error) && <ErrorMensaje mensaje={(productos.error ?? solicitudes.error)!} onReintentar={() => { void productos.reload(); void solicitudes.reload() }} />}
      {errorAccion && <ErrorMensaje mensaje={errorAccion} />}
      <div className="table-wrap">
        <table>
          <caption className="visually-hidden">Mis productos</caption>
          <thead><tr><th scope="col">Producto</th><th scope="col">Precio por kilo</th><th scope="col">Disponible</th><th scope="col">Acciones</th></tr></thead>
          <tbody>
            {mios.map((p) => (
              <tr key={p.id}>
                <td>{p.emoji} {p.nombre}</td>
                <td>{formatCOP(p.precio)}</td>
                <td>{p.disponible > 0 ? `${p.disponible} kilos` : <span className="badge badge-no">Agotado</span>}</td>
                <td>
                  <div className="actions">
                    <Link className="btn btn-secondary btn-sm" to={`/publicar/${p.id}`}>Editar</Link>
                    {aEliminar === p.id ? (
                      <>
                        <button className="btn btn-danger btn-sm" onClick={() => eliminar(p.id)}>Confirmar</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setAEliminar(null)}>Cancelar</button>
                      </>
                    ) : (
                      <button className="btn btn-danger btn-sm" onClick={() => setAEliminar(p.id)} aria-label={`Eliminar ${p.nombre}`}>Eliminar</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!productos.loading && mios.length === 0 && <tr><td colSpan={4}>Aún no has publicado productos.</td></tr>}
          </tbody>
        </table>
      </div>

      <h2 style={{ margin: '24px 0 16px' }}>Solicitudes recientes</h2>
      <div className="table-wrap">
        <table>
          <caption className="visually-hidden">Solicitudes recientes</caption>
          <thead><tr><th scope="col">Consumidor</th><th scope="col">Producto</th><th scope="col">Cantidad</th><th scope="col">Total</th><th scope="col">Estado</th></tr></thead>
          <tbody>
            {sol.slice(0, 3).map((s) => (
              <tr key={s.id}><td>{s.consumidorNombre}</td><td>{s.productoNombre}</td><td>{s.cantidad} kilos</td><td>{formatCOP(s.total)}</td><td><EstadoBadge estado={s.estado} /></td></tr>
            ))}
            {!solicitudes.loading && sol.length === 0 && <tr><td colSpan={5}>Aún no tienes solicitudes.</td></tr>}
          </tbody>
        </table>
      </div>
      <p style={{ marginTop: 16 }}><Link to="/solicitudes">Ver todas las solicitudes →</Link></p>
    </ProductorLayout>
  )
}
