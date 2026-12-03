import { useMemo, useState } from 'react'
import { ConsumidorLayout } from '../components/Layout'
import { ProductCard } from '../components/ProductCard'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { useProductos } from '../hooks/useProductos'
import { useSession } from '../hooks/useSession'

export default function Catalogo() {
  const { usuario } = useSession()
  const { data, loading, error, reload } = useProductos()
  const [q, setQ] = useState('')
  const [categoria, setCategoria] = useState('Todos')

  const categorias = useMemo(() => ['Todos', ...new Set((data ?? []).map((p) => p.categoria))], [data])
  const visibles = (data ?? []).filter(
    (p) => (categoria === 'Todos' || p.categoria === categoria) && p.nombre.toLowerCase().includes(q.trim().toLowerCase()),
  )

  return (
    <ConsumidorLayout>
      <h1>Hola, {usuario?.nombre.split(' ')[0]}</h1>
      <p className="muted">Productos frescos directo del campo.</p>
      <div className="field" style={{ marginTop: 16 }} role="search">
        <label className="visually-hidden" htmlFor="q">Buscar productos</label>
        <input id="q" type="search" placeholder="Buscar productos" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="chips" role="group" aria-label="Categorías">
        {categorias.map((c) => (
          <button key={c} className={`chip${c === categoria ? ' on' : ''}`} aria-pressed={c === categoria} onClick={() => setCategoria(c)}>{c}</button>
        ))}
      </div>
      <h2 style={{ marginBottom: 16 }}>Disponibles hoy</h2>
      {loading && <Cargando />}
      {error && <ErrorMensaje mensaje={error} onReintentar={reload} />}
      {!loading && !error && visibles.length === 0 && <p className="muted">No encontramos productos con esa búsqueda.</p>}
      <div className="grid">{visibles.map((p) => <ProductCard key={p.id} producto={p} />)}</div>
    </ConsumidorLayout>
  )
}
