import { useState } from "react";

export function slugProducto(nombre: string) {
  return nombre
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .split(/\s+/)[0]
    .replace(/[^a-z0-9]/g, "");
}

interface Props {
  src: string;
  alt: string;
  fallback: string;
  className?: string;
}

export function Foto({ src, alt, fallback, className = "" }: Props) {
  const [falla, setFalla] = useState(false);
  if (falla) {
    return (
      <div className={`photo ${className}`} aria-hidden="true">
        {fallback}
      </div>
    );
  }
  return (
    <div className={`photo ${className}`}>
      <img src={src} alt={alt} loading="lazy" onError={() => setFalla(true)} />
    </div>
  );
}
