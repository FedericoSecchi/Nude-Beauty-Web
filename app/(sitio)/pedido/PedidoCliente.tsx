'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { urls } from '@/lib/urls';
import { formatARS } from '@/lib/format';
import { waLink, waMessages } from '@/lib/whatsapp';
import { eventoEcommerce, itemGA } from '@/lib/analytics';

// Flag de build de Mercado Pago (next.config.mjs). Va en cada archivo, no importado: así el
// minificador borra del bundle los textos de MP cuando está apagado.
const mpHabilitado = process.env.NEXT_PUBLIC_MP_HABILITADO === '1';

interface PedidoPublico {
  id: string;
  estado: string;
  medio: 'mercadopago' | 'transferencia';
  items: { slug: string; nombre: string; cantidad: number; precioUnitario: number; variante?: string }[];
  subtotal: number;
  descuentos: { motivo: string; monto: number }[];
  envio: number;
  total: number;
  reservaHoras?: number;
  alias?: string | null;
  cbu?: string | null;
  titular?: string | null;
  // direccionRetiro: solo en pedidos con retiro (la manda estado-pedido; no está en el sitio).
  entrega: { modo: 'envio' | 'retiro'; zona: string; direccionRetiro?: string; envioGratis?: boolean };
  creado: string;
}

const PURCHASE_KEY = 'nude.purchase.v1';

function yaContado(id: string): boolean {
  try {
    return localStorage.getItem(`${PURCHASE_KEY}:${id}`) === '1' || sessionStorage.getItem(`${PURCHASE_KEY}:${id}`) === '1';
  } catch {
    return false;
  }
}

function marcarContado(id: string) {
  try {
    localStorage.setItem(`${PURCHASE_KEY}:${id}`, '1');
  } catch {
    /* storage denegado: GA4 igual deduplica por transaction_id */
  }
}

