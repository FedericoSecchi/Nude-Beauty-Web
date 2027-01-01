'use client';

import { useEffect, useRef } from 'react';
import { urls } from '@/lib/urls';

// Las mismas categorías que la sección de la home (pedido de Soledad, 30-12-2026).
const categorias = [
  { href: `${urls.productos}#face`, label: 'facial' },
  { href: `${urls.productos}#body`, label: 'corporal' },
  { href: `${urls.productos}#sets`, label: 'kits y regalos' },
  { href: `${urls.productos}#accesorios`, label: 'accesorios' },
];

const secciones = [
  { href: urls.productos, label: 'Todos los productos' },
  { href: '/#rutina', label: 'Rutinas' },
  { href: '/#activos', label: 'Ingredientes' },
  { href: '/#faq', label: 'FAQs' },
];

// Menú mobile a pantalla completa, igual al de la home (coti/coti.css, .menu). Abre y cierra sin
// JavaScript por ser <details>; el script solo suma Escape y cerrar al tocar un link de la misma página.
export function MenuMovil() {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const cerrar = () => ref.current?.removeAttribute('open');
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !ref.current?.open) return;
      cerrar();
      ref.current.querySelector('summary')?.focus();
    };
    document.addEventListener('keydown', tecla);
    window.addEventListener('pageshow', cerrar);
    return () => {
      document.removeEventListener('keydown', tecla);
      window.removeEventListener('pageshow', cerrar);
    };
  }, []);

  return (
    <details ref={ref} className="menu-movil group min-[861px]:hidden">
      <summary
        aria-label="Menú"
        className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full [&::-webkit-details-marker]:hidden"
      >
        <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
          <path d="M3 7h18M3 12h18M3 17h18" className="group-open:hidden" />
          <path d="m5 5 14 14M19 5 5 19" className="hidden group-open:block" />
        </svg>
      </summary>
      <nav
        aria-label="Menú"
        className="menu-panel"
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) ref.current?.removeAttribute('open');
        }}
      >
        <ul className="menu-l">
          {categorias.map((i) => (
            <li key={i.href}>
              <a href={i.href}>{i.label}</a>
            </li>
          ))}
        </ul>
        <ul className="menu-s">
          {secciones.map((i) => (
            <li key={i.href}>
              <a href={i.href}>{i.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </details>
  );
}
