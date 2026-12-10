'use client';

import { useEffect } from 'react';
import { eventoEcommerce, itemGA } from '@/lib/analytics';

// Interacciones de la home del diseño 2026-12, en JS sin dependencias sobre el HTML que ya viene del
// servidor (todo el contenido y los links están en el HTML: sin JS la página se lee y se compra igual).
//  · hero: el "nude" calado se agranda con el scroll hasta abrir la foto y aparece la frase
//  · secciones apiladas que se achican un poco al taparlas, entrada suave y parallax de fotos
//  · filtros por necesidad, flechas del carril y de los mensajes, fotos de categorías
//  · "+" agrega al carrito (misma clave y formato que la ficha) con aviso abajo
// Con "reducir movimiento" no hay animaciones de scroll.

const KEY = 'nude.carrito.v1';

interface CartItem {
  slug: string;
  cantidad: number;
  nombre: string;
  precio: number;
  variante?: string;
}

function agregarAlCarrito(slug: string, nombre: string, precio: number) {
  let items: CartItem[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(parsed)) {
      items = parsed.filter((it) => it && typeof it.slug === 'string' && Number.isFinite(it.cantidad));
    }
  } catch {
    items = [];
  }
  const existente = items.find((i) => i.slug === slug && !i.variante);
  if (existente) existente.cantidad = Math.min(20, existente.cantidad + 1);
  else items.push({ slug, cantidad: 1, nombre, precio });
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('nude:cart'));
  } catch {
    // storage lleno o denegado: igual se avisa
  }
  eventoEcommerce('add_to_cart', precio, [itemGA({ slug, nombre, precio, cantidad: 1 })]);
}

