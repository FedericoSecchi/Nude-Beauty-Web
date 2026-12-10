import Link from 'next/link';
import { urls } from '@/lib/urls';
import { Logo } from './Logo';
import { CartCount } from './CartCount';
import { BarClose } from './BarClose';

const nav = [
  { href: urls.productos, label: 'Productos' },
  { href: '/#rutina', label: 'Rutinas' },
  { href: '/#activos', label: 'Ingredientes' },
  { href: '/#faq', label: 'FAQs' },
];

// Header de vidrio, fijo arriba: barra de avisos + navegación · logo centrado · carrito.
// En mobile el menú es un <details> (funciona sin JavaScript).
export function Header() {
  return (
    <header id="hdr" className="hdr-glass fixed inset-x-0 top-0 z-[80] text-ink">
      {/* Texto exacto del diseño de Coti. Ojo: "3 cuotas" se muestra aunque Mercado Pago esté apagado
          (pendiente de revisar con Fede, ver PR). */}
      <div className="hdr-bar relative bg-peach/55 px-12 py-[9px] text-center text-[11px] leading-4 tracking-[0.08em]">
        20% off pagando con transferencia · 3 cuotas sin interés · Envíos a todo el país <BarClose />
      </div>
      <div className="container grid h-16 grid-cols-[auto_1fr_auto] items-center min-[861px]:h-[76px] min-[861px]:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Principal" className="hidden min-[861px]:block">
          <ul className="flex gap-[30px]">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="nav-link">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <details className="group relative min-[861px]:hidden">
          <summary
            aria-label="Abrir menú"
            className="grid h-11 w-11 cursor-pointer list-none place-items-center rounded-full [&::-webkit-details-marker]:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
              <path d="M3 7h18M3 12h18M3 17h18" className="group-open:hidden" />
              <path d="m5 5 14 14M19 5 5 19" className="hidden group-open:block" />
            </svg>
          </summary>
          <nav
            aria-label="Menú"
            className="absolute left-0 top-full mt-2 w-60 rounded-2xl border border-white/60 bg-white/95 p-3 shadow-soft backdrop-blur"
          >
            <ul className="grid">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="nav-link block rounded-lg px-3 py-3 hover:bg-card hover:opacity-100">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>

        <Link
          href={urls.home}
          aria-label="NUDE Cosmética Clean, inicio"
          className="justify-self-center text-[#80634F] no-underline hover:no-underline"
        >
          <Logo className="block h-[26px] w-auto min-[861px]:h-7" />
        </Link>

        <div className="flex justify-end gap-1">
          {/* Buscar y Mi cuenta: están en el diseño pero todavía no hacen nada (pendiente, ver PR). */}
          <button type="button" aria-label="Buscar" className="relative grid h-11 w-11 place-items-center rounded-full border-0 bg-transparent hover:bg-white/15">
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5" />
            </svg>
          </button>
          <button type="button" aria-label="Mi cuenta" className="relative grid h-11 w-11 place-items-center rounded-full border-0 bg-transparent hover:bg-white/15">
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4.5 20.5c1.2-4 4-6 7.5-6s6.3 2 7.5 6" />
            </svg>
          </button>
          <Link
            href={urls.carrito}
            aria-label="Ver carrito"
            className="relative grid h-11 w-11 place-items-center rounded-full no-underline hover:bg-white/15 hover:no-underline"
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
              <path d="M5 8h14l-1.2 12H6.2z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <CartCount />
          </Link>
        </div>
      </div>
    </header>
  );
}
