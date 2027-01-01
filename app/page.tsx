import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { getAjustesTienda, getProductos } from '@/lib/catalogo';
import { JsonLd } from '@/components/JsonLd';
import { LOGO_PATHS } from '@/components/Logo';
import { ESPERA_TIRA, homeEstatica } from '@/lib/home-estatica';
import { CORTINA_SALIDA } from '@/lib/cortina-productos';
import { itemListJsonLd } from '@/lib/jsonld';
import { precioConTransferencia } from '@/lib/pricing';
import { site } from '@/lib/site';

// Home = el HTML de Coti TAL CUAL (artifact 6B5BBo6tbHixdqNH2YnW36), copiado en coti/:
//   coti/coti.css     sus estilos (solo cambia el nombre de la fuente, ver el archivo)
//   coti/cuerpo.html  su marcado
//   coti/inicio.js    su script del principio (cortina al entrar con #sección)
//   coti/script.js    sus scripts de abajo (filtros, hero, reveal, parallax, cortina, scroll suave)
// No se traduce a React a propósito: cada traducción metía diferencias. Acá solo se conectan los
// sistemas de la tienda, con reemplazos de texto explícitos (si uno no encuentra lo que busca, el build
// falla, así nadie cambia el diseño sin darse cuenta):
//   - links de su prototipo (productos.html, producto.html?p=…) → páginas reales del sitio
//   - fotos img/… → /img/coti/…
//   - precios del catálogo (panel de Soledad) en vez de los fijos del prototipo
//   - el "+" agrega al carrito real (coti/sistemas.js) y el ícono del carrito lleva a /carrito/
//   - las listas que arma su script (productos, rutina, ingredientes, preguntas) salen ya escritas en el
//     HTML, para buscadores e IA (lib/home-estatica.ts). Se ven igual.
//   - texto alternativo en las fotos que no lo traían
//   - data-wa-ubicacion en los links de WhatsApp para medir clics en GA4
// El header y el pie del resto del sitio no se usan acá: la home trae los de Coti.

export const metadata: Metadata = {
  title: 'Cosmética natural y skincare · NUDE Cosmética Clean',
  description: site.description,
  openGraph: { title: 'Nude - Cosmética Clean', description: site.description, images: [site.ogImage] },
};

const leer = (f: string) => readFileSync(join(process.cwd(), 'coti', f), 'utf8');

function reemplazar(texto: string, cambios: [string, string][], archivo: string): string {
  let out = texto;
  for (const [de, a] of cambios) {
    if (!out.includes(de)) throw new Error(`coti/${archivo}: no encontré «${de}» (¿cambió el diseño?)`);
    out = out.split(de).join(a);
  }
  return out;
}

// Los 8 productos que muestra la home de Coti (su objeto P en coti/script.js).
const EN_HOME = [
  'serum-multi-active',
  'serum-transformacion',
  'kit-facial-new-skin',
  'agua-micelar-bifasica',
  'contorno-de-ojos-gleaming-eyes',
  'crema-facial-porcelain',
  'kit-facial-experiencia-completa',
  'crema-corporal-velvet',
];

// Formulario del newsletter de Coti, tal cual está en coti/cuerpo.html y coti/script.js.
const NEWSLETTER_FORM = `    <form class="nl" id="nl" novalidate>
      <label for="mail">Tu mail</label>
      <div class="f"><input id="mail" type="email" placeholder="nombre@mail.com" autocomplete="email" required><button aria-label="Suscribirme">→</button></div>
      <p class="msg" id="nlmsg" role="status"></p>
      <p class="fine">Podés darte de baja cuando quieras.</p>
    </form>`;
const NEWSLETTER_JS = `const nl=document.getElementById('nl'),msg=document.getElementById('nlmsg');
nl.addEventListener('submit',e=>{e.preventDefault();const v=document.getElementById('mail').value.trim();msg.textContent=/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v)?'¡Listo! Ya sos parte.':'Revisá tu mail: falta algo.'});
`;

const fmt = (n: number) => `$ ${n.toLocaleString('es-AR')}`;

