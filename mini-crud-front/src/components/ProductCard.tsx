import { Link } from 'react-router-dom'
import type { Producto } from '../types'
import { formatCOP } from '../utils/format'

const FONDOS: Record<string, string> = { Café: 'cafe', Verduras: 'aguacate' }

export function ProductCard({ producto: p }: { producto: Producto }) {
  const ok = p.disponible > 0
  return (
    <Link className={`product${ok ? '' : ' off'}`} to={`/producto/${p.id}`}>
      <div className={`photo ${FONDOS[p.categoria] ?? ''}`} aria-hidden="true">{p.emoji}</div>
      <div className="info">
        <h3>{p.nombre}</h3>
        <span className="price">{formatCOP(p.precio)} / kilo</span>
        <span className="muted">{p.finca} · {p.municipio}</span>
        {ok ? <span className="badge badge-ok">Disponible</span> : <span className="badge badge-no">No disponible</span>}
      </div>
    </Link>
  )
}
