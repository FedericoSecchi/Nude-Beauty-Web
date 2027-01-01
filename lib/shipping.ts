import type { AjustesEnvios, Producto, ZonaEnvio } from './types';

/** Cómo recibe la clienta un envío por correo. Solo aplica a las zonas sin costo fijo. */
export type ServicioEnvio = 'sucursal' | 'domicilio';
export const SERVICIOS_ENVIO: ServicioEnvio[] = ['sucursal', 'domicilio'];

export interface EnvioSeleccion {
  modo: 'envio' | 'retiro';
  zonaId?: string;
  servicio?: ServicioEnvio;
  /** El pedido lleva un producto con envío gratis a sucursal (ver llevaEnvioGratisSucursal). */
  gratisSucursal?: boolean;
}

export interface EnvioCalculado {
  modo: 'envio' | 'retiro';
  zona: ZonaEnvio | null;
  costo: number;
  plazoTexto: string;
  requiereCoordinacion: boolean;
  /** Quién cotizó el envío, si lo cotizó un proveedor (ver ProveedorEnvio). */
  proveedor?: string;
  servicio?: ServicioEnvio;
  /** Costo 0 porque es gratis, no porque falte cotizar. */
  gratis?: boolean;
}

export class ShippingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ShippingError';
  }
}

export const NOMBRE_RETIRO = 'Retiro en Mendiolaza Golf';

// La dirección exacta no se muestra nunca en la web, ni después de comprar (Soledad, 2027-01-01).
export const ACLARACION_RETIRO = 'Después de comprar, coordinás la dirección y el día con Soledad por WhatsApp.';

export function calcularEnvio(
  seleccion: EnvioSeleccion,
  envios: AjustesEnvios,
): EnvioCalculado {
  if (seleccion.modo === 'retiro') {
    if (!envios.retiro.habilitado) {
      throw new ShippingError('Retiro no habilitado');
    }
    return {
      modo: 'retiro',
      zona: null,
      costo: envios.retiro.costo || 0,
      plazoTexto: envios.retiro.direccionTexto,
      requiereCoordinacion: false,
    };
  }

  const zona = envios.zonas.find((z) => z.id === seleccion.zonaId);
  if (!zona) {
    throw new ShippingError('Zona de envío inválida');
  }
  const { servicio } = seleccion;
  if (zona.modo === 'coordinar' && servicio === 'sucursal' && seleccion.gratisSucursal) {
    return { modo: 'envio', zona, costo: 0, plazoTexto: '', requiereCoordinacion: false, servicio, gratis: true };
  }
  return {
    modo: 'envio',
    zona,
    costo: zona.modo === 'coordinar' ? 0 : zona.costo,
    plazoTexto: zona.plazoTexto,
    requiereCoordinacion: zona.modo === 'coordinar',
    ...(zona.modo === 'coordinar' && servicio ? { servicio } : {}),
  };
}

type ItemEnvio = { slug: string; cantidad: number };

/** Alcanza con un producto: si suman algo a un kit, el envío a sucursal sigue siendo gratis. */
export function llevaEnvioGratisSucursal(
  items: ItemEnvio[],
  productos: Pick<Producto, 'slug' | 'envioGratisSucursal'>[],
): boolean {
  return items.some((i) => productos.find((p) => p.slug === i.slug)?.envioGratisSucursal === true);
}

/** «5107», «X5107» o «X5107ABC» → «5107». null si no es un código postal argentino. */
export function normalizarCp(cp: string): string | null {
  return cp.trim().match(/^[A-Za-z]?(\d{4})(?:[A-Za-z]{3})?$/)?.[1] ?? null;
}

/** Texto de la entrega para el pedido, la planilla y el mail de Soledad. */
export function nombreEntrega(envio: EnvioCalculado): string {
  const zona = envio.zona?.nombre ?? '';
  if (!envio.servicio) return zona;
  const como = envio.servicio === 'sucursal' ? 'a sucursal de correo' : 'a domicilio por correo';
  const costo = envio.gratis ? ' (envío gratis)' : envio.requiereCoordinacion ? ' (costo a coordinar)' : '';
  return `${zona} · ${como}${costo}`;
}

export interface Paquete {
  pesoGramos: number;
  largo: number;
  ancho: number;
  alto: number;
}

/**
 * La caja que hay que cotizar. null si falta algún peso (de un producto o de la caja) o cuántos entran, o si el pedido no
 * entra en una sola: en esos casos el envío queda a coordinar, nunca se inventa un precio.
 */
