import type { EstadoSolicitud } from '../types'

const MAPA: Record<EstadoSolicitud, { clase: string; icono: string; texto: string }> = {
  pendiente: { clase: 'badge-pend', icono: '⏳', texto: 'Pendiente' },
  aceptada: { clase: 'badge-ok', icono: '✓', texto: 'Aceptada' },
  rechazada: { clase: 'badge-no', icono: '✕', texto: 'Rechazada' },
}

// El estado siempre lleva ícono y texto, no solo color.
export function EstadoBadge({ estado }: { estado: EstadoSolicitud }) {
  const m = MAPA[estado]
  return (
    <span className={`badge ${m.clase}`}>
      <span aria-hidden="true">{m.icono}</span>
      {m.texto}
    </span>
  )
}
