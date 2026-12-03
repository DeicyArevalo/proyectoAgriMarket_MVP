import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SessionProvider, useSession } from './hooks/useSession'
import type { Rol } from './types'
import Catalogo from './pages/Catalogo'
import Detalle from './pages/Detalle'
import Historial from './pages/Historial'
import Login from './pages/Login'
import Panel from './pages/Panel'
import Publicar from './pages/Publicar'
import Solicitudes from './pages/Solicitudes'

function Protegida({ rol, children }: { rol: Rol; children: ReactElement }) {
  const { usuario } = useSession()
  return usuario?.rol === rol ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/catalogo" element={<Protegida rol="consumidor"><Catalogo /></Protegida>} />
          <Route path="/producto/:id" element={<Protegida rol="consumidor"><Detalle /></Protegida>} />
          <Route path="/historial" element={<Protegida rol="consumidor"><Historial /></Protegida>} />
          <Route path="/panel" element={<Protegida rol="productor"><Panel /></Protegida>} />
          <Route path="/publicar" element={<Protegida rol="productor"><Publicar /></Protegida>} />
          <Route path="/publicar/:id" element={<Protegida rol="productor"><Publicar /></Protegida>} />
          <Route path="/solicitudes" element={<Protegida rol="productor"><Solicitudes /></Protegida>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  )
}
