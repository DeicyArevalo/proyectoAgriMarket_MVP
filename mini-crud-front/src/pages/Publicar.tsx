import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ProductorLayout } from '../components/Layout'
import { Cargando, ErrorMensaje } from '../components/Estado'
import { useSession } from '../hooks/useSession'
import { productosService } from '../services/api'
import type { ProductoForm } from '../types'

const CATEGORIAS = ['Frutas', 'Café', 'Verduras', 'Tubérculos']
const VACIO: ProductoForm = { nombre: '', categoria: 'Frutas', emoji: '🌱', precio: 0, disponible: 0, finca: 'Finca La Esperanza', municipio: 'La Mesa, Cundinamarca' }

export default function Publicar() {
  const { id } = useParams()
  const editando = id !== undefined
  const navigate = useNavigate()
  const { usuario } = useSession()
  const [form, setForm] = useState<ProductoForm>(VACIO)
  const [cargando, setCargando] = useState(editando)
  const [error, setError] = useState<string | null>(null)
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    if (!editando) return
    productosService.obtener(Number(id))
      .then(({ id: _id, productorId: _p, ...resto }) => setForm(resto))
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false))
  }, [id, editando])

  const set = <K extends keyof ProductoForm>(k: K, v: ProductoForm[K]) => setForm((f) => ({ ...f, [k]: v }))

  const guardar = async (e: FormEvent) => {
    e.preventDefault()
    setGuardando(true)
    setError(null)
    try {
      if (editando) await productosService.actualizar(Number(id), form)
      else await productosService.crear(form, usuario!.id)
      navigate('/panel')
    } catch (err) {
      setError((err as Error).message)
      setGuardando(false)
    }
  }

  return (
    <ProductorLayout>
      <h1>{editando ? 'Editar producto' : 'Publicar producto'}</h1>
      <p className="muted" style={{ marginBottom: 24 }}>Cuéntales a los consumidores qué cosechaste.</p>
      {cargando ? <Cargando /> : (
        <form className="card" style={{ maxWidth: 560 }} onSubmit={guardar} noValidate>
          {error && <ErrorMensaje mensaje={error} />}
          <div className="field">
            <label htmlFor="nombre">Nombre del producto</label>
            <input id="nombre" placeholder="Ej. Banano" value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
          </div>
          <div className="field">
            <label htmlFor="categoria">Categoría</label>
            <select id="categoria" value={form.categoria} onChange={(e) => set('categoria', e.target.value)}>
              {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="precio">Precio por kilo (COP)</label>
              <input id="precio" inputMode="numeric" value={form.precio || ''} placeholder="2800" onChange={(e) => set('precio', Number(e.target.value.replace(/\D/g, '')))} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label htmlFor="disponible">Cantidad disponible (kilos)</label>
              <input id="disponible" inputMode="numeric" value={form.disponible || ''} placeholder="120" onChange={(e) => set('disponible', Number(e.target.value.replace(/\D/g, '')))} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="emoji">Ícono (reemplaza la foto por ahora)</label>
            <input id="emoji" value={form.emoji} maxLength={4} onChange={(e) => set('emoji', e.target.value)} />
          </div>
          <div className="row">
            <Link className="btn btn-secondary" to="/panel">Cancelar</Link>
            <button className="btn btn-primary" type="submit" disabled={guardando}>{guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Publicar'}</button>
          </div>
        </form>
      )}
    </ProductorLayout>
  )
}
