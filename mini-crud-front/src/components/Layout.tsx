import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useSession } from '../hooks/useSession'

const Logo = () => (
  <Link className="logo" to="/">
    <span className="logo-mark" aria-hidden="true">🌱</span>AgriMarket
  </Link>
)

const ITEMS_CONSUMIDOR = [
  { to: '/catalogo', texto: 'Inicio', icono: '🏠' },
  { to: '/historial', texto: 'Mis solicitudes', icono: '📋' },
]
const ITEMS_PRODUCTOR = [
  { to: '/panel', texto: 'Panel', icono: '📊' },
  { to: '/publicar', texto: 'Publicar producto', icono: '➕' },
  { to: '/solicitudes', texto: 'Solicitudes', icono: '📥' },
]

function BottomNav({ items }: { items: typeof ITEMS_CONSUMIDOR }) {
  return (
    <nav className="bottomnav" aria-label="Principal">
      {items.map((i) => (
        <NavLink key={i.to} to={i.to} end>
          <span className="ico" aria-hidden="true">{i.icono}</span>{i.texto}
        </NavLink>
      ))}
    </nav>
  )
}

export function ConsumidorLayout({ children }: { children: ReactNode }) {
  const { usuario, salir } = useSession()
  const navigate = useNavigate()
  return (
    <>
      <header className="topbar">
        <Logo />
        <nav aria-label="Principal">
          {ITEMS_CONSUMIDOR.map((i) => <NavLink key={i.to} to={i.to} end>{i.texto}</NavLink>)}
        </nav>
        <span className="user">
          <span className="avatar">{usuario?.iniciales}</span>{usuario?.nombre}
          <button className="link-btn" onClick={() => { salir(); navigate('/') }}>Salir</button>
        </span>
      </header>
      <main className="container">{children}</main>
      <BottomNav items={ITEMS_CONSUMIDOR} />
    </>
  )
}

export function ProductorLayout({ children }: { children: ReactNode }) {
  const { usuario, salir } = useSession()
  const navigate = useNavigate()
  return (
    <>
      <div className="app">
        <aside className="sidebar">
          <div>
            <Logo />
            <nav aria-label="Principal">
              {ITEMS_PRODUCTOR.map((i) => (
                <NavLink key={i.to} to={i.to} end>
                  <span aria-hidden="true">{i.icono}</span>{i.texto}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="row" style={{ justifyContent: 'flex-start' }}>
            <span className="avatar">{usuario?.iniciales}</span>
            <div>
              <strong>{usuario?.nombre}</strong><br />
              <button className="link-btn" onClick={() => { salir(); navigate('/') }}>Cerrar sesión</button>
            </div>
          </div>
        </aside>
        <main className="main">{children}</main>
      </div>
      <BottomNav items={ITEMS_PRODUCTOR} />
    </>
  )
}
