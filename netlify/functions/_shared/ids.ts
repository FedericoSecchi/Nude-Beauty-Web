import { randomBytes } from 'node:crypto';
import type { Store } from './blobs';

/** El primer pedido numerado. Los anteriores no tienen número y se siguen mostrando con su id. */
export const PRIMER_NUMERO = 1001;
const CLAVE = 'ultimo';
const INTENTOS = 8;

/**
 * Número correlativo del pedido, el que ven Soledad y la clienta. Escritura condicional: dos compras
 * simultáneas nunca comparten número. Devuelve null si el contador falla: no vale la pena perder una
 * venta por eso, y el pedido se muestra con su id.
 */
export async function siguienteNumero(store: Store): Promise<string | null> {
  try {
    for (let i = 0; i < INTENTOS; i++) {
      const actual = await store.getWithMetadata(CLAVE, { type: 'json' });
      const n = actual ? (actual.data as { n: number }).n + 1 : PRIMER_NUMERO;
      if (!Number.isSafeInteger(n) || n < PRIMER_NUMERO) throw new Error('contador inválido');
      const res = await store.setJSON(CLAVE, { n }, actual ? { onlyIfMatch: actual.etag! } : { onlyIfNew: true });
      if (res.modified) return String(n);
    }
    throw new Error(`ocupado tras ${INTENTOS} intentos`);
  } catch (err) {
    console.log(`[ids] sin número de pedido: ${(err as Error).message}`);
    return null;
  }
}

/**
 * Id interno: abre /pedido/ y es la referencia en Mercado Pago. Lleva el número para reconocerlo, y una
 * parte al azar para que nadie vea pedidos ajenos probando números.
 */
export function generarIdPedido(numero: string | null, now = new Date()): string {
  const rand = randomBytes(5).toString('hex');
  return `NUDE-${numero ?? now.toISOString().slice(0, 10).replace(/-/g, '')}-${rand}`;
}
