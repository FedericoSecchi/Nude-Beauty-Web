import Link from 'next/link';
import { formatARS } from '@/lib/format';
import { urls } from '@/lib/urls';
import { getAjustesTienda } from '@/lib/catalogo';
import { precioConTransferencia } from '@/lib/pricing';
import type { Producto } from '@/lib/types';

interface Props {
  producto: Producto;
  // Sin resumen: tarjeta compacta ("También te puede gustar").
  conResumen?: boolean;
  sizes?: string;
}

// Miniaturas de 480 y 768 px que genera scripts/miniaturas.mjs en el build.
export function miniatura(src: string, ancho: 480 | 768): string {
  return src.replace(/\.(webp|jpe?g|png)$/i, `-${ancho}w.webp`);
}

// Tarjeta del diseño 2026-12: foto 4:5 sobre fondo nude, nombre, una línea de resumen y precio con
// el precio por transferencia al lado. Toda la tarjeta es un link a la ficha.
export function ProductCard({
  producto: p,
  conResumen = true,
  sizes = '(max-width: 600px) 50vw, (max-width: 1024px) 33vw, 25vw',
}: Props) {
  const transferencia = precioConTransferencia(p.precio, getAjustesTienda());
  return (
    <li className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded bg-card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={miniatura(p.imagenes[0], 480)}
          srcSet={`${miniatura(p.imagenes[0], 480)} 480w, ${miniatura(p.imagenes[0], 768)} 768w, ${p.imagenes[0]} 1024w`}
          sizes={sizes}
          alt={p.nombre}
          width={480}
          height={600}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {!p.disponible ? (
          <span className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-[10px] uppercase tracking-[0.14em]">
            Sin stock por ahora
          </span>
        ) : null}
      </div>
      <h3 className="mt-3.5 text-[13px] font-normal leading-snug tracking-[0.03em] text-ink">
        <Link
          href={urls.producto(p.slug)}
          className="no-underline after:absolute after:inset-0 hover:no-underline"
        >
          {p.nombre}
        </Link>
      </h3>
      {conResumen ? <p className="mt-0.5 line-clamp-2 text-xs text-muted-ink">{p.resumen}</p> : null}
      <p className="mt-2 flex flex-wrap justify-between gap-x-2 text-[13px]">
        <span className="whitespace-nowrap">{formatARS(p.precio)}</span>
        {transferencia < p.precio ? (
          <small className="whitespace-nowrap text-xs text-terra-ink">
            {formatARS(transferencia)} con transferencia
          </small>
        ) : null}
      </p>
    </li>
  );
}
