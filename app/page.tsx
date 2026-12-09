import type { Metadata } from 'next';
import Link from 'next/link';
import { getAjustesTienda, getProducto, getProductos } from '@/lib/catalogo';
import { JsonLd } from '@/components/JsonLd';
import { LogoPaths } from '@/components/Logo';
import { miniatura } from '@/components/ProductCard';
import { HomeFx } from '@/components/home/HomeFx';
import { itemListJsonLd } from '@/lib/jsonld';
import { formatARS } from '@/lib/format';
import { precioConTransferencia } from '@/lib/pricing';
import { urls } from '@/lib/urls';
import { site } from '@/lib/site';
import { waLink, waMessages } from '@/lib/whatsapp';
import {
  activosHome,
  carril,
  categoriasHome,
  mosaico,
  necesidades,
  resenas,
  rutina,
} from '@/lib/home';
import type { Producto } from '@/lib/types';
import './home.css';

// Flag de build de Mercado Pago (next.config.mjs). Va en cada archivo, no importado: así el
// minificador borra del bundle los textos de MP cuando está apagado.
const mpHabilitado = process.env.NEXT_PUBLIC_MP_HABILITADO === '1';

export const metadata: Metadata = {
  title: `${site.name} · cosmética natural hecha a mano`,
  description: site.description,
  openGraph: {
    title: `${site.name} · cosmética natural hecha a mano`,
    description: site.description,
  },
};

// Fotos del hero (placeholder hasta que Coti pase la foto final: ver scripts/hero-diseno.mjs).
const HERO = {
  mobile: '/img/diseno/hero-mobile-480.webp 480w, /img/diseno/hero-mobile-640.webp 640w',
  desktop: '/img/diseno/hero-960.webp 960w, /img/diseno/hero-1440.webp 1440w',
  src: '/img/diseno/hero-1440.webp',
};

const insta = site.contact.instagramUrl;

function AddButton({ p, className = 'add' }: { p: Producto; className?: string }) {
  if (!p.disponible) return null;
  // Con tonos (gloss) hay que elegir en la ficha: el "+" lleva a la ficha en vez de agregar.
  if (p.variantes && p.variantes.length > 0) {
    return (
      <Link href={urls.producto(p.slug)} className={className} aria-label={`Elegí el tono de ${p.nombre}`}>
        +
      </Link>
    );
  }
  return (
    <button
      type="button"
      className={className}
      data-add={p.slug}
      data-nombre={p.nombre}
      data-precio={p.precio}
      aria-label={`Agregar ${p.nombre} al carrito`}
    >
      +
    </button>
  );
}

