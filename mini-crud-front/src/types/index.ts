export type Rol = 'consumidor' | 'productor'
export type EstadoSolicitud = 'pendiente' | 'aceptada' | 'rechazada'

export interface Producto {
  id: number
  productorId: number
  nombre: string
  categoria: string
  emoji: string
  precio: number
  disponible: number
  finca: string
  municipio: string
}
export type ProductoForm = Omit<Producto, 'id' | 'productorId'>

export interface Solicitud {
  id: number
  productoId: number
  productoNombre: string
  productorId: number
  consumidorId: number
  consumidorNombre: string
  cantidad: number
  total: number
  estado: EstadoSolicitud
  fecha: string
}
