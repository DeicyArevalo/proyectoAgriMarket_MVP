import { Link } from "react-router-dom";
import type { Producto } from "../types";
import { formatCOP } from "../utils/format";
import { Foto, slugProducto } from "./Foto";

export function ProductCard({ producto: p }: { producto: Producto }) {
  const ok = p.disponible > 0;
  return (
    <Link className={`product${ok ? "" : " off"}`} to={`/producto/${p.id}`}>
      <Foto
        src={`/img/productos/${slugProducto(p.nombre)}.jpg`}
        alt={p.nombre}
        fallback={p.emoji}
      />
      <div className="info">
        <h3>{p.nombre}</h3>
        <span className="price">{formatCOP(p.precio)} / kilo</span>
        <span className="muted">
          {p.finca} · {p.municipio}
        </span>
        {ok ? (
          <span className="badge badge-ok">Disponible</span>
        ) : (
          <span className="badge badge-no">No disponible</span>
        )}
      </div>
    </Link>
  );
}
