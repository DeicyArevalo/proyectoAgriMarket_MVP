import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Rol } from '../types'

export interface Usuario {
  id: number
  nombre: string
  rol: Rol
  iniciales: string
  telefono: string
}
// Usuarios de ejemplo (las personas del proyecto). El MVP no tiene autenticación real.
export const USUARIOS: Record<Rol, Usuario> = {
  productor: { id: 1, nombre: 'Manuel Gómez', rol: 'productor', iniciales: 'MG', telefono: '300 123 4567' },
  consumidor: { id: 2, nombre: 'Tatiana Torres', rol: 'consumidor', iniciales: 'TT', telefono: '311 987 6543' },
}

interface Ctx {
  usuario: Usuario | null
  entrar: (rol: Rol) => void
  salir: () => void
}
const SessionContext = createContext<Ctx | null>(null)
const KEY = 'agrimarket-rol'

function rolGuardado(): Rol | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'productor' || v === 'consumidor' ? v : null
  } catch {
    return null
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [rol, setRol] = useState<Rol | null>(rolGuardado)
  const entrar = (r: Rol) => {
    setRol(r)
    try { localStorage.setItem(KEY, r) } catch { /* sin almacenamiento */ }
  }
  const salir = () => {
    setRol(null)
    try { localStorage.removeItem(KEY) } catch { /* sin almacenamiento */ }
  }
  return <SessionContext.Provider value={{ usuario: rol ? USUARIOS[rol] : null, entrar, salir }}>{children}</SessionContext.Provider>
}

export function useSession() {
  const ctx = useContext(SessionContext)
  if (!ctx) throw new Error('useSession debe usarse dentro de SessionProvider')
  return ctx
}
