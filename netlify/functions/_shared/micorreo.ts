// Cotización con la API MiCorreo de Correo Argentino:
// https://www.correoargentino.com.ar/MiCorreo/public/img/pag/Correo%20Argentino%20-%20API%20MiCorreo.pdf
// POST /token (Basic) devuelve un JWT; POST /rates con ese token cotiza a domicilio (D) y a sucursal (S).
import type { CotizacionEnvio, ProveedorEnvio, ServicioEnvio, SolicitudCotizacion } from '../../../lib/shipping';

const URL_PRODUCCION = 'https://api.correoargentino.com.ar/micorreo/v1';
// Para token + cotización juntos: la clienta está esperando y la function corta a los 10 s.
const TIMEOUT_MS = 7_000;
const TOKEN_MS = 30 * 60 * 1000;

interface Credenciales {
  usuario: string;
  clave: string;
  cliente: string;
  baseUrl: string;
}

interface Tarifa {
  deliveredType?: string;
  price?: number | string;
  deliveryTimeMin?: string | number | null;
  deliveryTimeMax?: string | number | null;
}

function credenciales(): Credenciales | null {
  const leer = (k: string) => (process.env[k] || '').trim();
  const [usuario, clave, cliente] = [leer('MICORREO_USUARIO'), leer('MICORREO_CLAVE'), leer('MICORREO_CLIENTE')];
  if (!usuario || !clave || !cliente) return null;
  return { usuario, clave, cliente, baseUrl: leer('MICORREO_URL') || URL_PRODUCCION };
}

let token: { valor: string; hasta: number } | null = null;

async function pedirToken(c: Credenciales, signal: AbortSignal): Promise<string> {
  if (token && token.hasta > Date.now()) return token.valor;
  const res = await fetch(`${c.baseUrl}/token`, {
    method: 'POST',
    headers: { authorization: `Basic ${Buffer.from(`${c.usuario}:${c.clave}`).toString('base64')}` },
    signal,
  });
  if (!res.ok) throw new Error(`token HTTP ${res.status}`);
  const valor = ((await res.json()) as { token?: unknown }).token;
  if (typeof valor !== 'string' || !valor) throw new Error('token vacío');
  token = { valor, hasta: Date.now() + TOKEN_MS };
  return valor;
}

async function pedirTarifas(c: Credenciales, s: SolicitudCotizacion): Promise<Tarifa[]> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const consultar = async () =>
    fetch(`${c.baseUrl}/rates`, {
      method: 'POST',
      headers: { authorization: `Bearer ${await pedirToken(c, signal)}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        customerId: c.cliente,
        postalCodeOrigin: s.cpOrigen,
        postalCodeDestination: s.cp,
        dimensions: {
          weight: s.paquete.pesoGramos,
          height: s.paquete.alto,
          width: s.paquete.ancho,
          length: s.paquete.largo,
        },
      }),
      signal,
    });
  let res = await consultar();
  if (res.status === 401) {
    // Token vencido antes de lo previsto: uno nuevo y un solo reintento.
    token = null;
    res = await consultar();
  }
  if (!res.ok) throw new Error(`rates HTTP ${res.status}`);
  const { rates } = (await res.json()) as { rates?: unknown };
  return Array.isArray(rates) ? (rates as Tarifa[]) : [];
}

function plazo(t: Tarifa): string {
  const [min, max] = [Number(t.deliveryTimeMin), Number(t.deliveryTimeMax)];
  if (!(max > 0)) return '';
  const dias = min > 0 && min < max ? `${min} a ${max} días` : max === 1 ? '1 día' : `${max} días`;
  return `${dias} desde el despacho, según Correo Argentino`;
}

const TIPO: Record<ServicioEnvio, string> = { sucursal: 'S', domicilio: 'D' };

/** La tarifa más barata del servicio pedido (Correo puede devolver clásico y expreso). */
function elegir(tarifas: Tarifa[], servicio: ServicioEnvio): CotizacionEnvio | null {
  const [mejor] = tarifas
    .filter((t) => t.deliveredType === TIPO[servicio] && Number(t.price) > 0)
    .sort((a, b) => Number(a.price) - Number(b.price));
  return mejor ? { costo: Number(mejor.price), plazoTexto: plazo(mejor) } : null;
}

/**
 * Proveedores con credenciales cargadas (sin ellas, ninguno: el envío queda a coordinar). Crear la
 * lista una vez por request: sucursal y domicilio salen de la misma consulta.
 */
export function proveedoresEnvio(): ProveedorEnvio[] {
  const c = credenciales();
  if (!c) return [];
  let consulta: Promise<Tarifa[]> | null = null;
  return [
    {
      id: 'correo-argentino',
      async cotizar(s) {
        consulta ??= pedirTarifas(c, s).catch((err) => {
          // Solo el motivo: ni credenciales ni datos de la clienta.
          console.log(`[micorreo] no cotizó: ${(err as Error).message}`);
          return [];
        });
        return elegir(await consulta, s.servicio);
      },
    },
  ];
}
