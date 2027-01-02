'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { urls } from '@/lib/urls';
import { formatARS } from '@/lib/format';
import { CantidadInput } from '@/components/CantidadInput';
import { StickyCta } from '@/components/StickyCta';
import { eventoEcommerce, itemGA } from '@/lib/analytics';

interface Props {
  slug: string;
  nombre: string;
  precio: number;
  /** Tonos a elegir (ej. gloss). Vacío = sin selector. */
  variantes?: string[];
}

const KEY = 'nude.carrito.v1';

interface CartItem {
  slug: string;
  cantidad: number;
  nombre: string;
  precio: number;
  variante?: string;
}

function readCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (it) => it && typeof it.slug === 'string' && Number.isFinite(it.cantidad),
    );
  } catch {
    return [];
  }
}

function writeCart(items: CartItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('nude:cart'));
  } catch {
    // storage lleno o denegado: igual se avisa al usuario
  }
}

export function AddToCart({ slug, nombre, precio, variantes = [] }: Props) {
  const [cantidad, setCantidad] = useState(1);
  const [variante, setVariante] = useState<string | null>(null);
  const [faltaTono, setFaltaTono] = useState(false);
  const [agregado, setAgregado] = useState(false);
  const [ctaFuera, setCtaFuera] = useState(false);
  const ctaRef = useRef<HTMLDivElement>(null);

  // La barra fija aparece cuando el CTA principal no se ve (scrolleaste más abajo o más arriba).
  useEffect(() => {
    const el = ctaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(([entry]) => setCtaFuera(!entry.isIntersecting));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const agregar = () => {
    // Con tonos, hay que elegir uno antes de agregar (el servidor también lo exige).
    if (variantes.length > 0 && !variante) {
      setFaltaTono(true);
      ctaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const v = variantes.length > 0 && variante ? variante : undefined;
    const items = readCart();
    const existente = items.find((i) => i.slug === slug && (i.variante ?? undefined) === v);
    if (existente) {
      existente.cantidad = Math.min(20, existente.cantidad + cantidad);
    } else {
      items.push({ slug, cantidad, nombre, precio, ...(v ? { variante: v } : {}) });
    }
    writeCart(items);
    setAgregado(true);
    // add_to_cart: el mismo handler sirve al botón de la ficha y al de la barra fija.
    eventoEcommerce('add_to_cart', precio * cantidad, [
      itemGA({ slug, nombre, precio, cantidad, variante: v }),
    ]);
  };

  // Si tocaron sin elegir tono, el mismo botón lo dice: el aviso de arriba solo pasaba desapercibido y
  // parecía que el botón no andaba.
  const textoBoton = faltaTono ? 'Elegí un tono' : 'Agregá al carrito';

  return (
    <div>
      {variantes.length > 0 ? (
        <fieldset className="mb-3 md:mb-4">
          <legend className="text-sm font-medium text-charcoal">
            {variante ? `Tono: ${variante}` : 'Elegí un tono'}
          </legend>
          <div className="mt-1.5 -mx-1 flex gap-2 overflow-x-auto px-1 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {variantes.map((t) => (
              <label key={t} className="relative shrink-0 cursor-pointer">
                <input
                  type="radio"
                  name="tono"
                  value={t}
                  checked={variante === t}
                  onChange={() => {
                    setVariante(t);
                    setFaltaTono(false);
                    setAgregado(false);
                  }}
                  className="peer sr-only"
                />
                <span className="inline-block rounded-full border border-border bg-card px-3 py-1 text-sm whitespace-nowrap peer-checked:border-charcoal peer-checked:bg-charcoal peer-checked:text-bg peer-focus-visible:ring-2 peer-focus-visible:ring-charcoal">
                  {t}
                </span>
              </label>
            ))}
          </div>
          {faltaTono ? (
            <p role="alert" className="mt-2 text-sm font-medium text-terra-ink">
              Elegí un tono para agregarlo al carrito.
            </p>
          ) : null}
        </fieldset>
      ) : null}
      <div ref={ctaRef} data-testid="cta-principal" className="flex items-center gap-3">
        <label htmlFor="cantidad" className="sr-only">
          Cantidad
        </label>
        <CantidadInput id="cantidad" valor={cantidad} onCambio={setCantidad} />
        <button type="button" onClick={agregar} className="btn-primary flex-1">
          {textoBoton}
        </button>
      </div>
      {agregado ? (
        <p className="mt-2 text-sm">
          Agregado al carrito. <Link href={urls.carrito} className="link-ghost">Ir al carrito →</Link>
        </p>
      ) : null}
      <StickyCta
        visible={ctaFuera}
        precio={formatARS(precio)}
        nombre={nombre}
        agregado={agregado}
        textoBoton={textoBoton}
        onAgregar={agregar}
      />
    </div>
  );
}
