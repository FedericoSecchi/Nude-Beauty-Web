import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import { BUILD_ID } from '@/lib/build-id';
import { site } from '@/lib/site';
import { organizationJsonLd } from '@/lib/jsonld';
import { JsonLd } from '@/components/JsonLd';
import { GA4 } from '@/components/GA4';
import { IdentityRedirect } from '@/components/IdentityRedirect';

// Montserrat variable (light 200–500 en un solo archivo), servida por next/font desde el propio sitio.
// La itálica (solo acentos de títulos) va en otra instancia sin precarga: no compite con el hero.
const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  // Sin precarga: la home (HTML de Coti) no usa esta fuente y la precarga le comía ancho de banda.
  preload: false,
  variable: '--font-montserrat',
});
const montserratItalic = Montserrat({
  subsets: ['latin'],
  style: 'italic',
  display: 'swap',
  preload: false,
  variable: '--font-montserrat-italic',
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.tagline}`,
    // Corto a propósito: con el nombre completo Google cortaba los títulos de las fichas.
    template: `%s · ${site.shortName}`,
  },
  description: site.description,
  openGraph: {
    type: 'website',
    locale: site.ogLocale,
    siteName: site.name,
    url: site.url,
    images: [site.ogImage],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: site.url },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.locale} className={`${montserrat.variable} ${montserratItalic.variable}`}>
      <head>
        <meta name="build-id" content={BUILD_ID} />
        <JsonLd data={organizationJsonLd()} id="org-ld" />
      </head>
      <body>
        <GA4 />
        <IdentityRedirect />
        {/* Header, pie y estilos del sitio van en app/(sitio)/layout.tsx. La home (app/page.tsx) es el
            HTML de Coti tal cual, con su propio header y pie. */}
        {children}
      </body>
    </html>
  );
}