export function armarPaquete(
  items: ItemEnvio[],
  productos: Pick<Producto, 'slug' | 'pesoGramos' | 'incluye' | 'lugaresEnCaja'>[],
  envios: AjustesEnvios,
): Paquete | null {
  const { caja } = envios;
  if (!caja?.maxProductos || !caja.pesoGramos) return null;
  const porSlug = new Map(productos.map((p) => [p.slug, p]));
  let peso = caja.pesoGramos;
  let unidades = 0;
  for (const it of items) {
    const p = porSlug.get(it.slug);
    if (!p) return null;
    const partes = p.incluye ?? [];
    // Un kit sin peso propio pesa lo que suman sus productos.
    let pesoUnidad = p.pesoGramos ?? null;
    if (!pesoUnidad && partes.length) {
      const pesos = partes.map((s) => porSlug.get(s)?.pesoGramos ?? 0);
      pesoUnidad = pesos.every((g) => g > 0) ? pesos.reduce((a, g) => a + g, 0) : null;
    }
    if (!pesoUnidad) return null;
    peso += pesoUnidad * it.cantidad;
    unidades += (p.lugaresEnCaja ?? (partes.length || 1)) * it.cantidad;
  }
  if (!unidades || unidades > caja.maxProductos) return null;
  return { pesoGramos: peso, largo: caja.largo, ancho: caja.ancho, alto: caja.alto };
}

// --- Cotización con un proveedor ---
// La llamada a su API va en una Netlify Function (_shared/micorreo.ts), nunca en el navegador: las
// credenciales no pueden llegar al sitio.

export interface SolicitudCotizacion {
  zona: ZonaEnvio;
  servicio: ServicioEnvio;
  cpOrigen: string;
  cp: string;
  paquete: Paquete;
}

export interface CotizacionEnvio {
  costo: number;
  plazoTexto: string;
}

export interface ProveedorEnvio {
  /** 'correo-argentino'… Se guarda en el pedido para saber quién cotizó. */
  id: string;
  /** null si no cubre ese destino o no pudo cotizar: se sigue con el próximo o queda a coordinar. */
  cotizar(solicitud: SolicitudCotizacion): Promise<CotizacionEnvio | null>;
}

/**
 * Igual que calcularEnvio, pero una zona sin costo fijo se le pide a los proveedores en orden. Si
 * ninguno cotiza, o faltan datos para armar el paquete, queda a coordinar.
 * Retiro, zonas con costo fijo y envíos gratis no se cotizan: manda lo que cargó Soledad.
 */
export async function cotizarEnvio(
  seleccion: EnvioSeleccion,
  envios: AjustesEnvios,
  destino: { cp: string; paquete: Paquete | null } | null,
  proveedores: ProveedorEnvio[] = [],
): Promise<EnvioCalculado> {
  const base = calcularEnvio(seleccion, envios);
  const { zona, servicio } = base;
  const cp = destino ? normalizarCp(destino.cp) : null;
  const paquete = destino?.paquete;
  if (!base.requiereCoordinacion || !zona || !servicio || !cp || !paquete || !envios.cpOrigen) return base;
  for (const p of proveedores) {
    let c: CotizacionEnvio | null = null;
    try {
      c = await p.cotizar({ zona, servicio, cpOrigen: envios.cpOrigen, cp, paquete });
    } catch {
      c = null; // un proveedor caído no frena el pedido: prueba el siguiente o queda a coordinar
    }
    if (c && Number.isFinite(c.costo) && c.costo > 0) {
      return {
        ...base,
        costo: Math.round(c.costo),
        plazoTexto: c.plazoTexto,
        requiereCoordinacion: false,
        proveedor: p.id,
      };
    }
  }
  return base;
}

export function listarOpciones(envios: AjustesEnvios) {
  const items: {
    id: string;
    nombre: string;
    costo: number;
    plazoTexto: string;
    aclaracion: string;
    modo: 'envio' | 'retiro' | 'coordinar';
  }[] = [];
  for (const z of envios.zonas) {
    items.push({
      id: z.id,
      nombre: z.nombre,
      costo: z.modo === 'coordinar' ? 0 : z.costo,
      plazoTexto: z.plazoTexto,
      aclaracion: z.aclaracion ?? '',
      modo: z.modo === 'coordinar' ? 'coordinar' : 'envio',
    });
  }
  if (envios.retiro.habilitado) {
    items.push({
      id: 'retiro',
      nombre: NOMBRE_RETIRO,
      costo: envios.retiro.costo || 0,
      plazoTexto: envios.retiro.direccionTexto,
      aclaracion: ACLARACION_RETIRO,
      modo: 'retiro',
    });
  }
  return items;
}
