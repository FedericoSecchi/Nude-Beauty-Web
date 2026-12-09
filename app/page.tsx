import type { Metadata } from 'next';
import Link from 'next/link';
import { getAjustesTienda, getProductos } from '@/lib/catalogo';
import { JsonLd } from '@/components/JsonLd';
import { LogoPaths } from '@/components/Logo';
import { HomeFx } from '@/components/home/HomeFx';
import { itemListJsonLd } from '@/lib/jsonld';
import { precioConTransferencia } from '@/lib/pricing';
import { urls } from '@/lib/urls';
import { site } from '@/lib/site';
import { waLink } from '@/lib/whatsapp';
import {
  activosHome,
  categoriasHome,
  chipsHome,
  faqHome,
  flotantes,
  foto,
  fotoProducto,
  pasosRutina,
  productosHome,
  resenas,
} from '@/lib/home';
import './home.css';

// Home = artifact de Coti (dic-2026), idéntico en textos, fotos y movimiento. Del sistema de la tienda
// salen solo los precios (panel de Soledad), los links reales y el carrito.

export const metadata: Metadata = {
  title: 'Nude - Cosmética Clean',
  description: site.description,
  openGraph: { title: 'Nude - Cosmética Clean', description: site.description },
};

// Igual que el artifact: "$ 23.300".
const fmt = (n: number) => `$ ${n.toLocaleString('es-AR')}`;
const IG = 'https://instagram.com/nude.cosmeticaclean';
const WA = waLink();

