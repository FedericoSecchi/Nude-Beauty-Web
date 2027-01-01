'use client';

import { useState } from 'react';

interface Props {
  id: string;
  valor: number;
  onCambio: (cantidad: number) => void;
}

// Cantidad de 1 a 20. Mientras se escribe, el campo puede quedar vacío sin cambiar la cantidad: en el
// celular se borra el 1 antes de poner el 2. Al salir vacío (o en 0), vuelve a la última cantidad válida.
export function CantidadInput({ id, valor, onCambio }: Props) {
  const [borrador, setBorrador] = useState<string | null>(null);

  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={1}
      max={20}
      value={borrador ?? valor}
      onChange={(e) => {
        const n = Math.floor(Number(e.target.value));
        if (n >= 1) {
          setBorrador(null);
          onCambio(Math.min(20, n));
        } else {
          setBorrador(e.target.value);
        }
      }}
      onBlur={() => setBorrador(null)}
      className="w-16 rounded border border-border bg-card px-3 py-2 text-center"
    />
  );
}
