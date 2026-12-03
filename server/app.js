import express from 'express'
import cors from 'cors'
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const here = path.dirname(fileURLToPath(import.meta.url))
const dbPath = () => process.env.AGRI_DB || path.join(here, 'data', 'db.json')
const load = () => JSON.parse(readFileSync(dbPath(), 'utf8'))
const save = (db) => writeFileSync(dbPath(), JSON.stringify(db, null, 2))

const bad = (res, msg, code = 400) => res.status(code).json({ error: msg })

function validarProducto(b) {
  const nombre = String(b.nombre ?? '').trim()
  const precio = Number(b.precio)
  const disponible = Number(b.disponible)
  if (!nombre) return { error: 'Escribe el nombre del producto.' }
  if (!Number.isFinite(precio) || precio <= 0) return { error: 'El precio debe ser mayor que cero.' }
  if (!Number.isInteger(disponible) || disponible < 0) return { error: 'La cantidad disponible debe ser un número entero, cero o mayor.' }
  return {
    valor: {
      nombre,
      categoria: String(b.categoria || 'Frutas'),
      emoji: String(b.emoji || '🌱'),
      precio,
      disponible,
      finca: String(b.finca || 'Finca La Esperanza'),
      municipio: String(b.municipio || 'La Mesa, Cundinamarca'),
    },
  }
}

export function createApp() {
  const app = express()
  app.use(cors())
  app.use(express.json())

  // ---- Productos
  app.get('/api/productos', (req, res) => {
    let { productos } = load()
    if (req.query.productorId) productos = productos.filter((p) => p.productorId === Number(req.query.productorId))
    res.json(productos)
  })
  app.get('/api/productos/:id', (req, res) => {
    const p = load().productos.find((x) => x.id === Number(req.params.id))
    return p ? res.json(p) : bad(res, 'Producto no encontrado.', 404)
  })
  app.post('/api/productos', (req, res) => {
    const { error, valor } = validarProducto(req.body)
    if (error) return bad(res, error)
    const db = load()
    const nuevo = { id: db.siguiente.producto++, productorId: Number(req.body.productorId) || 1, ...valor }
    db.productos.push(nuevo)
    save(db)
    res.status(201).json(nuevo)
  })
  app.put('/api/productos/:id', (req, res) => {
    const { error, valor } = validarProducto(req.body)
    if (error) return bad(res, error)
    const db = load()
    const i = db.productos.findIndex((x) => x.id === Number(req.params.id))
    if (i < 0) return bad(res, 'Producto no encontrado.', 404)
    db.productos[i] = { ...db.productos[i], ...valor }
    save(db)
    res.json(db.productos[i])
  })
  app.delete('/api/productos/:id', (req, res) => {
    const db = load()
    const id = Number(req.params.id)
    if (!db.productos.some((x) => x.id === id)) return bad(res, 'Producto no encontrado.', 404)
    db.productos = db.productos.filter((x) => x.id !== id)
    save(db)
    res.status(204).end()
  })

  // ---- Solicitudes
  app.get('/api/solicitudes', (req, res) => {
    let { solicitudes } = load()
    if (req.query.consumidorId) solicitudes = solicitudes.filter((s) => s.consumidorId === Number(req.query.consumidorId))
    if (req.query.productorId) solicitudes = solicitudes.filter((s) => s.productorId === Number(req.query.productorId))
    res.json([...solicitudes].sort((a, b) => b.id - a.id))
  })
  app.post('/api/solicitudes', (req, res) => {
    const db = load()
    const producto = db.productos.find((p) => p.id === Number(req.body.productoId))
    if (!producto) return bad(res, 'Producto no encontrado.', 404)
    const cantidad = Number(req.body.cantidad)
    if (!Number.isInteger(cantidad) || cantidad < 1) return bad(res, 'La cantidad debe ser de al menos 1 kilo.')
    if (producto.disponible === 0) return bad(res, 'Este producto no está disponible.')
    if (cantidad > producto.disponible) return bad(res, `Solo hay ${producto.disponible} kilos disponibles.`)
    const nueva = {
      id: db.siguiente.solicitud++,
      productoId: producto.id,
      productoNombre: producto.nombre,
      productorId: producto.productorId,
      consumidorId: Number(req.body.consumidorId) || 2,
      consumidorNombre: String(req.body.consumidorNombre || 'Consumidor'),
      cantidad,
      total: cantidad * producto.precio,
      estado: 'pendiente',
      fecha: new Date().toISOString(),
    }
    db.solicitudes.push(nueva)
    save(db)
    res.status(201).json(nueva)
  })
  app.patch('/api/solicitudes/:id', (req, res) => {
    const db = load()
    const s = db.solicitudes.find((x) => x.id === Number(req.params.id))
    if (!s) return bad(res, 'Solicitud no encontrada.', 404)
    const estado = req.body.estado
    if (!['aceptada', 'rechazada'].includes(estado)) return bad(res, 'Estado no válido.')
    if (s.estado !== 'pendiente') return bad(res, 'Esta solicitud ya fue respondida.', 409)
    if (estado === 'aceptada') {
      const p = db.productos.find((x) => x.id === s.productoId)
      if (!p || p.disponible < s.cantidad) {
        return bad(res, `No hay suficiente producto: pidieron ${s.cantidad} kilos y hay ${p ? p.disponible : 0} disponibles.`, 409)
      }
      p.disponible -= s.cantidad
    }
    s.estado = estado
    save(db)
    res.json(s)
  })

  return app
}