export default function HomePage() {
  const catalogo = getProductos();
  const tienda = getAjustesTienda();
  const precio = (slug: string) => catalogo.find((p) => p.slug === slug)?.precio ?? 0;
  const transf = (n: number) => precioConTransferencia(n, tienda);
  const P = Object.entries(productosHome);
  const primeroMas = P.find(([, x]) => x.t.includes('mas'))?.[0];
  const kitPrecio = precio('kit-facial-new-skin');

  return (
    <div className="home">
      <script
        dangerouslySetInnerHTML={{
          __html:
            "document.documentElement.classList.add('js');if(/^#(activos|kit|nosotras|rutina|faq|resenas|categorias|intro)$/.test(location.hash)&&!matchMedia('(prefers-reduced-motion:reduce)').matches){history.scrollRestoration='manual';document.documentElement.classList.add('jumping')}",
        }}
      />
      <JsonLd data={itemListJsonLd(catalogo.filter((p) => p.slug in productosHome))} />
      <div className="jump" id="jump" aria-hidden="true">
        <svg viewBox="0 0 367.66 128.43" fill="currentColor">
          <LogoPaths />
        </svg>
      </div>

      {/* 2 HERO */}
      <div className="hero-track" id="heroTrack">
        <section className="hero" aria-labelledby="h1">
          <div className="hero-photo" id="heroPhoto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={foto('hero.jpg')}
              alt="Rostro con los ojos cerrados detrás de una hoja de palmera, con la piel luminosa"
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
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
            <a className="cue" href="#intro" id="cue">
              <span>descubrí nude</span>
              <i>
                <b />
              </i>
              <small>deslizá para explorar</small>
            </a>
          </div>
          <div className="final" id="heroFinal">
            <h1 className="display" id="h1">
              <span className="w" style={{ ['--i' as string]: 0 }}>la</span>{' '}
              <span className="w" style={{ ['--i' as string]: 1 }}>evolución</span>
              <br />
              <span className="w" style={{ ['--i' as string]: 2 }}>en</span>{' '}
              <span className="w" style={{ ['--i' as string]: 3 }}>el</span>{' '}
              <span className="w" style={{ ['--i' as string]: 4 }}>
                <em>cuidado</em>
              </span>{' '}
              <span className="w" style={{ ['--i' as string]: 5 }}>
                <em>personal</em>
              </span>
            </h1>
          </div>
        </section>
      </div>

      <section className="intro scr" id="intro" aria-labelledby="h-intro">
        <div className="wrap intro-g">
          <div>
            <p className="eyebrow">Clean · cool · smart</p>
            <h2 id="h-intro">
              simple, pero <em>efectiva.</em>
            </h2>
            <p className="lead">
              Skincare libre de sustancias potencialmente tóxicas, con bases naturales y activos biotecnológicos.
              Cuidar tu piel no es sumar productos: es elegir los adecuados.
            </p>
            <div className="ctas">
              <Link className="nbtn" href={urls.productos}>
                Comprar
              </Link>
              <a className="nbtn ghost" href="#rutina">
                Armá tu rutina
              </a>
            </div>
          </div>
          <ul className="benef" aria-label="Por qué Nude">
            {[
              ['Libre de tóxicos', 'Fórmulas clean que acompañan la barrera de tu piel.'],
              ['Activos biotecnológicos', 'Vitamina C estable, niacinamida 5%, ácido hialurónico, bakuchiol.'],
              ['Resultados reales', 'Rutinas simples que se adaptan a tus tiempos.'],
              ['Envíos a todo el país', '3 cuotas sin interés o 20% off con transferencia.'],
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

      {/* 4 MÁS VENDIDOS + COMPRÁ POR NECESIDAD */}
      <section className="band scr" id="tienda" aria-labelledby="h-shop">
        <div className="wrap">
          <div className="shop-hd">
            <div>
              <p className="eyebrow">Esenciales que se vuelven favoritos</p>
              <h2 id="h-shop">
                encontrá lo que <em>tu piel</em> necesita
              </h2>
            </div>
          </div>
          <div className="chips" role="tablist" aria-label="Filtrar por necesidad" id="chips">
            {chipsHome.map(([k, l], i) => (
              <button key={k} type="button" className="chip" role="tab" aria-selected={i === 0} data-k={k}>
                {l}
              </button>
            ))}
          </div>
          <div className="rail" id="rail" tabIndex={-1}>
            {P.map(([s, v]) => (
              <article key={s} className="pcard" data-t={v.t.join(' ')} data-s={s} hidden={!v.t.includes('mas')}>
                <div className="ph">
                  <Link href={urls.producto(s)} tabIndex={-1}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={fotoProducto(s)} alt={v.n} loading="lazy" />
                  </Link>
                  {s === primeroMas ? (
                    <span className="badge badge-mas">
                      <span className="dot" />
                      Más vendido
                    </span>
                  ) : v.g ? (
                    <span className="badge">
                      <span className="dot" />
                      Envío gratis
                    </span>
                  ) : null}
                  <button type="button" className="add" data-add={s} data-nombre={v.n} data-precio={precio(s)} aria-label={`Agregar ${v.n}`}>
                    +
                  </button>
                </div>
                <Link className="nm" href={urls.producto(s)}>
                  {v.n}
                </Link>
                <p>{v.b}</p>
                <div className="pr">
                  <span className="price">{fmt(precio(s))}</span>
                  <small className="price">{fmt(Math.round(precio(s) * 0.8))} con transferencia</small>
                </div>
                <p className="promo">5% off comprando 2 o más</p>
              </article>
            ))}
          </div>
          <p className="sr" aria-live="polite" id="live" />
          <div className="shop-ft">
            <Link className="nlink" href={urls.productos} id="seeAll">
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

      {/* CATEGORÍAS */}
      <section className="cats scr" aria-label="Categorías">
        <div className="wrap cats-box" id="cats">
          <ul>
            {categoriasHome.map((c, i) => (
              <li key={c.nombre}>
                <Link href={c.href} data-c={i}>
                  {c.nombre}
                  <sup>{c.n}</sup>
                </Link>
              </li>
            ))}
          </ul>
          {flotantes.map((f) => (
            <figure key={f.src + f.g} className={`float ${f.tam}`} data-g={f.g} style={f.style}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt="" loading="lazy" />
              <span>{f.label}</span>
            </figure>
          ))}
        </div>
      </section>

      {/* 5 TU RUTINA EN ORDEN */}
      <section className="ritual scr" id="rutina" aria-labelledby="h-rut">
        <div className="px calm" data-px="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto('playa.jpg')} alt="" loading="lazy" />
        </div>
        <div className="wrap">
          <div className="ritual-hd glass">
            <p className="eyebrow">Tu ritual natural de cada día</p>
            <h2 id="h-rut">
              tu rutina <em>en orden</em>
            </h2>
            <p>Cinco pasos, de la limpieza al protector. Sumá solo lo que te falta.</p>
          </div>
          <ol className="steps" id="steps">
            {pasosRutina.map(([s, n, d, w], i) => (
              <li key={n} className="step glass">
                <span className="num">0{i + 1}</span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s ? fotoProducto(s) : foto('pecas.jpg')} alt="" loading="lazy" />
                <div className="info">
                  <h3>{s ? <Link href={urls.producto(s)}>{n}</Link> : n}</h3>
                  <p className="desc">{d}</p>
                  <div className="when">
                    {w.includes('d') ? <span className="d">Día</span> : null}
                    {w.includes('n') ? <span className="nn">Noche</span> : null}
                  </div>
                </div>
                <div className="row">
                  {s ? (
                    <>
                      <span className="price">{fmt(precio(s))}</span>
                      <button
                        type="button"
                        className="add"
                        data-add={s}
                        data-nombre={productosHome[s].n}
                        data-precio={precio(s)}
                        aria-label={`Agregar ${productosHome[s].n}`}
                      >
                        +
                      </button>
                    </>
                  ) : (
                    <a className="nlink" href="#">
                      Ver consejo
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div className="ritual-ft">
            <a className="nbtn glass" href="#kit" style={{ borderRadius: 999 }}>
              Llevá la rutina completa
            </a>
            <a className="nbtn glass" href="#rutina" style={{ borderRadius: 999 }}>
              Ver más rutinas
            </a>
          </div>
        </div>
      </section>

      {/* 7 KIT */}
      <section className="kit scr" id="kit" aria-labelledby="h-kit">
        <div className="split-bg" />
        <div className="split-img">
          <div className="px" data-px="0.08">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={foto('kit.jpg')}
              alt="Kit Facial New Skin: micelar, sérum, contorno de ojos y crema, con bolsita de tela nude"
              style={{ objectPosition: '44% 66%' }}
              loading="lazy"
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
              {['Agua Micelar Bifásica 300 cc', 'Contorno de ojos Gleaming Eyes', 'Crema Facial Porcelain', 'Serum Multi-Active'].map((x) => (
                <li key={x}>
                  <span className="dot" />
                  {x}
                </li>
              ))}
            </ul>
            <div className="kit-buy">
              <div>
                <span className="price">{fmt(kitPrecio)}</span>
                <p>{fmt(transf(kitPrecio))} con transferencia</p>
                <p style={{ marginTop: 4 }}>3 cuotas sin interés</p>
              </div>
              <button type="button" className="nbtn light" data-add="kit-facial-new-skin" data-nombre="Kit Facial New Skin" data-precio={kitPrecio}>
                Comprar el kit
              </button>
              <Link className="kit-more" href={urls.producto('kit-facial-new-skin')}>
                Ver detalle del kit
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8 ACTIVOS */}
      <section className="band scr" id="activos" aria-labelledby="h-act">
        <div className="wrap">
          <div className="statement">
            <p className="eyebrow">Activos con nombre</p>
            <h2 id="h-act">
              del rostro al cuerpo, fórmulas simples con ingredientes <em>que tu piel entiende.</em>
            </h2>
            <p className="lead">Libres de sustancias potencialmente tóxicas, con bases naturales y activos biotecnológicos.</p>
            <div className="swatch">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('crema.jpg')} alt="Textura de crema sobre la piel" loading="lazy" />
            </div>
          </div>
          <ul className="acts" id="acts">
            {activosHome.map(([h, p, s]) => (
              <li key={h}>
                <h3>{h}</h3>
                <p>{p}</p>
                <small>
                  <span className="dot" />
                  {s}
                </small>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 9 RESEÑAS */}
      <section className="reviews scr" id="resenas" aria-labelledby="h-rev">
        <div className="px calm" data-px="">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={foto('playa-orilla.jpg')} alt="" loading="lazy" />
        </div>
        <div className="wrap">
          <div className="rev-hd glass">
            <div>
              <p className="eyebrow">Lo que dicen de Nude</p>
              <h2 id="h-rev">
                experiencias <em>reales</em>
              </h2>
            </div>
            <div className="rev-nav">
              <span id="revCount">01 / 08</span>
              <button type="button" id="revPrev" aria-label="Reseña anterior">
                ←
              </button>
              <button type="button" id="revNext" aria-label="Reseña siguiente">
                →
              </button>
            </div>
          </div>
          <div className="rev-track" id="revTrack" tabIndex={0} aria-label="Reseñas, deslizá para ver más">
            {resenas.map(([src, q, n, prod]) => (
              <article key={n + q} className="rev glass">
                <p className="src">
                  <span className="dot" />
                  Mensaje real · {src}
                </p>
                <blockquote>“{q}”</blockquote>
                <div className="rev-ft">
                  <span>{n}</span>
                  <span>{prod}</span>
                </div>
              </article>
            ))}
            <article className="rev glass cta">
              <h3>
                tu experiencia <em>también cuenta</em>
              </h3>
              <p>Si ya probaste Nude, contanos cómo te fue: tu mensaje puede ser el próximo.</p>
              <a className="nbtn" data-wa-ubicacion="home_resenas" href={WA} target="_blank" rel="noopener">
                Dejar mi reseña
              </a>
            </article>
          </div>
          <div className="rev-bar">
            <i id="revBar" />
          </div>
        </div>
      </section>

      {/* 10 INSTAGRAM */}
      <section className="dc scr" aria-labelledby="h-ig">
        <div className="wrap">
          <div className="mosaic">
            <a className="big" href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('micelar.jpg')} alt="Botella de Agua Micelar Nude en la orilla" loading="lazy" style={{ objectPosition: '44% 66%' }} />
            </a>
            <div className="tile peach">
              <p className="eyebrow">Tu ritual de cada día</p>
              <h2 id="h-ig">
                daily care <em>routine</em>
              </h2>
            </div>
            <a href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('pecas.jpg')} alt="Piel con pecas al sol" loading="lazy" />
            </a>
            <a href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('ojo.jpg')} alt="Detalle del contorno de ojos" loading="lazy" />
            </a>
            <div className="tile terra">
              <p className="t">
                menos pasos,
                <br />
                <em>más piel.</em>
              </p>
            </div>
            <a href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('scrub.jpg')} alt="Exfoliación suave en los labios" loading="lazy" />
            </a>
            <a href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('crema.jpg')} alt="Crema aplicada en la mejilla" loading="lazy" />
            </a>
            <div className="tile white">
              <p className="t">
                enjoy <em>where you are.</em>
              </p>
              <a className="nlink" href={IG} target="_blank" rel="noopener">
                @nude.cosmeticaclean
              </a>
            </div>
            <a href={IG} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={foto('espalda.jpg')} alt="Mujer frente al mar" loading="lazy" />
            </a>
          </div>
        </div>
      </section>

      {/* 11 FAQ */}
      <section className="band scr" id="faq" aria-labelledby="h-faq">
        <div className="wrap faq">
          <aside>
            <p className="eyebrow">Ayuda</p>
            <h2 id="h-faq">
              preguntas <em>frecuentes</em>
            </h2>
            <p>
              ¿Otra duda?{' '}
              <a data-wa-ubicacion="home_faq" href={WA} target="_blank" rel="noopener" style={{ color: 'var(--acqua-ink)' }}>
                Escribinos por WhatsApp
              </a>
            </p>
          </aside>
          <div>
            <div id="faqList">
              {faqHome.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
            <a className="nbtn" href="#faq" style={{ marginTop: 36 }}>
              Ver más preguntas
            </a>
          </div>
        </div>
      </section>

      {/* 12 NEWSLETTER */}
      <section className="close scr" id="nosotras" aria-labelledby="h-nl">
        <div className="split-bg" />
        <div className="split-img">
          <div className="px" data-px="">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={foto('espalda.jpg')} alt="" loading="lazy" />
          </div>
        </div>
        <div className="wrap split">
          <div className="close-txt">
            <p className="eyebrow">Comunidad Nude</p>
            <h2 id="h-nl">
              sumate <em>al ritual</em>
            </h2>
            <p>Rutinas, lanzamientos y beneficios, sin spam.</p>
            <form className="nl" id="nl" noValidate>
              <label htmlFor="mail">Tu mail</label>
              <div className="f">
                <input id="mail" type="email" placeholder="nombre@mail.com" autoComplete="email" required />
                <button aria-label="Suscribirme">→</button>
              </div>
              <p className="msg" id="nlmsg" role="status" />
              <p className="fine">Podés darte de baja cuando quieras.</p>
            </form>
          </div>
        </div>
      </section>

      <a className="wa off" id="waFloat" data-wa-ubicacion="home_flotante" href={WA} target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 2.2a9.7 9.7 0 0 0-8.3 14.7L2.3 21.8l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7c-1.5 0-2.9-.4-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.8 2c0 1.2.9 2.3 1 2.5.1.1 1.7 2.6 4.1 3.7 1.5.6 2.1.7 2.9.6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.5-.3z" />
        </svg>
      </a>
      <div className="toast" id="toast" role="status">
        <span className="dot" />
        <span id="toastTxt">Agregado al carrito</span>
      </div>
      <HomeFx />
    </div>
  );
}
