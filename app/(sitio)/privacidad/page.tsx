import type { Metadata } from 'next';
import Link from 'next/link';
import { urls } from '@/lib/urls';
import { site } from '@/lib/site';

// Flag de build de Mercado Pago (next.config.mjs). Va en cada archivo, no importado: así el
// minificador borra del bundle los textos de MP cuando está apagado.
const mpHabilitado = process.env.NEXT_PUBLIC_MP_HABILITADO === '1';
// Sin medio de pago la tienda toma pedidos por WhatsApp (lib/modo-venta.mjs).
const modoWhatsapp = process.env.NEXT_PUBLIC_MODO_VENTA === 'whatsapp';
// La sección de Google Analytics solo aparece si el build carga GA4 (components/GA4.tsx).
const conGa = Boolean(process.env.NEXT_PUBLIC_GA_ID);

export const metadata: Metadata = {
  title: 'Política de privacidad',
  description:
    'Cómo tratamos tus datos personales en NUDE Cosmética Clean. Ley 25.326 de Protección de los Datos Personales (Argentina).',
  alternates: { canonical: urls.privacidad },
};

export default function PrivacidadPage() {
  return (
    <article className="container py-12 max-w-prose">
      <nav aria-label="Breadcrumb" className="text-sm text-muted-ink mb-4">
        <a href={urls.home} className="link-ghost">Inicio</a>
        <span> · </span>
        <span>Privacidad</span>
      </nav>
      <h1 className="font-heading text-3xl md:text-4xl mb-6">Política de privacidad</h1>

      <h2 className="font-heading text-2xl mt-8 mb-3">Qué datos recolectamos</h2>
      <ul className="list-disc list-inside space-y-1 text-ink/80">
        <li>Datos que nos das al comprar: nombre, email, teléfono, dirección y, si querés, DNI.</li>
        <li>
          Información del pedido y del pago (manejada por{' '}
          {mpHabilitado ? 'Mercado Pago o por transferencia bancaria' : 'transferencia bancaria'}).
        </li>
        {modoWhatsapp ? (
          <li>
            Si hacés el pedido por WhatsApp, los datos que escribís en el carrito viajan en tu
            mensaje: los recibimos en el WhatsApp de la tienda y no se guardan en este sitio.
          </li>
        ) : null}
        <li>Datos técnicos (navegador, dispositivo) para que el sitio funcione.</li>
        {conGa ? (
          <li>
            Estadísticas de uso del sitio con Google Analytics (más abajo te contamos cuáles).
          </li>
        ) : null}
      </ul>

      <h2 className="font-heading text-2xl mt-8 mb-3">Para qué los usamos</h2>
      <ul className="list-disc list-inside space-y-1 text-ink/80">
        <li>Procesar y entregar tu pedido.</li>
        <li>Avisarte sobre el estado del pedido y responder dudas.</li>
        <li>Cumplir obligaciones legales e impositivas.</li>
      </ul>

      <h2 className="font-heading text-2xl mt-8 mb-3">Con quién compartimos tus datos</h2>
      <p className="text-ink/80">
        Compartimos tus datos solo con quienes hacen falta para que el pedido llegue a tu casa:
        {mpHabilitado ? ' Mercado Pago (procesamiento de pago),' : ''}
        {modoWhatsapp ? ' WhatsApp (el canal por el que nos mandás el pedido),' : ' Google (la planilla y el correo donde recibimos los pedidos), Resend (el servicio que envía los mails de tu pedido),'} la empresa de envíos y, si
        corresponde, la autoridad fiscal. No vendemos tus datos a terceros.
      </p>

      {conGa ? (
        <>
          <h2 id="google-analytics" className="font-heading text-2xl mt-8 mb-3">
            Google Analytics
          </h2>
          <p className="text-ink/80">
            Usamos Google Analytics 4 para entender cómo se usa el sitio: qué páginas se visitan, de
            dónde llega la visita (por ejemplo, un buscador o una red social), qué botones se tocan y
            qué productos se miran o se agregan al carrito. Son datos agregados: no nos dicen quién
            sos. Para medirlo, Google Analytics usa cookies en tu navegador.
          </p>
          <p className="mt-3 text-ink/80">
            A Google Analytics no le pasamos ningún dato personal de tu pedido: ni tu nombre, ni tu teléfono,
            ni tu email, ni tu dirección, ni el mensaje que nos mandás por WhatsApp.
          </p>
          <p className="mt-3 text-ink/80">
            Si no querés que te midan, podés instalar el{' '}
            <a
              href="https://tools.google.com/dlpage/gaoptout"
              target="_blank"
              rel="noopener noreferrer"
              className="link-ghost"
            >
              complemento de inhabilitación de Google Analytics
            </a>{' '}
            en tu navegador.
          </p>
        </>
      ) : null}

      <h2 className="font-heading text-2xl mt-8 mb-3">Tus derechos</h2>
      <p className="text-ink/80">
        Podés acceder, rectificar o pedir la supresión de tus datos escribiéndonos a{' '}
        <a href={`mailto:${site.contact.email}`} className="link-ghost">
          {site.contact.email}
        </a>
        . Tu información personal se guarda en servidores privados (no en el código del sitio).
      </p>

      <h2 className="font-heading text-2xl mt-8 mb-3">Base legal</h2>
      <p className="text-ink/80">
        Esta política se rige por la Ley 25.326 de Protección de los Datos Personales de la
        República Argentina.
      </p>
    </article>
  );
}
