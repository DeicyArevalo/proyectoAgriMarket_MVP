import { describe, expect, it } from 'vitest'
import { calcularTotal, formatCOP, validarCantidad } from '../utils/format'

describe('calcularTotal', () => {
  it('5 kilos de banano a $2.800 suman $14.000', () => {
    expect(calcularTotal(5, 2800)).toBe(14000)
  })
  it('150 kilos a $2.800 suman $420.000', () => {
    expect(calcularTotal(150, 2800)).toBe(420000)
  })
})
describe('validarCantidad', () => {
  it('acepta una cantidad dentro del inventario', () => {
    expect(validarCantidad(5, 120)).toBeNull()
  })
  it('rechaza cero y decimales', () => {
    expect(validarCantidad(0, 120)).not.toBeNull()
    expect(validarCantidad(2.5, 120)).not.toBeNull()
  })
  it('rechaza una cantidad mayor a la disponible', () => {
    expect(validarCantidad(150, 120)).toBe('Solo hay 120 kilos disponibles.')
  })
})
describe('formatCOP', () => {
  it('usa punto como separador de miles', () => {
    expect(formatCOP(14000)).toMatch(/^\$14[. ]000$/)
  })
})
