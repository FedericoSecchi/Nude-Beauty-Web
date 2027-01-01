import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CORTINA_SALIDA } from '@/lib/cortina-productos';
import '../globals.css';

// Catálogo, fichas, carrito, pedido y legales: header y pie del sitio + estilos Tailwind.
// La home no pasa por acá: usa el HTML y los estilos de Coti sin tocar (app/page.tsx).
export default function SitioLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <script dangerouslySetInnerHTML={{ __html: CORTINA_SALIDA }} />
    </>
  );
}