export function HomeFx() {
  useEffect(() => {
    const $ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
      root.querySelector(s) as T | null;
    const $$ = <T extends Element = HTMLElement>(s: string, root: ParentNode = document) =>
      Array.from(root.querySelectorAll(s)) as T[];
    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const limpiar: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(
      t: Window | Element | Document,
      ev: K | string,
      fn: (e: Event) => void,
      opt?: AddEventListenerOptions,
    ) => {
      t.addEventListener(ev, fn, opt);
      limpiar.push(() => t.removeEventListener(ev, fn, opt));
    };
    const loop: (() => void)[] = [];

    // --- Agregar al carrito + aviso ---
    const toast = $('#toast');
    const toastTxt = $('#toastTxt');
    let tm: ReturnType<typeof setTimeout> | undefined;
    on(document, 'click', (e) => {
      const b = (e.target as Element | null)?.closest?.('[data-add]') as HTMLElement | null;
      if (!b) return;
      e.preventDefault();
      const nombre = b.dataset.nombre || '';
      agregarAlCarrito(b.dataset.add || '', nombre, Number(b.dataset.precio) || 0);
      if (toast && toastTxt) {
        toastTxt.textContent = `${nombre} · agregado al carrito`;
        toast.classList.add('on');
        clearTimeout(tm);
        tm = setTimeout(() => toast.classList.remove('on'), 2200);
      }
    });

    // --- Filtros por necesidad + flechas del carril ---
    const chips = $('#chips');
    const rail = $('#rail');
    const live = $('#live');
    if (chips && rail) {
      on(chips, 'click', (e) => {
        const b = (e.target as Element).closest('.chip') as HTMLElement | null;
        if (!b) return;
        const k = b.dataset.k || '';
        $$('.chip', chips).forEach((c) => c.setAttribute('aria-selected', String(c === b)));
        rail.style.opacity = '0';
        setTimeout(() => {
          let n = 0;
          $$('.pcard', rail).forEach((c) => {
            c.hidden = !(c.dataset.t || '').split(' ').includes(k);
            if (!c.hidden) n++;
          });
          // "Más vendido" solo en la primera tarjeta de "Más vendidos", como el prototipo.
          $$('.badge-mas', rail).forEach((x) => (x.hidden = k !== 'mas'));
          rail.scrollLeft = 0;
          rail.style.opacity = '1';
          if (live) live.textContent = `${n} productos para ${b.textContent}`;
        }, 150);
      });
      const paso = (d: number) => {
        const c = $$('.pcard', rail).find((x) => !x.hidden);
        if (c) rail.scrollBy({ left: d * (c.offsetWidth + 16), behavior: 'smooth' });
      };
      const prev = $('#prev');
      const next = $('#next');
      if (prev) on(prev, 'click', () => paso(-1));
      if (next) on(next, 'click', () => paso(1));
      on(rail, 'keydown', (e) => {
        const k = (e as KeyboardEvent).key;
        if (k === 'ArrowRight') paso(1);
        if (k === 'ArrowLeft') paso(-1);
      });
    }

    // --- Newsletter (igual que el prototipo: todavía no guarda el mail en ningún lado) ---
    const nl = $<HTMLFormElement>('#nl');
    const nlmsg = $('#nlmsg');
    if (nl && nlmsg) {
      on(nl, 'submit', (e) => {
        e.preventDefault();
        const v = ($<HTMLInputElement>('#mail')?.value || '').trim();
        nlmsg.textContent = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? '¡Listo! Ya sos parte.' : 'Revisá tu mail: falta algo.';
      });
    }

    // --- Categorías: fotos al pasar el mouse ---
    const cats = $('#cats');
    if (cats) {
      const mostrar = (g: string) =>
        $$('.float', cats).forEach((f) => f.classList.toggle('on', f.dataset.g === g));
      $$('a[data-c]', cats).forEach((a) => {
        on(a, 'mouseenter', () => mostrar(a.dataset.c || ''));
        on(a, 'focus', () => mostrar(a.dataset.c || ''));
      });
      if ('IntersectionObserver' in window) {
        const co = new IntersectionObserver(
          (es) => es.forEach((en) => en.isIntersecting && !$('.float.on', cats) && mostrar('0')),
          { threshold: 0.4 },
        );
        co.observe(cats);
        limpiar.push(() => co.disconnect());
      } else mostrar('0');
    }

    // --- Mensajes: flechas, contador y barra ---
    const rt = $('#revTrack');
    const rc = $('#revCount');
    const rb = $('#revBar');
    if (rt && rc && rb) {
      const n = rt.children.length;
      const ancho = () => (rt.children[0] as HTMLElement).offsetWidth + 20;
      const upd = () => {
        const w = ancho();
        const i = Math.round(rt.scrollLeft / w);
        const vis = Math.max(1, Math.round(rt.clientWidth / w));
        rc.textContent = `${String(Math.min(i + 1, n)).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        rb.style.width = `${(vis / n) * 100}%`;
        rb.style.left = `${(Math.min(i, n - vis) / n) * 100}%`;
      };
      const ir = (d: number) => rt.scrollBy({ left: d * ancho(), behavior: 'smooth' });
      const p = $('#revPrev');
      const x = $('#revNext');
      if (p) on(p, 'click', () => ir(-1));
      if (x) on(x, 'click', () => ir(1));
      on(rt, 'scroll', () => requestAnimationFrame(upd), { passive: true });
      on(rt, 'keydown', (e) => {
        const k = (e as KeyboardEvent).key;
        if (k === 'ArrowRight') ir(1);
        if (k === 'ArrowLeft') ir(-1);
      });
      on(window, 'resize', upd);
      upd();
    }

    // --- FAQ: una abierta por vez ---
    const faq = $('#faqList');
    if (faq) {
      on(
        faq,
        'toggle',
        (e) => {
          const d = e.target as HTMLDetailsElement;
          if (d.open) $$<HTMLDetailsElement>('details', faq).forEach((o) => o !== d && (o.open = false));
        },
        { capture: true },
      );
    }

    // --- Header transparente sobre el hero + WhatsApp flotante después del hero ---
    const hdr = $('#hdr');
    const wa = $('#waFloat');
    const onS = () => {
      const pasado = scrollY > innerHeight * 0.6;
      hdr?.classList.toggle('is-clear', !pasado);
      wa?.classList.toggle('off', !pasado);
    };
    loop.push(onS);
    onS();
    limpiar.push(() => hdr?.classList.remove('is-clear'));

    // --- Entrada suave de los bloques ---
    const sel =
      '.eyebrow,h2,.lead,.ctas,.chips,.rail,.shop-ft,.step,.acts li,.mosaic>*,details,.kit-txt>ul,.kit-buy,.close-txt>p,.rev,.rev-nav,.cats-box li,.ritual-ft,.ritual-hd,.swatch,.benef li,.faq aside p';
    const rvs: HTMLElement[] = [];
    $$('.home > section').forEach((sec) => {
      let i = 0;
      $$(sel, sec).forEach((el) => {
        if (el.closest('.ritual-hd') && el !== el.closest('.ritual-hd')) return;
        el.classList.add('rv');
        el.style.setProperty('--d', `${Math.min(i++, 8) * 0.08}s`);
        rvs.push(el);
      });
    });
    if (!RM && 'IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (es) =>
          es.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('in');
              io.unobserve(en.target);
            }
          }),
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' },
      );
      rvs.forEach((el) => io.observe(el));
      limpiar.push(() => io.disconnect());
    } else rvs.forEach((el) => el.classList.add('in'));

    // --- Secciones apiladas: las más altas que la pantalla quedan pegadas por abajo ---
    const S = $$('.home > section.scr');
    S.forEach((s, i) => (s.style.zIndex = String(i + 1)));
    const tops = () => {
      // Primero se leen todos los altos y después se escribe solo lo que cambió (sin layouts forzados).
      const v = S.map((s) => `${Math.min(0, innerHeight - s.offsetHeight)}px`);
      S.forEach((s, i) => {
        if (s.style.top !== v[i]) s.style.top = v[i];
      });
    };
    tops();
    // Las secciones con content-visibility toman su alto real al dibujarse: se recalcula al scrollear.
    loop.push(tops);
    on(window, 'resize', tops);
    on(window, 'load', tops);
    if (!RM) {
      loop.push(() => {
        const vh = innerHeight;
        S.forEach((s, i) => {
          const sig = S[i + 1] || document.querySelector('footer');
          if (!sig) return;
          const t = sig.getBoundingClientRect().top;
          const k = Math.min(1, Math.max(0, 1 - t / vh));
          s.style.transform = k > 0 && k < 1 ? `scale(${1 - 0.04 * k})` : k >= 1 ? 'scale(.96)' : '';
          s.style.setProperty('--k', k.toFixed(3));
        });
      });
    }

    // --- Hero: "nude" calado que se abre con el scroll ---
    const tr = $('#heroTrack');
    const mk = $<SVGSVGElement>('#heroMask');
    const mg = $<SVGGElement>('#mg');
    const dm = $('#heroDim');
    const ph = $('#heroPhoto');
    const ui = $('#heroUi');
    const fn = $('#heroFinal');
    const cue = $('#cue');
    if (tr && mk && mg && dm && ph && ui && fn) {
      const cl = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)));
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const fit = () => {
        const ar = innerWidth / innerHeight;
        if (ar < 0.9) {
          const W = 1220;
          const H = W / ar;
          mk.setAttribute('viewBox', `110 ${400 - H / 2} ${W} ${H}`);
        } else mk.setAttribute('viewBox', '0 0 1440 900');
      };
      fit();
      on(window, 'resize', fit);
      if (RM) {
        mk.style.display = 'none';
        fn.classList.add('ready', 'on');
        fn.style.opacity = '1';
      } else {
        let empezo = false;
        const hero = () => {
          const r = tr.getBoundingClientRect();
          const run = tr.offsetHeight - 2 * innerHeight;
          const p = Math.min(1, Math.max(0, -r.top / run));
          if (p > 0.001 && !empezo) {
            empezo = true;
            mk.style.animation = 'none';
            mk.style.opacity = '1';
          }
          const z = ease(cl(p, 0, 0.62));
          if (empezo) {
            const zz = 1 + z * 38;
            mg.setAttribute('transform', `translate(954 385) scale(${zz.toFixed(3)}) translate(-954 -385)`);
            mk.style.opacity = (1 - cl(p, 0.46, 0.64)).toFixed(3);
          }
          ph.style.transform = `scale(${(1.06 - 0.06 * ease(cl(p, 0, 0.7))).toFixed(4)})`;
          dm.style.opacity = (0.16 * cl(p, 0.55, 0.85)).toFixed(3);
          ui.style.opacity = String(1 - cl(p, 0.05, 0.25));
          // La frase (con itálica) entra al layout recién al empezar a scrollear: así la itálica no se
          // descarga antes del primer pintado (LCP mobile).
          if (p > 0.3) fn.classList.add('ready');
          fn.classList.toggle('on', p > 0.6);
          fn.style.opacity = p > 0.55 ? '1' : '0';
        };
        loop.push(hero);
        hero();
        if (cue) {
          on(cue, 'click', (e) => {
            e.preventDefault();
            scrollTo({ top: tr.offsetTop + tr.offsetHeight - innerHeight * 0.98, behavior: 'smooth' });
          });
        }
      }
    }

    // --- Parallax de fotos ---
    const PX = $$('[data-px]');
    if (!RM) {
      loop.push(() => {
        const vh = innerHeight;
        PX.forEach((el) => {
          const r = (el.parentElement as HTMLElement).getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) return;
          const k = parseFloat(el.dataset.px || '') || 0.18;
          const y = (r.top + r.height / 2 - vh / 2) * -k;
          el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        });
      });
    }

    // La intro se dibuja recién al primer scroll o un rato después de cargar (ver home.css).
    const intro = $('#intro');
    const mostrarIntro = () => {
      if (intro && !intro.classList.contains('vis')) {
        intro.classList.add('vis');
        requestAnimationFrame(tops);
      }
    };
    on(window, 'scroll', mostrarIntro, { once: true, passive: true });
    const tIntro = setTimeout(mostrarIntro, 2500);
    limpiar.push(() => clearTimeout(tIntro));

    // Un solo requestAnimationFrame por scroll para todo lo anterior.
    let raf = 0;
    const tick = () => {
      raf = 0;
      loop.forEach((f) => f());
    };
    on(window, 'scroll', () => {
      if (!raf) raf = requestAnimationFrame(tick);
    }, { passive: true });
    on(window, 'resize', tick);
    tick();

    // --- Salto a secciones lejanas: cortina con el logo en vez de recorrer todo ---
    const J = $('#jump');
    const root = document.documentElement;
    const topOf = (el: HTMLElement) => {
      let y = 0;
      let n: HTMLElement | null = el;
      while (n) {
        y += n.offsetTop;
        n = n.offsetParent as HTMLElement | null;
      }
      return y;
    };
    const irA = (el: HTMLElement) => {
      root.style.scrollBehavior = 'auto';
      scrollTo(0, Math.max(0, topOf(el) - (el.classList.contains('scr') ? 0 : 90)));
      requestAnimationFrame(() => (root.style.scrollBehavior = ''));
    };
    const revelar = () => {
      if (!J) return;
      J.classList.remove('on');
      root.classList.remove('jumping');
      J.classList.add('out');
      setTimeout(() => J.classList.remove('out'), 1300);
    };
    on(document, 'click', (e) => {
      if (e.defaultPrevented || !J) return;
      const a = (e.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a) return;
      const id = (a.getAttribute('href') || '').slice(1);
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      if (Math.abs(topOf(el) - scrollY) < innerHeight * 1.5) return;
      e.preventDefault();
      history.pushState(null, '', `#${id}`);
      mostrarIntro();
      if (RM) return irA(el);
      J.classList.remove('out');
      J.classList.add('on');
      setTimeout(() => {
        irA(el);
        setTimeout(revelar, 420);
      }, 650);
    });
    if (root.classList.contains('jumping')) {
      const el = document.getElementById(location.hash.slice(1));
      mostrarIntro();
      const run = () => {
        if (el) irA(el);
        setTimeout(() => {
          if (el) irA(el);
          revelar();
        }, 1100);
      };
      if (document.readyState === 'complete') run();
      else on(window, 'load', run);
    }

    // --- Scroll suave con inercia + secciones que se acomodan (solo mouse/trackpad en desktop) ---
    if (!RM && matchMedia('(pointer:fine)').matches) {
      let cur = scrollY;
      let tgt = scrollY;
      let corre = false;
      let lock = false;
      let idle: ReturnType<typeof setTimeout> | undefined;
      const max = () => root.scrollHeight - innerHeight;
      const pts = () => {
        const arr = [0];
        if (tr) arr.push(tr.offsetTop + tr.offsetHeight - innerHeight);
        $$('.scr').forEach((el) => arr.push(topOf(el)));
        return arr.filter((v) => v >= 0 && v <= max()).sort((x, y) => x - y);
      };
      const paso2 = () => {
        cur += (tgt - cur) * 0.075;
        if (Math.abs(tgt - cur) < 0.5) cur = tgt;
        lock = true;
        scrollTo({ top: cur, behavior: 'instant' as ScrollBehavior });
        lock = false;
        if (cur !== tgt) requestAnimationFrame(paso2);
        else corre = false;
      };
      const ir2 = () => {
        if (!corre) {
          corre = true;
          requestAnimationFrame(paso2);
        }
      };
      const scrolleable = (el: Element | null) => {
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          const cs = getComputedStyle(n);
          if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) return true;
        }
        return false;
      };
      on(
        window,
        'wheel',
        (ev) => {
          const e = ev as WheelEvent;
          if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || scrolleable(e.target as Element) || root.classList.contains('jumping')) return;
          e.preventDefault();
          let d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
          d = Math.max(-160, Math.min(160, d)) * 0.55;
          if (!corre) cur = scrollY;
          tgt = Math.max(0, Math.min(max(), tgt + d));
          ir2();
          clearTimeout(idle);
          idle = setTimeout(() => {
            const p = pts();
            const cerca = p.reduce((a, b) => (Math.abs(b - tgt) < Math.abs(a - tgt) ? b : a), p[0]);
            if (Math.abs(cerca - tgt) < innerHeight * 0.28) {
              tgt = cerca;
              ir2();
            }
          }, 160);
        },
        { passive: false },
      );
      on(window, 'scroll', () => {
        if (!lock && !corre) cur = tgt = scrollY;
      }, { passive: true });
      on(window, 'resize', () => (cur = tgt = scrollY));
      limpiar.push(() => clearTimeout(idle));
    }

    return () => {
      limpiar.forEach((f) => f());
      clearTimeout(tm);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