export default function HomePage() {
  const catalogo = getProductos();
  const tienda = getAjustesTienda();
  const precios: Record<string, number> = {};
  const transf: Record<string, number> = {};
  for (const p of catalogo) {
    precios[p.slug] = p.precio;
    transf[p.slug] = precioConTransferencia(p.precio, tienda);
  }
  const kit = 'kit-facial-new-skin';
  const logo = LOGO_PATHS.map((d) => `<path d="${d}"/>`).join('');

  const cuerpoBase = reemplazar(
    leer('cuerpo.html'),
    [
      ['{{LOGO}}', logo],
      ['src="img/hero.jpg"', 'src="/img/coti/hero.webp"'],
      ['src="img/', 'src="/img/coti/'],
      ['href="productos.html#facial"', 'href="/productos/#face"'],
      ['href="productos.html#corporal"', 'href="/productos/#body"'],
      ['href="productos.html#kits"', 'href="/productos/#sets"'],
      ['href="productos.html#accesorios"', 'href="/productos/#accesorios"'],
      ['href="productos.html"', 'href="/productos/"'],
      [`href="producto.html?p=${kit}"`, `href="/productos/${kit}/"`],
      ['href="rutinas.html"', 'href="#rutina"'],
      ['href="faqs.html#cambios"', 'href="/cambios-y-devoluciones/"'],
      ['href="faqs.html"', 'href="#faq"'],
      ['href="terminos.html#arrepentimiento"', 'href="/arrepentimiento/"'],
      ['href="terminos.html"', 'href="/terminos-y-condiciones/"'],
      ['href="privacidad.html"', 'href="/privacidad/"'],
      ['<a class="logo" href="#"', '<a class="logo" href="/"'],
      [
        '<button class="ib" aria-label="Carrito, 0 productos" id="cartBtn">',
        '<a class="ib" href="/carrito/" aria-label="Carrito, 0 productos" id="cartBtn" style="text-decoration:none">',
      ],
      ['<span class="count" id="count"></span></button>', '<span class="count" id="count"></span></a>'],
      ['<span class="price">$ 93.450</span>', `<span class="price">${fmt(precios[kit] ?? 0)}</span>`],
      ['<p>$ 74.760 con transferencia</p>', `<p>${fmt(transf[kit] ?? 0)} con transferencia</p>`],
      [
        '<a class="btn" href="https://wa.me/5493517033348"',
        '<a class="btn" data-wa-ubicacion="resenas" href="https://wa.me/5493517033348"',
      ],
      [
        '<a href="https://wa.me/5493517033348" target="_blank" rel="noopener" style="color:var(--acqua-ink)">',
        '<a data-wa-ubicacion="faq" href="https://wa.me/5493517033348" target="_blank" rel="noopener" style="color:var(--acqua-ink)">',
      ],
      [
        '<li><a href="https://wa.me/5493517033348" target="_blank" rel="noopener">WhatsApp',
        '<li><a data-wa-ubicacion="footer" href="https://wa.me/5493517033348" target="_blank" rel="noopener">WhatsApp',
      ],
      ['<a class="wa" href="https://wa.me/5493517033348"', '<a class="wa" data-wa-ubicacion="flotante" href="https://wa.me/5493517033348"'],
      // Texto alternativo (no se ve): las fotos venían con alt vacío.
      ['contorno-ojos.jpg" alt=""', 'contorno-ojos.jpg" alt="Crema aplicada debajo del ojo"'],
      ['serum-gota.jpg" alt=""', 'serum-gota.jpg" alt="Gota de sérum cayendo sobre la piel"'],
      ['img/coti/p/kit-facial-new-skin.jpg" alt=""', 'img/coti/p/kit-facial-new-skin.jpg" alt="Kit Facial New Skin de NUDE"'],
      ['img/coti/p/kit-facial-experiencia-completa.jpg" alt=""', 'img/coti/p/kit-facial-experiencia-completa.jpg" alt="Kit Facial Experiencia Completa de NUDE"'],
      ['botella-mar.jpg" alt=""', 'botella-mar.jpg" alt="Botella de Agua Micelar Nude en la orilla del mar"'],
      ['img/coti/crema.jpg" alt=""', 'img/coti/crema.jpg" alt="Crema aplicada en la mejilla"'],
      ['img/coti/scrub.jpg" alt=""', 'img/coti/scrub.jpg" alt="Exfoliación suave en los labios"'],
      ['img/coti/agua.jpg" alt=""', 'img/coti/agua.jpg" alt="Mujer de espaldas en agua de mar cristalina"'],
      ['img/coti/espalda.jpg" alt=""', 'img/coti/espalda.jpg" alt="Mujer frente al mar"'],
      // Newsletter apagado (decisión de Fede, 2026-12-26): el formulario pedía el mail y no lo guardaba.
      // Queda el bloque de Coti con su foto y su título; en lugar del formulario, el link a Instagram.
      // Para volver a prenderlo, sacar estos dos reemplazos y el de script.js, y conectar el envío.
      ['© 2026 NUDE', `© ${new Date().getFullYear()} NUDE`],
      ['<p>Rutinas, lanzamientos y beneficios, sin spam.</p>', '<p>Rutinas, lanzamientos y beneficios, en Instagram.</p>'],
      [
        NEWSLETTER_FORM,
        '<p><a class="btn light" href="https://instagram.com/nude.cosmeticaclean" target="_blank" rel="noopener">Seguinos en Instagram</a></p>',
      ],
    ],
    'cuerpo.html',
  )
    // Carga diferida de las fotos fuera de la primera pantalla (todas menos el hero): no cambia cómo
    // se ven, solo cuándo se bajan. Las que Coti ya marcó lazy quedan igual.
    .replace(/<img (?![^>]*loading=)(?![^>]*hero\.webp)/g, '<img loading="lazy" ');

  const scriptTienda = reemplazar(
    leer('script.js'),
    [
      ['const fmt=n=>', 'for(const s in P){const v=window.__nude.precios[s];if(v)P[s].p=v}\nconst fmt=n=>'],
      ['fmt(Math.round(v.p*.8))', 'fmt(window.__nude.transf[s]||Math.round(v.p*.8))'],
      ['producto.html?p=${s}', '/productos/${s}/'],
      ['img/p/${s}.jpg', '/img/coti/p/${s}.jpg'],
      ['img/piel-espalda.jpg', '/img/coti/piel-espalda.jpg'],
      ['<img src="/img/coti/', '<img loading="lazy" src="/img/coti/'],
      ['let n=0;', 'let n=window.__nude.cantidad();'],
      [NEWSLETTER_JS, ''],
      // Envío gratis (Soledad, 2026-12-27): solo con un kit facial o la Nude Bag y solo a sucursal de correo. No hay envío
      // gratis desde $ 100.000. La etiqueta pasa a decir «a sucursal» y la llevan los dos kits.
      ['El envío es gratis en compras superiores a $ 100.000.', 'Si tu pedido lleva un kit facial o la Nude Bag, el envío a sucursal de correo es gratis.'],
      ['<span class="dot"></span>Envío gratis</span>', '<span class="dot"></span>Envío gratis a sucursal</span>'],
      ["t:['mas','hidra'],w:''}", "t:['mas','hidra'],w:'',g:1}"],
      // 5% por cantidad: solo por unidades del mismo producto (Soledad, 2026-12-30).
      ['5% off comprando 2 o más</p>', '5% off llevando 2 o más iguales</p>'],
      ['5% off comprando 2 o más productos.', '5% off llevando 2 o más unidades del mismo producto.'],
      ['n++;count.textContent=n;', 'n=window.__nude.agregar(b.dataset.add,P[b.dataset.add].n,P[b.dataset.add].p);count.textContent=n;'],
    ],
    'script.js',
  );

  const { listas, script } = homeEstatica(scriptTienda, { precios, transf });
  const cuerpo = ESPERA_TIRA + reemplazar(
    cuerpoBase,
    [
      ['id="chips"></div>', `id="chips">${listas.chips}</div>`],
      ['id="rail" tabindex="-1"></div>', `id="rail" tabindex="-1">${listas.rail}</div>`],
      ['id="steps"></ol>', `id="steps">${listas.steps}</ol>`],
      ['id="acts"></ul>', `id="acts">${listas.acts}</ul>`],
      ['<div id="faq"></div>', `<div id="faq">${listas.faq}</div>`],
    ],
    'cuerpo.html',
  );

  const datos = `window.__nude=${JSON.stringify({ precios, transf })};`;
  const contador =
    "{const ver=()=>{const n=window.__nude.cantidad();document.getElementById('count').textContent=n||'';document.getElementById('cartBtn').setAttribute('aria-label','Carrito, '+n+' productos')};ver();addEventListener('pageshow',ver)}";

  return (
    <>
      {/* Precarga de la fuente base de Coti (300): la usa todo el texto de la primera pantalla. */}
      <link rel="preload" as="font" type="font/woff2" href="/fonts/coti/montserrat-latin-300-normal.woff2" crossOrigin="" />
      <style dangerouslySetInnerHTML={{ __html: leer('coti.css') }} />
      <script dangerouslySetInnerHTML={{ __html: leer('inicio.js') }} />
      <JsonLd data={itemListJsonLd(catalogo.filter((p) => EN_HOME.includes(p.slug)))} />
      <div dangerouslySetInnerHTML={{ __html: cuerpo }} />
      <script dangerouslySetInnerHTML={{ __html: datos + leer('sistemas.js') + script + contador + CORTINA_SALIDA }} />
    </>
  );
}
