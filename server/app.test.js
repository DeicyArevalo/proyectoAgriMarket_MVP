import test from 'node:test'
import assert from 'node:assert/strict'
import { copyFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const tmp = mkdtempSync(path.join(tmpdir(), 'agri-'))
copyFileSync(path.join(here, 'data', 'db.json'), path.join(tmp, 'db.json'))
process.env.AGRI_DB = path.join(tmp, 'db.json')
const { createApp } = await import('./app.js')

const server = createApp().listen(0)
const base = `http://localhost:${server.address().port}/api`
const j = (url, opts = {}) =>
  fetch(base + url, { headers: { 'Content-Type': 'application/json' }, ...opts }).then(async (r) => ({ status: r.status, body: r.status === 204 ? null : await r.json() }))

test('crea una solicitud con el total calculado', async () => {
  const r = await j('/solicitudes', { method: 'POST', body: JSON.stringify({ productoId: 1, cantidad: 5, consumidorId: 2, consumidorNombre: 'Tatiana Torres' }) })
  assert.equal(r.status, 201)
  assert.equal(r.body.total, 14000)
  assert.equal(r.body.estado, 'pendiente')
})
test('rechaza una cantidad mayor a la disponible', async () => {
  const r = await j('/solicitudes', { method: 'POST', body: JSON.stringify({ productoId: 1, cantidad: 150 }) })
  assert.equal(r.status, 400)
  assert.match(r.body.error, /120 kilos/)
})
test('al aceptar una solicitud se descuenta el inventario', async () => {
  const antes = (await j('/productos/1')).body.disponible
  const s = (await j('/solicitudes', { method: 'POST', body: JSON.stringify({ productoId: 1, cantidad: 10 }) })).body
  const r = await j(`/solicitudes/${s.id}`, { method: 'PATCH', body: JSON.stringify({ estado: 'aceptada' }) })
  assert.equal(r.status, 200)
  assert.equal((await j('/productos/1')).body.disponible, antes - 10)
  const otra = await j(`/solicitudes/${s.id}`, { method: 'PATCH', body: JSON.stringify({ estado: 'rechazada' }) })
  assert.equal(otra.status, 409)
})
test('CRUD de productos', async () => {
  const c = await j('/productos', { method: 'POST', body: JSON.stringify({ nombre: 'Yuca', precio: 2000, disponible: 30 }) })
  assert.equal(c.status, 201)
  const u = await j(`/productos/${c.body.id}`, { method: 'PUT', body: JSON.stringify({ nombre: 'Yuca', precio: 2200, disponible: 25 }) })
  assert.equal(u.body.precio, 2200)
  assert.equal((await j(`/productos/${c.body.id}`, { method: 'DELETE' })).status, 204)
  assert.equal((await j('/productos', { method: 'POST', body: JSON.stringify({ nombre: '', precio: 1, disponible: 1 }) })).status, 400)
})
test.after(() => server.close())