export function PedidoCliente() {
  const [id, setId] = useState<string | null>(null);
  const [estado, setEstado] = useState<PedidoPublico | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const paramId = url.searchParams.get('id');
    setId(paramId);
    if (!paramId) {
      setCargando(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch(`/.netlify/functions/estado-pedido?id=${encodeURIComponent(paramId)}`);
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error || `HTTP ${res.status}`);
        }
        const data = (await res.json()) as PedidoPublico;
        setEstado(data);
        // GA4 purchase: una sola vez por pedido, cuando queda pagado o esperando transferencia. La marca
        // va en localStorage (no sessionStorage): recargar o abrir el link en otra pestaña no lo
        // vuelve a contar. Sin gtag no se marca, así un build sin GA no "gasta" el evento.
        const esFinal = data.estado === 'pagado' || data.estado === 'pendiente_transferencia';
        if (esFinal && 'gtag' in window && !yaContado(paramId)) {
          eventoEcommerce(
            'purchase',
            data.total,
            data.items.map((it) =>
              itemGA({ slug: it.slug, nombre: it.nombre, precio: it.precioUnitario, cantidad: it.cantidad, variante: it.variante }),
            ),
            { transaction_id: paramId, shipping: data.envio },
          );
          marcarContado(paramId);
        }
      } catch (err) {
        setError((err as Error).message);
      } finally {
        setCargando(false);
      }
    })();
  }, []);

  if (!id) {
    return (
      <div>
        <h1 className="font-heading text-3xl mb-4">Tu pedido</h1>
        <p className="text-ink/80">
          No encontré un número de pedido en la URL. ¿Querés{' '}
          <Link href={urls.productos} className="link-ghost">mirar los productos</Link>?
        </p>
      </div>
    );
  }

  if (cargando) return <p className="text-muted-ink">Cargando…</p>;
  if (error || !estado) {
    return (
      <div>
        <h1 className="font-heading text-3xl mb-4">Tu pedido</h1>
        <p className="text-destructive">{error ?? 'No pudimos ver el estado del pedido.'}</p>
        <p className="mt-3 text-ink/80">
          Si acabás de pagar, probá recargar en unos segundos. Si sigue sin aparecer,{' '}
          <a data-wa-ubicacion="pedido_error" href={waLink(waMessages.generica)} target="_blank" rel="noopener noreferrer" className="link-ghost">
            escribinos por WhatsApp
          </a>.
        </p>
      </div>
    );
  }

  return (
    <article>
      <h1 className="font-heading text-3xl mb-2">Pedido {estado.id}</h1>
      <p className="text-sm text-muted-ink mb-6">
        Creado el {new Date(estado.creado).toLocaleString('es-AR')} · Entrega:{' '}
        {estado.entrega.modo === 'retiro' ? 'Retiro' : estado.entrega.zona}
      </p>

      {estado.estado === 'pendiente_transferencia' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">¡Casi! Falta la transferencia</h2>
          {/* Solo se muestran los datos cargados en el panel. Sin alias ni CBU un build de producción
              no pasa la puerta de publicación (no habría medio de pago). */}
          <p className="text-ink/80">
            {estado.alias || estado.cbu
              ? 'Para completar el pedido, transferí a:'
              : 'Escribinos por WhatsApp y te pasamos los datos para transferir.'}
          </p>
          <dl className="mt-4 text-sm">
            <div className="grid grid-cols-[8rem_1fr] gap-y-1">
              {estado.alias ? (
                <>
                  <dt className="text-muted-ink">Alias</dt>
                  <dd data-testid="alias">{estado.alias}</dd>
                </>
              ) : null}
              {estado.cbu ? (
                <>
                  <dt className="text-muted-ink">CBU</dt>
                  <dd data-testid="cbu">{estado.cbu}</dd>
                </>
              ) : null}
              {estado.titular ? (
                <>
                  <dt className="text-muted-ink">Titular</dt>
                  <dd>{estado.titular}</dd>
                </>
              ) : null}
              <dt className="text-muted-ink">Monto</dt>
              <dd data-testid="monto" className="font-medium">{formatARS(estado.total)}</dd>
            </div>
          </dl>
          <a
            data-wa-ubicacion="pedido_transferencia"
            href={waLink(waMessages.transferencia(estado.id))}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary mt-5"
          >
            Ya transferí · avisar por WhatsApp
          </a>
        </section>
      ) : null}

      {estado.estado === 'pagado' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">¡Pedido pagado!</h2>
          <p className="text-ink/80">
            Recibimos el pago. Te escribimos por WhatsApp para coordinar la entrega.
          </p>
        </section>
      ) : null}

      {mpHabilitado && estado.estado === 'revisar' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">Estamos revisando el pago</h2>
          <p className="text-ink/80">
            Mercado Pago nos avisó del pago, pero el monto no coincide con el pedido. Lo revisamos y
            te escribimos por WhatsApp. Si querés, escribinos con el número de pedido.
          </p>
        </section>
      ) : null}

      {mpHabilitado && estado.estado === 'pendiente_mp' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">Esperando a Mercado Pago</h2>
          <p className="text-ink/80">
            Si cerraste el pago, puede tardar unos segundos en impactar. Recargá la página en un minuto.
          </p>
        </section>
      ) : null}

      {mpHabilitado && estado.estado === 'reembolsado' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">Pago devuelto</h2>
          <p className="text-ink/80">
            Mercado Pago nos informó la devolución del pago de este pedido. Si tenés dudas,{' '}
            <a data-wa-ubicacion="pedido_reembolsado" href={waLink(waMessages.generica)} target="_blank" rel="noopener noreferrer" className="link-ghost">
              escribinos por WhatsApp
            </a>.
          </p>
        </section>
      ) : null}

      {estado.estado === 'cancelado' ? (
        <section className="card">
          <h2 className="font-heading text-xl mb-2">Pedido cancelado</h2>
          <p className="text-ink/80">
            {mpHabilitado && estado.medio === 'mercadopago'
              ? 'Mercado Pago no aprobó el pago o la operación venció. Podés hacer el pedido de nuevo. '
              : null}
            Si creés que fue un error,{' '}
            <a data-wa-ubicacion="pedido_cancelado" href={waLink(waMessages.generica)} target="_blank" rel="noopener noreferrer" className="link-ghost">
              escribinos por WhatsApp
            </a>.
          </p>
        </section>
      ) : null}

      {estado.entrega.modo === 'retiro' && estado.estado !== 'cancelado' && estado.estado !== 'reembolsado' ? (
        <section className="card mt-6">
          <h2 className="font-heading text-xl mb-2">Retiro en Mendiolaza</h2>
          {estado.entrega.direccionRetiro ? (
            <p className="text-ink/80">
              Retirás en <span data-testid="direccion-retiro" className="font-medium">{estado.entrega.direccionRetiro}</span>.
              Soledad te escribe por WhatsApp para coordinar el día.
            </p>
          ) : (
            <p className="text-ink/80">Soledad te escribe por WhatsApp con la dirección y para coordinar el día.</p>
          )}
        </section>
      ) : null}

      <section className="mt-8">
        <h2 className="font-heading text-xl mb-3">Detalle</h2>
        <ul className="divide-y divide-border border-y border-border">
          {estado.items.map((it) => (
            <li key={it.slug} className="py-3 flex items-center justify-between">
              <span>
                {it.nombre} · {it.cantidad}
              </span>
              <span>{formatARS(it.precioUnitario * it.cantidad)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 text-sm space-y-1">
          <div className="flex justify-between"><span>Subtotal</span><span>{formatARS(estado.subtotal)}</span></div>
          {estado.descuentos.map((d) => (
            <div key={d.motivo} className="flex justify-between text-muted-ink">
              <span>{d.motivo}</span><span>-{formatARS(d.monto)}</span>
            </div>
          ))}
          <div className="flex justify-between">
            <span>{estado.entrega.modo === 'retiro' ? 'Retiro' : 'Envío'}</span>
            <span>{estado.envio > 0 ? formatARS(estado.envio) : estado.entrega.modo === 'retiro' || estado.entrega.envioGratis ? 'Gratis' : 'a coordinar'}</span>
          </div>
          <div className="flex justify-between font-heading text-lg text-charcoal pt-2 border-t border-border">
            <span>Total</span><span data-testid="total">{formatARS(estado.total)}</span>
          </div>
        </div>
      </section>
    </article>
  );
}
