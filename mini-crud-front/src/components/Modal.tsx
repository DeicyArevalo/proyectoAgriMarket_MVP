import type { ReactNode } from 'react'

export function Modal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="modal" style={{ display: 'flex' }} role="dialog" aria-modal="true" aria-labelledby="modal-titulo">
      <div className="dialog">
        <div className="tick" aria-hidden="true">✓</div>
        <h2 id="modal-titulo">{titulo}</h2>
        {children}
      </div>
    </div>
  )
}