export default function HomePage() {
  const productos = getProductos();
  const tienda = getAjustesTienda();
  const transf = (n: number) => precioConTransferencia(n, tienda);
  const porSlug = (s: string) => productos.find((p) => p.slug === s);
  const enCarril = carril
    .map((c) => ({ ...c, p: porSlug(c.slug) }))
    .filter((c): c is typeof c & { p: Producto } => Boolean(c.p));
  const kit = getProducto('kit-facial-new-skin');
  const kitIncluye = (kit?.incluye ?? []).map(porSlug).filter((x): x is Producto => Boolean(x));
  const cuenta = (cat: string) => productos.filter((p) => p.categoria === cat).length;
  const pct = Math.round(tienda.descuentoTransferencia * 100);
  const pctCant = Math.round(tienda.descuentoCantidad.porcentaje * 100);

  const faq = [
    {
      q: '¿En qué orden uso los productos?',
      a: 'Agua micelar, contorno de ojos, sérum y crema facial. De día, terminá siempre con protector solar.',
    },
    {
      q: '¿Sirven para piel sensible?',
      a: 'El Serum Multi-Active está indicado para piel sensible: su vitamina C es estable y no irritante. Igual, hacé la prueba de parche antes de la primera aplicación.',
    },
    {
      q: '¿Hacen envíos a todo el país?',
      a: 'Sí. En Unquillo, Mendiolaza, Villa Allende y zona Norte de Córdoba el envío económico cuesta $ 3.500; al resto de Córdoba y del país te pasamos el costo por WhatsApp. También podés retirar gratis en Mendiolaza.',
    },
    {
      q: '¿Qué descuentos tienen?',
      a: `${pct}% off pagando con transferencia${mpHabilitado ? ` o ${tienda.cuotasTexto}` : ''}. Además, ${pctCant}% off comprando ${tienda.descuentoCantidad.minUnidades} o más productos, y los descuentos se suman.`,
    },
    {
      q: '¿Puedo cambiar o devolver un producto?',
      a: 'Sí, dentro de los 10 días corridos, sin uso, en su envase original y con el sello intacto.',
    },
  ];

  return (
    <div className="home">
      {/* Antes del primer pintado: activa las animaciones de entrada solo si hay JavaScript. */}
      <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      <JsonLd data={itemListJsonLd(enCarril.map((c) => c.p))} />

      {/* HERO: "nude" calado en durazno sobre la foto; al scrollear se abre y queda la frase. */}
      <div className="hero-track" id="heroTrack">
        <section className="hero" aria-labelledby="h1">
          <div className="hero-photo" id="heroPhoto">
            <picture>
              <source media="(max-width: 767px)" type="image/webp" srcSet={HERO.mobile} sizes="100vw" width={640} height={954} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={HERO.src}
                srcSet={HERO.desktop}
                sizes="100vw"
                width={1440}
                height={900}
                alt="Óleo autobronceante NUDE en la mano, sobre la piel, en la playa"
                fetchPriority="high"
                loading="eager"
                decoding="async"
              />
            </picture>
          </div>
          <div className="hero-dim" id="heroDim" />
          <svg className="hero-mask" id="heroMask" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <mask id="cut">
                <rect x="-6000" y="-6000" width="13440" height="12900" fill="#fff" />
                <g id="mg">
                  <g transform="translate(200 215) scale(2.8287)" fill="#000">
                    <LogoPaths />
                  </g>
                </g>
              </mask>
            </defs>
            <rect x="-6000" y="-6000" width="13440" height="12900" fill="#F3D5C6" mask="url(#cut)" />
          </svg>
          <div className="hero-ui" id="heroUi">
            <h1 id="h1" className="tagline">
              Cosmética natural y clean, hecha a mano
            </h1>
            <a className="cue" href="#intro" id="cue">
              <span>descubrí nude</span>
              <i>
                <b />
              </i>
              <small>deslizá para explorar</small>
            </a>
          </div>
          <div className="final" id="heroFinal" aria-hidden="true">
            <p className="display">
              {[['la', 0], ['evolución', 1]].map(([w, i]) => (
                <span key={w} className="w" style={{ ['--i' as string]: i }}>
                  {w}
                </span>
              )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}
              <br />
              {[['en', 2], ['el', 3], ['cuidado', 4], ['personal', 5]].map(([w, i]) => (
                <span key={w} className="w" style={{ ['--i' as string]: i }}>
                  {Number(i) >= 4 ? <em>{w}</em> : w}
                </span>
              )).reduce<React.ReactNode[]>((acc, el, i) => (i ? [...acc, ' ', el] : [el]), [])}
            </p>
          </div>
        </section>
      </div>

      <section className="intro scr" id="intro" aria-labelledby="h-intro">
        <div className="wrap intro-g">
          <div>
            <p className="eyebrow">Clean · natural · hecha a mano</p>
            <h2 id="h-intro">
              simple, pero <em>efectiva.</em>
            </h2>
            <p className="lead">
              Cosmética natural hecha a mano por Soledad, en pequeños lotes, con activos que tienen
              nombre. Cuidar tu piel no es sumar productos: es elegir los correctos, en orden.
            </p>
            <div className="ctas">
              <Link className="nbtn" href={urls.productos}>
                Ver productos
              </Link>
              <a className="nbtn ghost" href="#rutina">
                Armá tu rutina
              </a>
            </div>
          </div>
          <ul className="benef" aria-label="Por qué NUDE">
            {[
              ['Sin parabenos', 'Fórmulas clean, sin parabenos.'],
              ['Activos con nombre', 'Niacinamida al 5%, vitamina C estable, ácido hialurónico, bakuchiol.'],
              ['Hecho a mano', 'En pequeños lotes, en Mendiolaza, Córdoba.'],
              [
                'Envíos a todo el país',
                `${pct}% off con transferencia${mpHabilitado ? ' o 3 cuotas sin interés' : ''}.`,
              ],
            ].map(([t, d], i) => (
              <li key={t}>
                <span className="n">
                  <span className="dot" />0{i + 1}
                </span>
                <h3>{t}</h3>
                <p>{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band scr" id="tienda" aria-labelledby="h-shop">
        <div className="wrap">
          <div className="shop-hd">
            <p className="eyebrow">Esenciales que se vuelven favoritos</p>
            <h2 id="h-shop">
              encontrá lo que <em>tu piel</em> necesita
            </h2>
          </div>
          <div className="chips" role="group" aria-label="Filtrar por necesidad" id="chips">
            {necesidades.map((n, i) => (
              <button key={n.id} type="button" className="chip" data-k={n.id} aria-pressed={i === 0}>
                {n.nombre}
              </button>
            ))}
          </div>
          <ul className="rail" id="rail" aria-live="polite">
            {enCarril.map(({ p, necesidades: ns }) => (
              <li key={p.slug} className="pcard" data-n={ns.join(' ')} hidden={!ns.includes('esenciales')}>
                <div className="ph">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={miniatura(p.imagenes[0], 480)}
                    alt=""
                    width={480}
                    height={600}
                    loading="lazy"
                    decoding="async"
                  />
                  <AddButton p={p} />
                </div>
                <Link className="nm" href={urls.producto(p.slug)}>
                  {p.nombre}
                </Link>
                <p>{p.tamano ? `${p.tamano}` : p.categoria === 'sets' ? 'Kit' : ''}</p>
                <div className="pr">
                  <span className="price">{formatARS(p.precio)}</span>
                  <small className="price">{formatARS(transf(p.precio))} con transferencia</small>
                </div>
              </li>
            ))}
          </ul>
          <div className="shop-ft">
            <Link className="nlink" href={urls.productos}>
              Ver todos los productos
            </Link>
            <div className="arrows">
              <button type="button" aria-label="Anterior" id="prev">
                ←
              </button>
              <button type="button" aria-label="Siguiente" id="next">
                →
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="cats scr" aria-label="Categorías">
        <div className="wrap cats-box" id="cats">
          <ul>
            {categoriasHome.map((c, i) => (
              <li key={c.id}>
                <Link href={`${urls.productos}#${c.id}`} data-c={i}>
                  {c.nombre}
                  <sup>{String(cuenta(c.id)).padStart(2, '0')}</sup>
                </Link>
              </li>
            ))}
          </ul>
          {categoriasHome.flatMap((c, g) =>
            c.fotos.map((f) => (
              <figure key={f.src} className={`float ${f.tam} ${f.pos}`} data-g={g}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={miniatura(f.src, 480)} alt="" loading="lazy" decoding="async" />
                <span>{f.label}</span>
              </figure>
            )),
          )}
        </div>
      </section>

      <section className="ritual scr" id="rutina" aria-labelledby="h-rut">
        <div className="px calm" data-px="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={miniatura('/img/productos/crema-facial-porcelain/02.webp', 768)} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="wrap">
          <div className="ritual-hd glass">
            <p className="eyebrow">Tu ritual de cada día</p>
            <h2 id="h-rut">
              tu rutina <em>en orden</em>
            </h2>
            <p>Cinco pasos, de la limpieza al protector. Sumá solo lo que te falta.</p>
          </div>
          <ol className="steps">
            {rutina.map((s, i) => {
              const p = s.slug ? porSlug(s.slug) : undefined;
              return (
                <li key={s.nombre} className="step glass">
                  <span className="num">0{i + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={miniatura(p ? p.imagenes[0] : '/img/productos/oleo-corporal-autobronceante/02.webp', 480)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="info">
                    <h3>{p ? <Link href={urls.producto(p.slug)}>{s.nombre}</Link> : s.nombre}</h3>
                    <p className="desc">{s.texto}</p>
                    <div className="when">
                      {s.dia ? <span className="d">Día</span> : null}
                      {s.noche ? <span className="nn">Noche</span> : null}
                    </div>
                  </div>
                  <div className="row">
                    {p ? (
                      <>
                        <span className="price">{formatARS(p.precio)}</span>
                        <AddButton p={p} />
                      </>
                    ) : (
                      <span className="text-xs">Todos los días</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="ritual-ft">
            <a className="nbtn glass" href="#kit">
              Llevá la rutina completa
            </a>
            <Link className="nbtn glass" href={urls.productos}>
              Ver todos los productos
            </Link>
          </div>
        </div>
      </section>

      {kit ? (
        <section className="kit scr" id="kit" aria-labelledby="h-kit">
          <div className="split-bg" />
          <div className="split-img">
            <div className="px" data-px="0.08">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={miniatura(kit.imagenes[0], 768)}
                alt="Kit Facial New Skin: agua micelar, sérum, contorno de ojos y crema"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: '50% 60%' }}
              />
            </div>
          </div>
          <div className="wrap split">
            <div className="kit-txt">
              <p className="eyebrow">Kit destacado</p>
              <h2 id="h-kit">
                kit facial <em>new skin</em>
              </h2>
              <ul>
                {kitIncluye.map((x) => (
                  <li key={x.slug}>
                    <span className="dot" />
                    {x.nombre}
                  </li>
                ))}
              </ul>
              <div className="kit-buy">
                <div>
                  <span className="price">{formatARS(kit.precio)}</span>
                  <p>{formatARS(transf(kit.precio))} con transferencia</p>
                  {mpHabilitado ? <p style={{ marginTop: 4 }}>3 cuotas sin interés</p> : null}
                </div>
                {kit.disponible ? (
                  <button
                    type="button"
                    className="nbtn light"
                    data-add={kit.slug}
                    data-nombre={kit.nombre}
                    data-precio={kit.precio}
                  >
                    Comprar el kit
                  </button>
                ) : null}
                <Link className="kit-more" href={urls.producto(kit.slug)}>
                  Ver detalle del kit
                </Link>
              </div>
            </div>
          </div>
        </section>
      ) : null}

      <section className="band scr" id="activos" aria-labelledby="h-act">
        <div className="wrap">
          <div className="statement">
            <p className="eyebrow">Activos con nombre</p>
            <h2 id="h-act">
              del rostro al cuerpo, fórmulas simples con ingredientes <em>que tu piel entiende.</em>
            </h2>
            <p className="lead">Cada producto dice qué tiene y, cuando corresponde, en qué cantidad. Sin parabenos.</p>
            <div className="swatch">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={miniatura('/img/productos/crema-facial-porcelain/01.webp', 480)} alt="" loading="lazy" decoding="async" />
            </div>
          </div>
          <ul className="acts">
            {activosHome.map((a) => (
              <li key={a.nombre}>
                <h3>{a.nombre}</h3>
                <p>{a.texto}</p>
                <small>
                  <span className="dot" />
                  {a.productos}
                </small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="reviews scr" id="resenas" aria-labelledby="h-rev">
        <div className="px calm" data-px="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={miniatura('/img/productos/crema-corporal-velvet/04.webp', 768)} alt="" loading="lazy" decoding="async" />
        </div>
        <div className="wrap">
          <div className="rev-hd glass">
            <div>
              <p className="eyebrow">Lo que dicen de NUDE</p>
              <h2 id="h-rev">
                mensajes <em>reales</em>
              </h2>
            </div>
            <div className="rev-nav">
              <span id="revCount">
                01 / {String(resenas.length + 1).padStart(2, '0')}
              </span>
              <button type="button" id="revPrev" aria-label="Mensaje anterior">
                ←
              </button>
              <button type="button" id="revNext" aria-label="Mensaje siguiente">
                →
              </button>
            </div>
          </div>
          <div className="rev-track" id="revTrack" tabIndex={0} aria-label="Mensajes de clientas, deslizá para ver más">
            {resenas.map((r) => (
              <article key={r.nombre + r.texto} className="rev glass">
                <p className="src">
                  <span className="dot" />
                  Mensaje por {r.origen}
                </p>
                <blockquote>“{r.texto}”</blockquote>
                <div className="rev-ft">
                  <span>{r.nombre}</span>
                  <span>{r.producto}</span>
                </div>
              </article>
            ))}
            <article className="rev glass cta">
              <h3>
                tu experiencia <em>también cuenta</em>
              </h3>
              <p>Si ya probaste NUDE, contanos cómo te fue: tu mensaje puede ser el próximo.</p>
              <a
                className="nbtn"
                data-wa-ubicacion="home_resenas"
                href={waLink(waMessages.generica)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Contanos
              </a>
            </article>
          </div>
          <div className="rev-bar">
            <i id="revBar" />
          </div>
        </div>
      </section>

      <section className="dc scr" aria-labelledby="h-ig">
        <div className="wrap">
          <div className="mosaic">
            <a className="big" href={insta} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={miniatura(mosaico.grande.src, 768)} alt={mosaico.grande.alt} loading="lazy" decoding="async" />
            </a>
            <div className="tile peach">
              <p className="eyebrow">Tu ritual de cada día</p>
              <h2 id="h-ig">
                daily care <em>routine</em>
              </h2>
            </div>
            {mosaico.fotos.slice(0, 2).map((f) => (
              <a key={f.src} href={insta} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={miniatura(f.src, 480)} alt={f.alt} loading="lazy" decoding="async" />
              </a>
            ))}
            <div className="tile terra">
              <p className="t">
                menos pasos,
                <br />
                <em>más piel.</em>
              </p>
            </div>
            {mosaico.fotos.slice(2, 4).map((f) => (
              <a key={f.src} href={insta} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={miniatura(f.src, 480)} alt={f.alt} loading="lazy" decoding="async" />
              </a>
            ))}
            <div className="tile white">
              <p className="t">
                enjoy <em>where you are.</em>
              </p>
              <a className="nlink" href={insta} target="_blank" rel="noopener noreferrer">
                @{site.contact.instagram}
              </a>
            </div>
            {mosaico.fotos.slice(4).map((f) => (
              <a key={f.src} href={insta} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={miniatura(f.src, 480)} alt={f.alt} loading="lazy" decoding="async" />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="band scr" id="faq" aria-labelledby="h-faq">
        <div className="wrap faq">
          <aside>
            <p className="eyebrow">Ayuda</p>
            <h2 id="h-faq">
              preguntas <em>frecuentes</em>
            </h2>
            <p>
              ¿Otra duda?{' '}
              <a
                data-wa-ubicacion="home_faq"
                href={waLink(waMessages.generica)}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: 'var(--acqua-ink)' }}
              >
                Escribinos por WhatsApp
              </a>
            </p>
          </aside>
          <div id="faqList">
            {faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
            <Link className="nbtn" href={urls.cambios} style={{ marginTop: 36 }}>
              Cambios y devoluciones
            </Link>
          </div>
        </div>
      </section>

      <section className="close scr" id="nosotras" aria-labelledby="h-nl">
        <div className="split-bg" />
        <div className="split-img">
          <div className="px" data-px="">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={miniatura('/img/productos/oleo-corporal-autobronceante/02.webp', 768)}
              alt=""
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
        <div className="wrap split">
          <div className="close-txt">
            <p className="eyebrow">Comunidad NUDE</p>
            <h2 id="h-nl">
              sumate <em>al ritual</em>
            </h2>
            <p>Rutinas, lanzamientos y novedades en Instagram. Y para lo que necesites, Soledad te responde por WhatsApp.</p>
            <div className="ctas">
              <a className="nbtn light" href={insta} target="_blank" rel="noopener noreferrer">
                Seguinos en Instagram
              </a>
              <a
                className="nbtn light"
                data-wa-ubicacion="home"
                href={waLink(waMessages.generica)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Escribinos por WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      <a
        className="wa off"
        id="waFloat"
        data-wa-ubicacion="home_flotante"
        href={waLink(waMessages.generica)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escribinos por WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2c0 1.2.9 2.3 1 2.5.1.1 1.7 2.6 4.1 3.7 1.5.6 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z" />
        </svg>
      </a>
      <div className="toast" id="toast" role="status" aria-live="polite">
        <span className="dot" />
        <span id="toastTxt">Agregado al carrito</span>
        <Link href={urls.carrito}>Ver carrito</Link>
      </div>
      <HomeFx />
    </div>
  );
}
