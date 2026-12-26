// Costo del envío por correo para el carrito: a sucursal y a domicilio, con el código postal.
// Es informativo: crear-pedido vuelve a cotizar y no cobra un monto distinto del que se mostró.
import type { Config } from '@netlify/functions';
import { loadSnapshot } from './_shared/catalogo';
import { proveedoresEnvio } from './_shared/micorreo';
import { CANTIDAD_MAX } from './_shared/validar';
import {
  armarPaquete,
  cotizarEnvio,
  llevaEnvioGratisSucursal,
  normalizarCp,
  SERVICIOS_ENVIO,
  ShippingError,
} from '../../lib/shipping';

function responder(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });
}

function itemsValidos(items: unknown): items is { slug: string; cantidad: number }[] {
  return (
    Array.isArray(items) &&
    items.length > 0 &&
    items.length <= 50 &&
    items.every(
      (i) =>
        typeof i?.slug === 'string' && Number.isInteger(i.cantidad) && i.cantidad >= 1 && i.cantidad <= CANTIDAD_MAX,
    )
  );
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') return new Response('method not allowed', { status: 405 });
  const p = (await req.json().catch(() => null)) as { items?: unknown; zonaId?: unknown; cp?: unknown } | null;
  const cp = typeof p?.cp === 'string' ? normalizarCp(p.cp) : null;
  if (!cp) return responder(400, { error: 'código postal inválido' });
  if (!itemsValidos(p?.items) || typeof p?.zonaId !== 'string') return responder(400, { error: 'pedido inválido' });
  const { items, zonaId } = p as { items: { slug: string; cantidad: number }[]; zonaId: string };

  try {
    const { productos, envios } = loadSnapshot();
    const proveedores = proveedoresEnvio();
    const destino = { cp, paquete: armarPaquete(items, productos, envios) };
    const gratisSucursal = llevaEnvioGratisSucursal(items, productos);
    const opciones = await Promise.all(
      SERVICIOS_ENVIO.map(async (servicio) => {
        const e = await cotizarEnvio({ modo: 'envio', zonaId, servicio, gratisSucursal }, envios, destino, proveedores);
        return {
          servicio,
          costo: e.requiereCoordinacion ? null : e.costo,
          gratis: e.gratis === true,
          plazoTexto: e.requiereCoordinacion ? '' : e.plazoTexto,
        };
      }),
    );
    return responder(200, { opciones });
  } catch (err) {
    if (err instanceof ShippingError) return responder(400, { error: err.message });
    return responder(500, { error: 'no se pudo cotizar' });
  }
};

export const config: Config = {
  path: '/.netlify/functions/cotizar-envio',
  // Endpoint público que gasta consultas de Correo: tope por visitante.
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
