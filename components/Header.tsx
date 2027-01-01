import { urls } from '@/lib/urls';
import { Logo } from './Logo';
import { CartCount } from './CartCount';
import { BarClose } from './BarClose';
import { MenuMovil } from './MenuMovil';

const nav = [
  { href: urls.productos, label: 'Productos' },
  { href: '/#rutina', label: 'Rutinas' },
  { href: '/#activos', label: 'Ingredientes' },
  { href: '/#faq', label: 'FAQs' },
];

// Header de vidrio, fijo arriba: barra de avisos + navegación · logo centrado · carrito.
// En mobile el menú es un <details> (funciona sin JavaScript), ver MenuMovil.tsx.
export function Header() {
  return (
    <header id="hdr" className="hdr-glass fixed inset-x-0 top-0 z-[80] text-ink">
      {/* Texto exacto del diseño de Coti. Ojo: "3 cuotas" se muestra aunque Mercado Pago esté apagado
          (pendiente de revisar con Fede, ver PR). */}
      <div className="hdr-bar relative bg-peach/55 py-[9px] text-[10px] min-[861px]:text-[12px] leading-4 tracking-[0.08em]">
        <div className="loop">
          <div className="loop-t">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} aria-hidden={i > 0 || undefined}>
                20% off pagando con transferencia · 3 cuotas sin interés · Envíos a todo el país
              </span>
            ))}
          </div>
        </div>
        <BarClose />
      </div>
      <div className="container grid h-16 grid-cols-[auto_1fr_auto] items-center min-[861px]:h-[76px] min-[861px]:grid-cols-[1fr_auto_1fr]">
        <nav aria-label="Principal" className="hidden min-[861px]:block">
          <ul className="flex gap-[30px]">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="nav-link">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <MenuMovil />

        <a
          href={urls.home}
          aria-label="NUDE Cosmética Clean, inicio"
          className="justify-self-center text-[#80634F] no-underline hover:no-underline"
        >
          <Logo className="block h-[26px] w-auto min-[861px]:h-7" />
        </a>

        <div className="flex justify-end gap-1">
          {/* La lupa y «Mi cuenta» del diseño no hacían nada: las sacó Coti (2027-01-01). */}
          <a
            href={urls.carrito}
            aria-label="Ver carrito"
            className="relative grid h-11 w-11 place-items-center rounded-full no-underline hover:bg-white/15 hover:no-underline"
          >
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px] fill-none stroke-current" strokeWidth={1.4} aria-hidden="true">
              <path d="M5 8h14l-1.2 12H6.2z" />
              <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
            </svg>
            <CartCount />
          </a>
        </div>
      </div>
    </header>
  );
}
