'use client';

// La × de la barra de avisos, como en el diseño de Coti: saca la barra hasta recargar.
export function BarClose() {
  return (
    <button
      id="barClose"
      type="button"
      aria-label="Cerrar aviso"
      onClick={(e) => e.currentTarget.parentElement?.remove()}
      className="absolute right-2 top-1/2 h-9 w-11 -translate-y-1/2 border-0 bg-transparent text-lg"
    >
      ×
    </button>
  );
}
