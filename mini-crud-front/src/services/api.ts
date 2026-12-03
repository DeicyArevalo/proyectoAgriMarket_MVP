import type { Producto, ProductoForm, Solicitud } from '../types'

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  let res: Response
  try {
    res = await fetch('/api' + url, { headers: { 'Content-Type': 'application/json' }, ...options })
  } catch {
    throw new Error('No se pudo conectar con el servidor. Revisa que esté encendido.')
  }
  if (res.status === 204) return undefined as T
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data.error ?? 'Ocurrió un error inesperado.')
  return data as T
}
const body = (data: unknown) => JSON.stringify(data)

export const productosService = {
  listar: () => request<Producto[]>('/productos'),
  obtener: (id: number) => request<Producto>(`/productos/${id}`),
  crear: (p: ProductoForm, productorId: number) => request<Producto>('/productos', { method: 'POST', body: body({ ...p, productorId }) }),
  actualizar: (id: number, p: ProductoForm) => request<Producto>(`/productos/${id}`, { method: 'PUT', body: body(p) }),
  eliminar: (id: number) => request<void>(`/productos/${id}`, { method: 'DELETE' }),
}

export const solicitudesService = {
  listar: (filtro: { consumidorId?: number; productorId?: number }) => {
    const q = new URLSearchParams(Object.entries(filtro).map(([k, v]) => [k, String(v)]))
    return request<Solicitud[]>('/solicitudes?' + q.toString())
  },
  crear: (data: { productoId: number; cantidad: number; consumidorId: number; consumidorNombre: string }) =>
    request<Solicitud>('/solicitudes', { method: 'POST', body: body(data) }),
  responder: (id: number, estado: 'aceptada' | 'rechazada') =>
    request<Solicitud>(`/solicitudes/${id}`, { method: 'PATCH', body: body({ estado }) }),
}
