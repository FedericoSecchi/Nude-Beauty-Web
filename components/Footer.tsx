import Link from 'next/link';
import { site } from '@/lib/site';
import { urls } from '@/lib/urls';
import { waLink, waMessages } from '@/lib/whatsapp';
import { Logo } from './Logo';

const titulo = 'mb-4 text-[10px] font-medium uppercase tracking-[0.3em] text-muted-ink';
const link = 'no-underline hover:underline';

export function Footer() {
  return (
    <footer className="relative z-20 bg-white pb-7 pt-[72px] text-[13px]">
      <div className="container">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Link href={urls.home} aria-label="NUDE Cosmética Clean, inicio" className="mb-4 inline-block text-[#80634F]">
              <Logo className="block h-[34px] w-auto" />
            </Link>
            <p className="max-w-[30ch] text-muted-ink">
              Cosmética clean, cool &amp; smart. Fórmulas libres de sustancias potencialmente tóxicas, con
              bases naturales y activos biotecnológicos. Envíos a todo el país.
            </p>
          </div>
          <div>
            <h2 className={titulo}>Explorá</h2>
            <ul className="grid gap-2">
              <li><Link href={urls.productos} className={link}>Productos</Link></li>
              <li><Link href="/#rutina" className={link}>Rutinas</Link></li>
              <li><Link href="/#activos" className={link}>Ingredientes</Link></li>
              <li><Link href="/#faq" className={link}>FAQs</Link></li>
              <li><Link href={`${urls.productos}#sets`} className={link}>Kits y regalos</Link></li>
              <li><Link href="/#nosotras" className={link}>Nosotras</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={titulo}>Ayuda</h2>
            <ul className="grid gap-2">
              <li><Link href={urls.cambios} className={link}>Cambios y devoluciones</Link></li>
              <li><Link href={urls.terminos} className={link}>Términos y condiciones</Link></li>
              <li><Link href={urls.privacidad} className={link}>Política de privacidad</Link></li>
              <li><Link href={urls.arrepentimiento} className={link}>Botón de arrepentimiento</Link></li>
            </ul>
          </div>
          <div className="col-span-2 md:col-span-1">
            <h2 className={titulo}>Hablamos por acá</h2>
            <ul className="grid gap-2">
              <li>
                <a
                  data-wa-ubicacion="footer"
                  href={waLink(waMessages.generica)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={link}
                >
                  WhatsApp +54 9 351 703-3348
                </a>
              </li>
              <li>
                <a href={`mailto:${site.contact.email}`} className={link}>
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a href={site.contact.instagramUrl} target="_blank" rel="noopener noreferrer" className={link}>
                  @{site.contact.instagram}
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap justify-between gap-4 border-t border-line pt-5 text-xs text-muted-ink">
          {/* Pie legal exacto del diseño de Coti. Saca el CUIT que pidió Soledad (pendiente, ver PR). */}
          <span>
            © 2026 NUDE Cosmética Clean. · Diseñado y desarrollado por{' '}
            <a href="https://somoskosmos.com/" target="_blank" rel="noopener" className="underline-offset-[3px]">
              Somos Kosmos
            </a>
          </span>
          <span>
            Mendiolaza, Córdoba ·{' '}
            <a
              href={site.legal.defensaConsumidorUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline-offset-[3px]"
            >
              Defensa de las y los consumidores
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
