import { Navigate, useNavigate } from "react-router-dom";
import { useSession } from "../hooks/useSession";
import type { Rol } from "../types";
import { Foto } from "../components/Foto";

export default function Login() {
  const { usuario, entrar } = useSession();
  const navigate = useNavigate();
  if (usuario)
    return (
      <Navigate
        to={usuario.rol === "productor" ? "/panel" : "/catalogo"}
        replace
      />
    );

  const ir = (rol: Rol) => {
    entrar(rol);
    navigate(rol === "productor" ? "/panel" : "/catalogo");
  };
  return (
    <div className="auth">
      <aside className="auth-hero">
        <span className="logo">
          <span className="logo-mark" aria-hidden="true">
            🌱
          </span>
          AgriMarket
        </span>
        <div>
          <h1>Del campo a tu mesa, sin intermediarios</h1>
          <p>Conectamos a productores y consumidores de Cundinamarca.</p>
          <Foto
            src="/img/login-hero.jpg"
            alt="Banano recién cosechado"
            fallback="🥭🍌☕"
          />
        </div>
        <p>© 2026 AgriMarket</p>
      </aside>
      <main className="auth-form">
        <div className="box">
          <h1>Bienvenido</h1>
          <p className="muted" style={{ marginBottom: 24 }}>
            Elige cómo quieres entrar para probar el MVP.
          </p>
          <div className="role-btns">
            <button
              className="btn btn-primary btn-block"
              onClick={() => ir("consumidor")}
            >
              Entrar como consumidor
            </button>
            <button
              className="btn btn-secondary btn-block"
              onClick={() => ir("productor")}
            >
              Entrar como productor
            </button>
          </div>
          <p className="hint muted" style={{ marginTop: 16 }}>
            Versión de demostración: aún no hay inicio de sesión con contraseña.
          </p>
        </div>
      </main>
    </div>
  );
}
