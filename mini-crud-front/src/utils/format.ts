export const formatCOP = (n: number) => '$' + new Intl.NumberFormat('es-CO').format(n)

export const calcularTotal = (cantidad: number, precio: number) => (Number.isFinite(cantidad) ? cantidad * precio : 0)

/** Devuelve el mensaje de error de la cantidad pedida, o null si es válida. */
export function validarCantidad(cantidad: number, disponible: number): string | null {
  if (!Number.isInteger(cantidad) || cantidad < 1) return 'Ingresa al menos 1 kilo.'
  if (cantidad > disponible) return `Solo hay ${disponible} kilos disponibles.`
  return null
}
