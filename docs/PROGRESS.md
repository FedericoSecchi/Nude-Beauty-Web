# PROGRESS — NUDE Cosmética Clean · tienda propia

> Avance por etapa del `seo/PLAN.md`. Si la sesión se corta: **leé este archivo primero** y retomá desde la primera ⬜.
> Rama: `kosmos/nude-tienda` · PR: borrador hasta E6 · Nunca push a `main`.
> Último trabajo: Mercado Pago pasó a Checkout Pro con la API de Orders en `kosmos/mp-orders`, ver «Reporte · Mercado Pago con Orders» al final.

## Resumen por etapa
| Etapa | Estado | Fecha | Deploy preview |
|---|---|---|---|
| E0 Preparación | ✅ | 2026-10-26 | [deploy-preview-2](https://deploy-preview-2--nude-beauty-web.netlify.app) · build-id `9a82323e7348` |
| E1 Base del sitio | ✅ | 2026-10-26 | [deploy-preview-2](https://deploy-preview-2--nude-beauty-web.netlify.app) · build-id `3d8833598110` · 20 URLs sitemap OK |
| E2 Catálogo y fichas | ✅ | 2026-10-26 | [deploy-preview-2](https://deploy-preview-2--nude-beauty-web.netlify.app) · build-id `184f5665f151` · 16/16 páginas kw ✅ copy ✅ |
| E3 Carrito, checkout, envíos, pedidos | ✅ | 2026-10-26 | [deploy-preview-2](https://deploy-preview-2--nude-beauty-web.netlify.app) · build-id `1000c93a5c83` · functions ok · 18/18 unit tests · e2e local ✅ |
| E4 Panel Decap | ✅ | 2026-10-26 | /admin/ en 200, /admin/config.yml en 200 · guía para Soledad en docs/guia-soledad.md |
| E5 Legal (AR) | ✅ | 2026-10-26 | /cambios-y-devoluciones · /terminos · /privacidad · /arrepentimiento + pie legal · link Defensa vigente |
| E6 Cierre y PR fuera de borrador | ✅ | 2026-10-26 | PR [#2](https://github.com/FedericoSecchi/Nude-Beauty-Web/pull/2) listo para revisión · build-id `0334e7df3191` |

## Revisión post-E6 (correcciones de la revisión independiente)
| Bloque | Estado | Fecha | Evidencia |
|---|---|---|---|
| A Compra en el celular | ✅ | 2026-10-26 | CTA en y≈551–575 px en 360×740 (antes ≈1090) · e2e `ficha-mobile.spec.ts` 14 fichas con y sin stock |
| B Ningún pedido sin aviso | ✅ | 2026-10-26 | 9 unit tests en `tests/unit/avisos.test.mjs` (falla→éxito = 1 aviso, 2 notificaciones MP = 1 aviso, arrepentimiento con webhook caído se reintenta, stores por contexto) |
| C Cobro con Mercado Pago | ✅ | 2026-10-26 | 10 unit tests en `tests/unit/mp-checkout.test.mjs` (500 carritos al azar: suma = total y precios > 0; monto/moneda → `revisar`; base URL por contexto; cantidad 1–20; notas ≤ 500) |
| D Textos con fuente | ✅ | 2026-10-26 | `seo/auditoria-hechos.md` · kw_coverage ✅ y copy_lint ✅ en 16/16 · grep en `out/` sin "parte interna del brazo", "lavarropas", "niñ", "más eligen", "\| NUDE" |
| E Schema y puerta de publicación | ✅ | 2026-10-26 | `returnFees` = ReturnFeesCustomerResponsibility · puerta simulada en verify.sh (producción bloquea, preview avisa, limpio pasa) · widget de Identity solo en /admin/ |

Estados: ⬜ pendiente · 🟡 en curso · ✅ cerrado · ⛔ bloqueado

## Identidad visual de NUDE (2026-10-26)
| Bloque | Estado | Fecha | Evidencia |
|---|---|---|---|
| Rebase sobre `origin/main` (PR #1 mergeado) | ✅ | 2026-10-26 | el hotfix de la landing interina quedó en `legacy/index.html`; productos de prueba borrados también de `legacy/` |
| Hero con foto, terracota, secciones del sitio viejo, fichas y catálogo | ✅ | 2026-10-26 | preview build-id `cc53bdff6821` · 20/20 URLs en 200 · capturas en `docs/capturas/diseno/` |

### Reporte · identidad visual

#### 1. Checks con evidencia
| Check | Resultado | Evidencia |
|---|---|---|
| `verify.sh` | ✅ PASS=17 FAIL=0 SKIP=1 | SKIP = e2e remoto (falta `E2E_TOKEN`), igual que antes |
| Contraste AA del botón principal | ✅ 4,58:1 normal · 5,49:1 hover | `scripts/check-contraste.mjs` mide en el navegador: blanco `rgb(255,255,255)` sobre `rgb(162,103,78)` (hover `rgb(145,92,70)`) en home, ficha y carrito (la barra fija mobile usa la misma clase) |
| Lighthouse mobile home · local (`serve` con gzip) | ✅ LCP 2,41 s · CLS 0 · perf 98 | mediana de 3, dentro de `verify.sh` |
| Lighthouse mobile home · preview | ✅ LCP 2,25 s · CLS 0 · FCP 0,97 s · perf 96 | `docs/capturas/diseno/lighthouse-preview-home.json` (sin el Netlify Drawer, ver decisiones) |
| Lighthouse mobile ficha · preview | ✅ LCP 2,31 s · CLS 0 · perf 98 | `docs/capturas/diseno/lighthouse-preview-ficha.json` |
| Antes (preview del PR #2 previo a este cambio) | LCP 6,79 s · CLS 0,033 · perf 68 | medido con el Drawer incluido: no es una comparación 1 a 1, pero el `@import` de Google Fonts sí bloqueaba el render (FCP 3,1 s) |
| Hero visible sin scroll en 390×844 y 1366×850 | ✅ | `tests/e2e/home-hero.spec.ts` (marca, H1, subtítulo, 2 CTAs, línea de 20% off; foto con `fetchpriority=high` y `loading=eager`), local y contra el preview |
| CTA visible en 360×740 en las 14 fichas (con y sin stock) + barra fija | ✅ | `tests/e2e/ficha-mobile.spec.ts`, local y contra el preview |
| H1, title y meta description | ✅ sin cambios | comparación de las 20 URLs del sitemap: build nuevo vs preview anterior, 20/20 iguales |
| kw_coverage / copy_lint de la home | ✅ | 100% cobertura · 100/100 humano (`seo/paginas/home/contenido.md` actualizado) |
| Preview: build-id del commit pusheado + sitemap | ✅ | `scripts/preview-check.sh` |

#### 2. Capturas antes / después (`docs/capturas/diseno/`)
- Sitio viejo: `antes-legacy-home-{desktop-1366x850,mobile-390x844}.png` (servido localmente desde `legacy/`).
- PR #2 antes de este cambio: `antes-pr2-{home,serum-multi-active}-{desktop,mobile}.png`.
- Después (preview): `despues-preview-{home,serum-multi-active}-{desktop,mobile}.png`.
- Se regeneran con `node scripts/capturas.mjs <url> <prefijo> docs/capturas/diseno / /productos/serum-multi-active/`.

#### 3. Qué cambió (producto)
- La home abre con la foto de las hojas a pantalla completa, "nude" grande en Cormorant y el H1 debajo, botón terracota "Ver productos" y "Escribinos por WhatsApp" con borde. En el celular se ven las hojas arriba y el texto abajo, todo sin scrollear.
- Debajo: la presentación de NUDE, "¿Por qué cosmética clean?" en 3 tarjetas sobre fondo nude suave y "Por dónde empezar" con las fotos reales.
- Todos los botones de compra son terracota (incluidos "Agregá al carrito" y la barra fija del celular).
- Catálogo y fichas con tarjetas de radio y sombra suave como el sitio viejo; el detalle de la ficha va en una tarjeta. Mismo orden de bloques.
- La rama de hojas aparece como detalle en el pie (desde tablet).

#### 4. Decisiones de diseño y técnicas (tomadas sin consultar)
- 2026-10-26 · Terracota oscurecido 1 punto de luminosidad: `18 35% 48%` → `18 35% 47%`. El original daba 4,42:1 con texto blanco (no llega a AA); 47% da 4,58:1. Hover a 42% (5,49:1) en vez de bajar la opacidad como el sitio viejo, que aclaraba y bajaba el contraste. El contador del carrito pasa a texto blanco por lo mismo.
- 2026-10-26 · Hero mobile: recorte vertical de la izquierda de la foto (hojas + sombras + lino) en vez de solo `object-position`, contenido abajo y velo crema en degradé desde abajo: con el velo parejo las hojas quedaban detrás del texto. Desktop: foto entera con velo parejo (`bg/40`, como el sitio viejo).
- 2026-10-26 · La foto del hero va con `<picture>` + `<img>` nativo (WebP 960/1440/1920 y 480/640 para mobile), no con `next/image`: con `output: export` e `images.unoptimized`, `next/image` no genera `srcset`. Calidad 60 en mobile (fondo bajo un velo; el lino no gana nada con más).
- 2026-10-26 · Fuentes con `next/font` en vez del `@import` de Google Fonts: era una cadena bloqueante HTML → CSS → otro origen y el 92% del LCP era "render delay". Cormorant solo en peso 400 (el único que usan encabezados y marca; antes también se cargaban 500/600 sin usarse): el archivo estático pesa 23 KB contra 38 KB del variable. Se probó no precargar DM Sans: no movía el LCP y empeoraba el FCP, se descartó.
- 2026-10-26 · Miniaturas de producto 480/768 px generadas en cada build (`scripts/miniaturas.mjs`, ignoradas por git): las fotos de 1024 px pesaban hasta 240 KB y en una tarjeta se ven a ~360 px (la del Serum Multi Active pasa de 81 KB a 7 KB). Cubre también lo que Soledad suba desde el panel. Si `sharp` no estuviera, copia la original (nunca rompe una imagen). `sharp` queda fijado en `devDependencies` (ya venía con Next).
- 2026-10-26 · Lighthouse en `verify.sh` corre contra `out/` servido con `serve` (gzip, como Netlify con brotli), 3 corridas, mediana del LCP y CLS máximo. Lo que fija el piso del LCP simulado es el JS base de Next/React (~100 KB gzip): sin él la home da 1,66 s. No hay margen para sumar JS en la home sin pasarse de 2,5 s.
- 2026-10-26 · En los deploy previews Netlify inyecta `/.netlify/scripts/cdp` (Netlify Drawer: ~300 KB de JS de app.netlify.com + Segment + Bugsnag) con un iframe fijo abajo. No existe en producción. Lighthouse, las capturas y los e2e remotos lo bloquean para medir el sitio real; con él el LCP del preview da 5,8 s y el iframe tapa la barra fija de compra (el test de la barra fallaba por eso). No se tocó la configuración de Netlify (fuera de alcance).
- 2026-10-26 · "¿Por qué cosmética clean?": "Sin parabenos", "Cada activo con su nombre" y "Hecho a mano, en pequeños lotes", con textos que ya estaban en la home (fuente: `seo/00-contexto.md` líneas 35, 36 y 38). No va "Sin crueldad animal / cruelty-free y vegano" del sitio viejo: está en `[CONFIRMAR]`.
- 2026-10-26 · Textos: solo lo que pide el punto 1 (CTAs "Ver productos" y "Escribinos por WhatsApp", antes "Mirá la rutina completa" y "Kit con los básicos"; el H2 "Qué quiere decir cosmética clean" → "¿Por qué cosmética clean?"). El párrafo largo del hero pasó intacto a la sección siguiente. Se sacó la "Y" inicial de "Y una rutina armada en orden…" porque ahora va sola debajo de las tarjetas.
- 2026-10-26 · No se recuperó "Belleza natural, hecha con amor" del sitio viejo: el texto no tiene fuente y la foto del taller no existe (era un recuadro vacío).
- 2026-10-26 · Rama de hojas del pie: recorte de `hero-bg.jpg` con `mix-blend-multiply` y máscara radial; oculta en mobile, donde pisaba los links legales.
- 2026-10-26 · Rebase: `legacy/products/{hey,hola,test1}.json` y su imagen, que main borró en el PR #1, también se borran en `legacy/`. Respaldo de la rama previa al rebase en la rama local `backup/pre-rebase-diseno` (no se pushea).

#### 5. Pendiente
- e2e remoto completo: sigue sin `E2E_TOKEN` en Netlify (los specs de hero y ficha se corrieron a mano contra el preview y pasan).
- El check "no hay placeholders ni productos viejos" de `verify.sh` usa `\|` dentro de `grep -E` (donde es un `|` literal), así que hoy no detecta nada. Viene de antes; no se tocó porque al arreglarlo saltaría con "Hola" del texto de WhatsApp y hay que ajustar la lista. Conviene corregirlo aparte.
- Fotos de producto en mejor resolución y una foto del taller para recuperar la sección "Nosotros" (ya estaba en la lista de pedidos a Soledad).
- Revisión visual de Soledad: que el hero nuevo se reconozca como NUDE (es la misma foto y tipografía de redes).


### Reporte · revisión post-E6 (bloques A–E)

#### 1. Checks con evidencia
| Check | Resultado | Evidencia |
|---|---|---|
| `verify.sh` | ✅ PASS=16 FAIL=0 SKIP=1 | `bash scripts/verify.sh` (SKIP = e2e remoto, falta `E2E_TOKEN`) |
| CTA mobile 360×740 en las 14 fichas (con stock) | ✅ | `tests/e2e/ficha-mobile.spec.ts`: borde inferior del CTA ≤ 740 y precio visible sin scroll. En el preview: CTA en y=587 / 551 / 555 px (serum-multi-active / nude-bag / vincha); antes ≈1090 |
| Ídem sin stock ("Sin stock" + WhatsApp) | ✅ | mismo spec contra el build de prueba `out-sinstock/` (14 fichas con `disponible: false`) |
| Barra fija mobile | ✅ | aparece al scrollear y agrega al carrito (mismo spec) |
| Reintento de avisos | ✅ | `tests/unit/avisos.test.mjs` (9): falla→éxito = 1 aviso; 2 notificaciones de MP (seguidas y simultáneas) = 1 aviso; arrepentimiento con webhook caído se guarda y se reintenta; stores `*-preview` fuera de producción |
| Preferencia de MP sin precios ≤ 0 | ✅ | `tests/unit/mp-checkout.test.mjs`: 500 carritos al azar, suma de ítems = total y todos los `unit_price` > 0 |
| Monto/moneda verificados | ✅ | mismo archivo: monto ±$1 o moneda ≠ ARS → `revisar` + aviso `pedido_revisar` |
| Base URL por contexto | ✅ | mismo archivo: producción → `URL`, resto → `DEPLOY_PRIME_URL` |
| Cantidad 1–20 / notas ≤ 500 | ✅ | unit tests + en vivo: `crear-pedido` con `cantidad: 21` → 400 en el preview |
| Puerta de publicación simulada | ✅ | `verify.sh`: `CONTEXT=production` con `[CONFIRMAR`/`[REVISAR` falla y lista `archivo:línea`; preview solo avisa; limpio pasa |
| Widget de Identity solo en /admin/ | ✅ | `curl $PREVIEW/ \| grep -c netlify-identity-widget` → 0 · `/admin/` → 1 |
| `returnFees` | ✅ | `ReturnFeesCustomerResponsibility` en las fichas del preview |
| kw_coverage / copy_lint | ✅ 16/16 | `verify.sh` |
| Preview: build-id del último commit | ✅ | `scripts/preview-check.sh` → build-id = commit pusheado (ver abajo) |
| Preview: URLs del sitemap | ✅ 20/20 en 200 + 404 real | `scripts/preview-check.sh` |
| Función programada desplegada | ✅ | `reintentar-avisos` en `available_functions` del deploy |
| e2e remoto | ⏭️ SKIP | `E2E_TOKEN` no está cargado en Netlify |

Capturas 360×740 del preview: serum-multi-active, nude-bag, vincha-con-velcro (abajo).

#### 2. Qué cambió (producto)
- En el celular, quien entra desde Instagram ve nombre, precio, precio con transferencia, "Agregá al carrito" y WhatsApp sin scrollear; al bajar aparece una barra fija con precio y botón de compra.
- Ninguna venta cobrada ni arrepentimiento queda sin aviso a Soledad: todo se guarda primero y, si n8n no responde, se reintenta cada 10 minutos hasta que salga (una sola vez).
- Comprar 2 o más productos con Mercado Pago ya no arma una preferencia con precios negativos; si MP cobra un monto distinto, el pedido queda "a revisar" en lugar de "pagado"; la clienta vuelve siempre a nudecosmetica.com.
- Los textos dicen solo lo que está en las fuentes (fuera la historia inventada, los cuidados de lavado, el ángulo para niñas, las 48 h, el retiro sin confirmar).
- Un merge con datos pendientes ya no puede reemplazar al sitio en vivo: el build de producción falla y dice qué falta.

#### 3. Decisiones técnicas
Detalle con fecha en `docs/PROGRESS.md` › Decisiones (A–E). Resumen:
- Escrituras condicionales (ETag de Blobs) + lease de 2 min: nunca dos avisos en paralelo. Entrega "al menos una vez": PLAN §6 pide a n8n deduplicar por `id` + `tipo`.
- Backoff 10→20→40… min con techo de 6 h y sin límite de intentos (el arrepentimiento es obligación legal).
- Contexto desde `context.deploy.context` de la función; ante la duda, nunca producción.
- Descuentos repartidos en el precio unitario; si la última línea tiene varias unidades, el resto del redondeo va en una unidad separada para que la suma sea exacta.
- Faltante de `transaction_amount` → `revisar` (lo más seguro).
- Caso "sin stock" probado con un build de prueba (`NUDE_CONTENT_DIR`), sin tocar el contenido real.
- Pie legal con marca + CUIT (como Tiendanube); nombre de Soledad fuera del texto público; retiro deshabilitado hasta confirmar; H1 de la home = keyword principal, mismo aspecto.

#### 4. `[CONFIRMAR]`: qué cambió respecto del reporte anterior
- **Sale** "apto para niños" del Creamy Gloss: ya no se publica, no hace falta confirmarlo para salir.
- **Deja de bloquear** la razón social: el pie muestra "NUDE Cosmética Clean · CUIT". Sigue pendiente para completar el pie.
- **Nuevos** (no bloquean, hoy no se muestran): si hay retiro en Mendiolaza (deshabilitado), si Soledad quiere aparecer con su nombre, si hay plazo de reserva por transferencia, cómo elige el color del gloss quien compra (no hay selector), ingredientes completos del Óleo, que las 3 cuotas sin interés estén configuradas en Mercado Pago.
- **Siguen bloqueando producción** (12 marcas en `out/`): alias/CBU/titular, ingredientes finales del Serum Transformación y el aviso `[REVISAR LEGAL]` de términos y privacidad.
- Mensaje listo para Soledad: `seo/auditoria-hechos.md` › "Mensaje listo para Soledad".

#### 5. Qué no se pudo verificar y por qué
- **Mercado Pago en la práctica**: `MP_ACCESS_TOKEN` está cargado pero es secreto (Netlify no devuelve el valor) y no hay credenciales de prueba a mano. La doc oficial solo lista el error `invalid_items` ("unit_price invalid") sin precisar valores; no hay mecanismo documentado de ítem negativo. El arreglo elimina el riesgo igual. Falta probar una preferencia real con credenciales de prueba.
- **e2e remoto**: sin `E2E_TOKEN` en Netlify.
- **Aviso real a n8n**: sin `ORDER_WEBHOOK_URL` / `ORDER_WEBHOOK_SECRET`. Probado con unit tests contra los handlers reales.
- **Función programada en vivo**: Netlify solo la ejecuta en el deploy de producción; en el preview está desplegada pero no corre.
- **Stores `*-preview` en vivo**: probado en unit tests con el contexto de la función; no se escribió un pedido real en el preview para no generar datos.
- **Producción**: con las 12 marcas pendientes, el build de producción va a fallar a propósito al mergear hasta que se completen.

Capturas: `docs/capturas/revision-post-e6/`.

## Checks (lo que ya pasa en `verify.sh`)
<!-- cada etapa agrega las filas del §9 del PLAN que ya cubre -->

| Check | Resultado | Evidencia |
|---|---|---|
| typecheck estricto | ✅ | `npm run typecheck` |
| build + export | ✅ | `out/index.html` |
| build-id visible en HTML | ✅ | `curl -sL $PREVIEW/ \| grep build-id` → `9a82323e7348` (coincide con el commit pusheado) |
| 404 real | ✅ | `curl -sI $PREVIEW/nope-404/` → `HTTP/2 404` |
| sin tuteo (voseo rioplatense) | ✅ | lista mínima de PLAN §9 |
| sin `€` ni placeholders viejos | ✅ | grep en `out/` |
| cálculo server-side (precios, descuentos, envío, stock) | ✅ | 11 unit tests en `tests/unit/pricing.test.mjs` |
| firma `x-signature` de MP + consulta a la API | ✅ | 5 unit tests en `tests/unit/mp-signature.test.mjs` |
| idempotencia del webhook de MP | ✅ | `avisoEnviado` persistido; aviso solo en no-pagado → pagado |
| modo e2e con `x-e2e-token` | ✅ | pedidos van a store `pedidos-e2e`, nunca disparan avisos reales |
| CHECKOUT_MODE `propio` / `tiendanube` | ✅ | redirige al carrito de Tiendanube si está activado |
| GA4 events (add_to_cart, begin_checkout, purchase) | ✅ | detrás de `NEXT_PUBLIC_GA_ID`; sin ID no se cargan scripts |
| 20 URLs indexables en sitemap | ✅ | `scripts/preview-check.sh $PREVIEW` → `OK 20/20` |
| 404 real para URL inexistente | ✅ | `curl -sI $PREVIEW/nope-9999/` → 404 |
| JSON-LD Organization + Product + FAQ + Breadcrumb | ✅ | `components/JsonLd` en layout y fichas |
| kw_coverage.py por página | ✅ | 16/16 ≥ 80% (menor: 83% en `serum-transformacion`) |
| copy_lint.py por página | ✅ | 16/16, 0 señales fuertes |
| unit tests | ⏭️ SKIP | aún sin tests (E3) |
| e2e local y remoto | ⏭️ SKIP | aún sin Playwright / `E2E_TOKEN` (E3) |

## Decisiones técnicas tomadas sin consultar
<!-- fecha · etapa · decisión · porqué -->
- 2026-10-26 · E0 · Next.js 15.5.28 (último parche de 15.x) en vez de 15.0.3 (CVE-2025-66478). Subir a 16 sería breaking.
- 2026-10-26 · E0 · Vulnerabilidades moderadas residuales de postcss/tailwindcss se dejan — el fix pide `tailwind@4` (breaking). Issue a resolver aparte si Fede lo decide.
- 2026-10-26 · E0 · Sitio viejo íntegro a `legacy/` (incluye funciones Netlify originales) como referencia. Nada de `legacy/` se publica.
- 2026-10-26 · E0 · `scripts/prebuild.mjs` escribe `.env.production.local` con `NEXT_PUBLIC_BUILD_ID` para que el meta aparezca en el HTML sin hidratación.
- 2026-10-26 · E0 · `verify.sh` corre e2e y kw/copy sólo cuando hay contenido real / credenciales; si no, SKIP (nunca simula PASS).
- 2026-10-26 · E1 · Zonas de envío: todas en modo `coordinar` (costo = 0 hasta que Soledad confirme) con texto "A coordinar por WhatsApp cuando se confirma el pedido". Evita prometer plazos sin dato real.
- 2026-10-26 · E1 · Descuentos no acumulables (`descuentosAcumulables: false`): el 20% transferencia reemplaza al 5% por 2 o más unidades. [CONFIRMAR] con Soledad; es la lectura conservadora.
- 2026-10-26 · E1 · Horas de reserva de transferencia: 48 ([CONFIRMAR]). Las URLs de Mercado Pago y el flujo real llegan en E3.
- 2026-10-26 · E1 · Imágenes de productos: una por producto, descargada del CDN de Tiendanube (WebP 1024). Fotos adicionales y mejores quedan pendientes del cliente.
- 2026-10-26 · E1 · Página `/pedido/` y `/carrito/` noindex pero fuera del sitemap: la validez de las 20 URLs del sitemap se mantiene estricta.
- 2026-10-26 · E1 · `scripts/preview-check.sh` verifica preview sin depender del shell del harness (usa `/usr/bin/curl` por si el PATH no lo tiene).
- 2026-10-26 · E2 · Los `contenido.md` por página son snapshots generados por `scripts/snapshot-content.mjs` a partir del JSON. Lo verifica `verify.sh` para medir cobertura y copy-lint sin duplicar la fuente de verdad.
- 2026-10-26 · E2 · Las keywords del cluster se integran en H1, resumen, FAQ y modo de uso en voseo. Nada de rellenar: cada mención suena a Soledad.
- 2026-10-26 · E2 · ~~"Apto para niños" en el gloss queda en condicional dentro de la FAQ~~ → reemplazado en el bloque D: se sacó por completo (texto, FAQ y keywords) hasta que Soledad confirme el respaldo.
- 2026-10-26 · E3 · Netlify Functions escritas en TypeScript (bundler esbuild automático). Los functions importan `lib/pricing.ts` y `lib/shipping.ts` directo: esbuild resuelve el bundle; una sola fuente de verdad del cálculo (misma función que corre en el navegador para preview).
- 2026-10-26 · E3 · Snapshot del catálogo (`netlify/functions/_data/catalogo.json`) generado por `scripts/prebuild.mjs`. Lo levantan las functions al iniciar; evita tocar `content/*.json` en runtime y asegura que una edición del panel sin build no afecte pedidos en vuelo.
- 2026-10-26 · E3 · GA4 opcional (`NEXT_PUBLIC_GA_ID`): sin ID no se cargan scripts; con ID, dispara `add_to_cart`, `begin_checkout` y `purchase` (una sola vez por id, flag en `sessionStorage`).
- 2026-10-26 · E3 · Playwright: proyectos Chromium (Pixel 5 + Desktop Chrome) en lugar de iPhone 13 (webkit) para no depender de un browser extra; mobile/desktop cubre lo mismo del PLAN §9.
- 2026-10-26 · E3 · Preview smoke contra las functions: `estado-pedido` sin id → 400, con id inexistente → 404, `crear-pedido` GET → 405, POST inválido → 400 "items vacío". Las functions están desplegadas y validando.

- 2026-10-26 · A · Ficha mobile: grilla con `order` (H1 → foto a 30vh con `object-contain` → precio/CTA/WhatsApp → resumen); desktop conserva la grilla de 2 columnas con posiciones explícitas. El descriptor del H1 ("· qué es") va más chico en mobile; el texto del H1 no cambia.
- 2026-10-26 · A · `StickyCta` pasa a ser un botón que agrega al carrito (antes era un link sin uso). Aparece cuando el CTA principal sale de pantalla (IntersectionObserver), solo en mobile.
- 2026-10-26 · A · El caso "sin stock" se prueba con un build de prueba (`NUDE_CONTENT_DIR` + `scripts/fixture-sin-stock.mjs` → `out-sinstock/`) en vez de tocar el contenido real. No genera snapshot para las functions.
- 2026-10-26 · A · Breadcrumb visible solo desde `md` (en mobile el JSON-LD BreadcrumbList sigue igual) para ganar alto en la primera pantalla.
- 2026-10-26 · B · Escrituras de pedidos con control de concurrencia (ETag + `onlyIfMatch` de Netlify Blobs) y un lease de 2 min mientras se envía el aviso: dos notificaciones de MP simultáneas, o una notificación y la función programada, nunca mandan dos avisos. Entrega "al menos una vez": si la función se cae justo después del POST, el aviso puede repetirse → PLAN §6 pide a n8n deduplicar por `id` + `tipo`.
- 2026-10-26 · B · `reintentar-avisos` (programada `*/10 * * * *` UTC): backoff 10, 20, 40… min con techo de 6 h, sin límite de intentos (el arrepentimiento es obligación legal: no se abandona). Corta a los 20 s para no pasar el límite de 30 s; lo que falte va en la corrida siguiente. Netlify solo la ejecuta en producción.
- 2026-10-26 · B · Contexto de deploy desde `context.deploy.context` de la función (fallback `CONTEXT`, y si no hay, `dev`): solo `production` usa `pedidos` / `arrepentimientos`; el resto `*-preview`. Ante la duda, nunca producción.
- 2026-10-26 · B · El arrepentimiento ahora se guarda antes de avisar; si no se puede guardar, responde 500 y el formulario muestra WhatsApp / mail (sin código no hay constancia).
- 2026-10-26 · C · Ítems negativos: la referencia oficial de preferencias solo documenta el error `invalid_items` ("unit_price invalid") sin precisar valores y no ofrece ítems negativos como mecanismo de descuento. No se probó en la práctica: `MP_ACCESS_TOKEN` está cargado pero es secreto (la API de Netlify no devuelve el valor) y no se usan credenciales de Soledad. Se elimina el riesgo igual: descuentos repartidos en el precio unitario, redondeo a pesos y resto en la última línea; si esa línea tiene varias unidades, el resto va en una unidad separada para que la suma sea exacta.
- 2026-10-26 · C · Monto verificado: tolerancia $1; si falta `transaction_amount` también va a `revisar` (lo más seguro). Un pedido en `revisar` no vuelve a `pagado` solo: lo resuelve Soledad.
- 2026-10-26 · C · Base URL: producción → `URL` (y si faltara, `https://nudecosmetica.com`, nunca un `*.netlify.app`); otros contextos → `DEPLOY_PRIME_URL`, o el origen del request si faltara. El contexto sale de `context.deploy.context`.
- 2026-10-26 · C · Cantidad: el servidor rechaza no enteros (antes redondeaba hacia abajo); el carrito y la ficha topean en 20.
- 2026-10-26 · D · Auditoría oración por oración de las 20 páginas + carrito/pedido + componentes globales: 144 afirmaciones sin fuente, todas borradas o reescritas con hechos de `catalogo-tiendanube.md` / `00-contexto.md`; solo la lista de ingredientes del Serum Transformación queda en `[CONFIRMAR]`.
- 2026-10-26 · D · Pie legal: "NUDE Cosmética Clean · CUIT …" (como el pie de Tiendanube) en vez de `[CONFIRMAR: razón social]`; la razón social y el IVA siguen pendientes para el pie, pero no se imprime un marcador en todas las páginas.
- 2026-10-26 · D · Nombre de Soledad fuera del texto público ("te escribimos", "la marca") hasta que confirme si quiere aparecer (00-contexto: pendiente).
- 2026-10-26 · D · Retiro en Mendiolaza deshabilitado (`retiro.habilitado: false`) hasta que se confirme: no se promete en la interfaz. Soledad lo puede volver a activar desde el panel.
- 2026-10-26 · D · Sin "48 h para transferir" ni "se libera el stock" (sin dato y sin manejo de stock). Sin "más conveniente que por separado" en los kits: con el 5% por 2+ unidades, los productos sueltos salen más baratos que el kit con Mercado Pago.
- 2026-10-26 · D · Home: el H1 pasa a ser el kicker "Cosmética clean hecha a mano en Córdoba" (keyword principal) y el eslogan queda como párrafo con el mismo estilo; visualmente igual.
- 2026-10-26 · D · Keywords que solo entraban con frases forzadas → "Descartadas" en cada `keywords.md` con una línea de justificación (p. ej. "serum de bakuchiol y retinol": el producto lleva retinoides, no retinol).
- 2026-10-26 · D · Títulos: la marca aparece una sola vez (la pone el template del layout); se sacó "| NUDE" de los `seo.title`.
- 2026-10-26 · E · Puerta de publicación (`scripts/puerta-publicacion.mjs`, al final de `npm run build`): busca `[CONFIRMAR` y `[REVISAR` en HTML, TXT (payload RSC), JSON, XML y JS de `out/`; con `CONTEXT=production` el build falla y lista archivo:línea y fragmento; en otros contextos solo avisa. Hoy quedan 12 marcas (alias/CBU, ingredientes del Transformación, aviso legal): **un merge hoy no reemplaza al sitio en vivo** hasta completarlas.
- 2026-10-26 · E · Netlify Identity: las páginas públicas ya no cargan el widget; un script inline mínimo manda los links con `#invite_token` / `#recovery_token` / `#confirmation_token` a `/admin/`, donde el widget los procesa.
- 2026-10-26 · E · JSON-LD Organization sin `logo` (apuntaba a `/img/logo.png`, que no existe). Se agrega cuando haya logo.

## [CONFIRMAR] pendientes (bloquean publicación)
<!-- se llenan a medida que aparecen; ver seo/00-contexto.md §Pendientes para pedir al cliente -->
- Tamaños (ml / g) de cada producto; presentaciones del agua micelar (200/300) y cuál lleva la Nude Bag.
- Serum Transformación: lista final de ingredientes (en la ficha original hay dos versiones).
- Óleo autobronceante: lista completa de ingredientes.
- Creamy Gloss & Blush: variantes de color disponibles y respaldo del claim "apto para niños".
- Crema Facial Porcelain: cómo quiere comunicar el ingrediente con trigo (celiaquía / intolerancia).
- Crema corporal Velvet: uso en embarazo.
- Tienda: alias, CBU y titular de la cuenta para transferencia; si siguen las 3 cuotas sin interés y las condiciones del descuento por 2+ unidades (actual: 5% no acumulable con 20% transferencia).
- Envíos: costos y plazos por zona (hoy están en modo "coordinar por WhatsApp").
- Legales: razón social, condición de IVA y domicilio exacto; registro ANMAT si lo tiene.
- Google Business Profile: si existe, con qué categoría.
- Material visual: fotos de los productos en mejor resolución que las de Tiendanube; foto de Soledad o del taller para "Nosotros".
- Reseñas / consultas reales por WhatsApp (sin datos personales) para capa social.

## Variables de entorno faltantes
<!-- qué check quedó SKIP por cada variable que no esté en Netlify -->
- `E2E_TOKEN` → bloquea e2e remoto contra el preview (SKIP en `verify.sh`). Se cargan en E3.
- `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET` → bloquean el flujo real de MP (se usa `CHECKOUT_MODE=tiendanube` como plan B hasta cargar).
- `ORDER_WEBHOOK_URL`, `ORDER_WEBHOOK_SECRET` → bloquean el aviso a n8n (el pedido igual se guarda; se reintenta en la próxima notificación). El flujo de n8n ya está armado y probado con datos de prueba, pero todavía sin publicar ni con las cuentas conectadas: ver `seo/05-n8n-pedidos.md` › Pendiente.
- `NEXT_PUBLIC_GA_ID` → cargada en Netlify solo en Production (`G-VFHCKHBDLH`). Los deploy previews salen sin gtag. Sin la variable no se carga ningún script de Google y el sitio funciona igual.

## Revisiones manuales para Fede (al cerrar E6)
- [ ] Mobile 360×740: hero + CTA sin scroll, carrito con contador.
- [ ] Tono: el sitio suena como Soledad (voseo, cálido, sin claims médicos).
- [ ] Compra real después del merge: 1 producto barato, pago, aviso, Sheet, Telegram, email, reintegro.

## Salida a producción (2026-10-26)
| Bloque | Estado | Fecha | Evidencia |
|---|---|---|---|
| Medio de pago para producción | ✅ modo pedido por WhatsApp hasta que llegue el alias | 2026-10-27 | la puerta avisa y no bloquea; con alias vuelve el checkout normal |
| MP por flag, puerta, panel, legales, Serum, e2e remoto | ✅ | 2026-10-26 | preview build-id `163a872bd43d` · verify.sh PASS=22 FAIL=0 SKIP=0 |
| Modo «pedido por WhatsApp» automático | ✅ | 2026-10-27 | preview build-id `50e5e00f3d44` · verify.sh PASS=25 FAIL=0 SKIP=0 · ver reporte abajo |

### Reporte · salida a producción

**Estado: ⛔ no se puede vender todavía.** Los DATOS llegaron vacíos. Sin ALIAS ni CBU la transferencia no se puede ofrecer y Mercado Pago está apagado: no hay ningún medio de pago. Como pide la tarea 1, no se inventó nada y el PR lo explica. El resto quedó listo. La puerta de publicación protege el merge: si se mergea así, el build de producción falla con «sin medio de pago» y nudecosmetica.com sigue mostrando lo que muestra hoy. Para destrabarlo alcanza con cargar el alias o el CBU en el panel (Ajustes → Pagos y WhatsApp) o en `content/ajustes/tienda.json`.

#### 1. Checks con evidencia
| Check | Resultado | Evidencia |
|---|---|---|
| `verify.sh` | ✅ PASS=22 FAIL=0 SKIP=0 | con el preview sirviendo `163a872bd43d`; e2e remoto incluido |
| Check de placeholders arreglado | ✅ | Antes: `\|` dentro de `grep -E` es un "\|" literal y no detectaba nada. Ahora: paso «detecta [CONFIRMAR: x] y [REVISAR LEGAL] (archivo de prueba)», con un archivo de prueba que **falla** (rc=1), más un `.js` con `[CONFIRMAR` y un archivo limpio que pasa |
| Puerta del build de producción | ✅ ya detectaba bien (`indexOf`, no grep) | prueba simulada: producción con [CONFIRMAR]/[REVISAR] falla; sin medio de pago falla; con alias pasa; con MP encendido pasa |
| `CONTEXT=production npm run build` con el contenido real | ⛔ falla **solo** por «sin medio de pago» | 0 [CONFIRMAR] y 0 [REVISAR] en `out/` |
| Mismo build con un alias de prueba (fixture, no commiteado) | ✅ rc=0 | `[puerta] sin [CONFIRMAR] ni [REVISAR] en el sitio generado y con medio de pago` |
| MP apagado: sin «cuotas», «tarjeta», «Mercado Pago» | ✅ | grep sobre todo `out/` (HTML, RSC .txt, JS, JSON, XML; sin `out/admin/`): 0 coincidencias. En el preview: e2e `medios-pago.spec.ts` recorre las 20 URLs del sitemap + /carrito/ + /pedido/ |
| Carrito con un solo medio | ✅ | e2e: 1 radio `medio`, valor `transferencia`, marcado (local y preview) |
| MP encendido: todo vuelve | ✅ | build con `MP_ACCESS_TOKEN` de mentira (`out-mp/`): 2 medios en el carrito, «cuotas» en la home, «Mercado Pago» en términos |
| Sin cambios no pedidos | ✅ | diff de texto y JSON-LD de todas las páginas contra el build anterior: solo cambian los textos de MP/cuotas, los avisos de borrador y el [CONFIRMAR] del Serum |
| Preview: build-id + sitemap | ✅ `163a872bd43d` · 20/20 en 200 · 404 real | `scripts/preview-check.sh` |
| E2E remoto (sin reintentos) | ✅ | ficha → carrito → zona Gran Córdoba → transferencia → /pedido/ con monto y total = cálculo de `lib/pricing` sobre el mismo contenido. Pedido `NUDE-20261026-b57a4f` creado en `pedidos-e2e` y borrado solo (`finally`). Alias: vacío en el contenido, así que el test verifica que /pedido/ **no** muestra alias inventado. Cuando se cargue, el mismo test compara el alias exacto |
| `/admin/` en el preview | ✅ | 200, `config.yml` 200, «Iniciar sesión con Netlify Identity», 0 errores de consola |
| Panel probado de punta a punta (local, `decap-server` sobre una copia del repo) | ✅ | precio vacío → «no ha rellenado un campo obligatorio», no guarda; sin fotos → «debe tener entre 1 y 10 elementos», no guarda; cambio de precio y stock se guardan; producto nuevo con foto → `balsamo-de-prueba.json`, slug `balsamo-de-prueba`, el build lo publica en «Más productos» |
| Variables viejas | ✅ no se usan | `git grep -E "GITHUB_TOKEN\|GITHUB_OWNER\|GITHUB_REPO\|GITHUB_BRANCH\|STORE_EMAIL" -- . ':!legacy'` → sin resultados |
| Conflictos con main | ✅ | `origin/main` (`bfd9000`) ya está en la rama; no hizo falta rebase. GitHub: MERGEABLE |

#### 2. Datos cargados y «a coordinar»
| Dato | Estado |
|---|---|
| ALIAS, TITULAR, CBU | ⛔ vacíos. /pedido/ ya no muestra `[CONFIRMAR con Soledad]`: muestra solo los datos cargados. Sin alias ni CBU, producción no se publica |
| Envío Gran Córdoba / Resto de Córdoba / Resto del país | a coordinar por WhatsApp (sin monto). Con monto, la zona pasa sola a «fijo» |
| PLAZO_ENVIO | vacío → sin plazo en zonas con monto |
| Retiro en Mendiolaza | deshabilitado (RETIRO_MENDIOLAZA no es «sí») |
| Serum Transformación | sin INGREDIENTES_SERUM_TRANSFORMACION: se publica la lista bajo «Ingredientes:» de `seo/catalogo-tiendanube.md` (la que Tiendanube muestra primero; ya era la del JSON) y se sacó el [CONFIRMAR] |
| Términos y privacidad | publicados sin el aviso de borrador. Nota interna en `seo/ESTADO.md`: pendiente revisión de abogado |

#### 3. Cómo prender Mercado Pago
> **Actualizado el 2026-11-10:** el cobro usa la API de Orders. La configuración vigente (panel de MP y variables) está en «Reporte · Mercado Pago con Orders» › 4 y 5, al final. Lo de abajo queda como historia.

1. En Netlify → Site configuration → Environment variables, cargar `MP_ACCESS_TOKEN` (de producción en el contexto Production, de prueba en Deploy previews) y `MP_WEBHOOK_SECRET`. El scope tiene que incluir **Builds** además de Functions: el flag se calcula en el build.
2. **Redeployar** (Deploys → Trigger deploy → Deploy site). Sin redeploy el sitio sigue sin MP: el flag `NEXT_PUBLIC_MP_HABILITADO` se fija al buildear.
3. No hay que tocar código: vuelven el radio de Mercado Pago, «3 cuotas sin interés» (texto en Ajustes → Avanzado → «Texto de cuotas») y las menciones en términos y privacidad. Con MP encendido la puerta ya no exige alias (MP alcanza como medio de pago).

#### 4. Cómo quedó el panel
- **Productos, arriba:** Nombre · Precio (en pesos, sin puntos ni decimales) · ¿Hay stock? · Fotos (la primera es la principal; entre 1 y 10) · Tamaño · Descripción corta · Ingredientes · Cómo se usa.
- **Productos, «Avanzado: no tocar (lo maneja Kosmos)»** (plegado): slug (oculto, no editable), categoría, H1, paso en la rutina, activos, beneficios, preguntas frecuentes, relacionados, incluye, SEO, aviso de parche, ficha corta, URL de Tiendanube.
- **Ajustes → Pagos y WhatsApp:** Alias · Titular · CBU · WhatsApp. Avanzado: descuentos, texto de cuotas, horas de reserva, email.
- **Ajustes → Costos de envío:** cada zona abierta con Nombre visible · Costo · Plazo de entrega. Avanzado por zona: ID interno, provincias, códigos postales. Avanzado general: retiro y envío gratis.
- Guía para Soledad actualizada: `docs/guia-soledad.md` (5 tareas, 3 a 5 pasos cada una, con los textos reales de los botones).

#### 5. Decisiones tomadas sin consultar
- 2026-10-26 · Con ALIAS y CBU vacíos se frenó la salida a producción (tarea 1), pero se hicieron igual las tareas que no dependen de ese dato. Así, cuando llegue el alias, alcanza con cargarlo en el panel. El PR no se pasó a borrador: la puerta ya impide que un merge sin medio de pago llegue al sitio en vivo.
- 2026-10-26 · La puerta suma la regla «sin medio de pago» (MP apagado y sin alias ni CBU → producción bloqueada). Es la forma de «no ofrecer transferencia sin el dato» sin dejar un `[CONFIRMAR]` visible.
- 2026-10-26 · Flag de MP: `next.config.mjs` define `NEXT_PUBLIC_MP_HABILITADO` según `MP_ACCESS_TOKEN`. Se declara como constante local en cada archivo (no importada): importada, el minificador no borraba los textos de MP del JS. El nombre del campo `cuotasTexto` tampoco viaja al navegador con MP apagado. Se respetó el pedido: el flag sale del token y nada más (en modo `CHECKOUT_MODE=tiendanube` sin token, el carrito tampoco muestra MP).
- 2026-10-26 · Panel: Decap no tiene grupos sin anidar datos, así que los campos avanzados se guardan dentro de `avanzado` en cada JSON. `lib/contenido.mjs` los aplana (sitio, snapshot de las functions, tests). Se migraron los 14 productos y los ajustes: el contenido normalizado es idéntico al anterior.
- 2026-10-26 · `decap-cms@3.3.5` no existe en npm (el panel no cargaba: 404 en unpkg). Se fijó `3.16.3` (2026-09-22). Pantalla de login de Identity en español (`setLocale('es')`).
- 2026-10-26 · Decap no valida `min` en una lista vacía; con `min: 1` y `max: 10` sí. Probado.
- 2026-10-26 · El build valida el contenido (precio entero > 0, al menos una foto, slug único). Si Soledad guarda algo roto, el deploy falla y la web sigue como estaba.
- 2026-10-26 · Productos nuevos: slug a partir del nombre de archivo que arma Decap con el nombre. Sin categoría se muestran en el catálogo bajo «Más productos» (2 palabras nuevas, solo aparecen si hay un producto sin categoría) hasta que Kosmos la asigne. Borrar productos desde el panel quedó deshabilitado (se usa «¿Hay stock?»). Las zonas de envío no se agregan ni borran desde el panel.
- 2026-10-26 · Zona con costo > 0 = «fijo»; sin costo = «a coordinar». El modo ya no se elige a mano.
- 2026-10-26 · El WhatsApp del panel ahora sí cambia el sitio (antes `lib/site.ts` lo tenía fijo).
- 2026-10-26 · `x-e2e-token` ya no va como header global de Playwright (se mandaba también a otros orígenes): el e2e lo agrega solo a `/.netlify/functions/` del preview. El token no aparece en archivos ni en logs.
- 2026-10-26 · En `verify.sh` «placeholder» se busca solo en contenido (HTML/JSON/TXT/XML): Next trae esa palabra en su JS. Las marcas `[CONFIRMAR`/`[REVISAR` se buscan también en JS. «Hola» salió de la lista (es el saludo de WhatsApp).
- 2026-10-26 · `serve` quedó fijo en devDependencies (14.2.6). En una corrida de `verify.sh`, el servidor de `out-sinstock/` no levantó a tiempo porque `npx --yes serve` resolvía el paquete contra el registro en cada arranque, y el e2e local falló sin correr tests. Se arregló la causa, no se alargó la espera.
- 2026-10-26 · Cuando Decap no puede publicar porque falta un dato obligatorio, deja en la consola «Uncaught (in promise) undefined». Es interno de Decap y no aparece al cargar el panel.

#### 6. Checklist de salida para Fede
1. ⬜ Pasar ALIAS, TITULAR y CBU (o cargarlos en el panel después del merge). Sin eso producción no se publica.
2. ⬜ Mergear el PR #2. Confirmar en Netlify que el deploy de producción pasó la puerta (log: «[puerta] sin [CONFIRMAR] ni [REVISAR] … y con medio de pago»).
3. ⬜ Compra real de prueba en nudecosmetica.com: un producto, transferencia, ver alias y total en /pedido/, que llegue el aviso a n8n, y después cancelarla.
4. ⬜ Acceso de Soledad: que entre a /admin/ con nudecosmeticaclean@gmail.com, cambie un precio y lo vea publicado. Si no recuerda la contraseña: «¿Olvidaste tu contraseña?».
5. ⬜ Instagram: link de la bio a nudecosmetica.com/productos/.
6. ⬜ Tiendanube: banner «Nos mudamos» con link a la web nueva. Apagarla cuando la web venda sin problemas.
7. ⬜ (Opcional) Costos y plazos de envío por zona en el panel; Mercado Pago según §3.
8. ⬜ (Pendiente) Revisión de abogado de términos y privacidad.

### Reporte · modo «pedido por WhatsApp» (2026-10-27)

**Estado: ✅ se puede publicar hoy.** Con alias, CBU y Mercado Pago vacíos, la puerta ya no frena producción: el build sale en **modo pedido por WhatsApp** y el log lo avisa. Quien compra arma el carrito en la web y lo manda por WhatsApp. Soledad le responde con los datos para pagar. Cuando se cargue el alias (o el CBU) en el panel, o el token de MP en Netlify, el próximo build vuelve solo al checkout normal, sin tocar código.

#### 1. Checks con evidencia
| Check | Resultado | Evidencia |
|---|---|---|
| `verify.sh` | ✅ PASS=25 FAIL=0 SKIP=0 | commit `50e5e00f3d44`, con e2e remoto incluido |
| Regla única | ✅ | `lib/modo-venta.mjs` (`hayMedioDePago` / `modoVenta`). La usan `next.config.mjs` (`NEXT_PUBLIC_MODO_VENTA`), `scripts/prebuild.mjs` (snapshot con `mpHabilitado` del build), `crear-pedido` y la puerta. Unit test con alias / CBU / token / vacíos / espacios |
| Mensaje de WhatsApp (unit, 3 carritos) | ✅ | `tests/unit/pedido-whatsapp.test.mjs`: 1 ítem con envío a coordinar; 3 productos (uno ×2) sin descuentos acumulables (solo 20%); acumulables y zona con costo (20% + 5% + envío). Se verifican todos los ítems, los precios de lista, el subtotal y el total con transferencia. Si un producto no tiene stock o no existe, no se arma el mensaje |
| Sin «cuotas», «tarjeta» ni «Mercado Pago» en `out/` | ✅ | grep sobre HTML, RSC, JS, JSON y XML (sin `/admin/`) en `out/` (modo WhatsApp) y en `out-alias/` (checkout con alias). En el preview, e2e `medios-pago.spec.ts` sobre las 20 URLs del sitemap + /carrito/ + /pedido/ |
| Carrito sin selector de pago | ✅ | e2e: 0 `input[name="medio"]`, sin «Pago», sin «Siguiente: tus datos» ni «Confirmar pedido». Además el JS de `out/` no trae el checkout y el de `out-alias/` y `out-mp/` no trae el botón de WhatsApp (constante de build) |
| E2E ficha → carrito → wa.me con el total | ✅ local (mobile + desktop) y remoto | `pedido-whatsapp.spec.ts`: 2 unidades → el href es `https://wa.me/5493517033348?text=…` y el texto decodificado es **igual** al que arma `lib/pedido-whatsapp.ts` sobre el contenido real (total `$ 37.280`). Sin nombre ni teléfono, el botón no abre WhatsApp y pide los datos |
| No se crean pedidos ni avisos | ✅ remoto | POST a `/.netlify/functions/crear-pedido` en el preview → **409** «La tienda toma los pedidos por WhatsApp por ahora.», antes de leer el body. No se escribe en Blobs ni se llama a n8n |
| `CONTEXT=production npm run build` con el contenido real | ✅ rc=0, modo WhatsApp | `[puerta] AVISO: sin medio de pago … el sitio sale en MODO PEDIDO POR WHATSAPP …` · `[puerta] sin [CONFIRMAR] ni [REVISAR] en el sitio generado · modo pedido por WhatsApp` |
| Build con alias de prueba (`out-alias/`, alias en un dir temporal, nunca commiteado) | ✅ checkout normal | `[puerta] … con medio de pago (checkout normal)`. Tests actuales en verde: carrito con 1 medio (transferencia), «home + ficha + add to cart», sin palabras de MP. `git grep prueba.verify.nude -- content` → vacío |
| MP encendido (`out-mp/`) | ✅ sin cambios | 2 medios en el carrito, vuelven cuotas y Mercado Pago |
| La puerta sigue bloqueando [CONFIRMAR] / [REVISAR] | ✅ | simulación en `verify.sh`: producción con `[CONFIRMAR]` falla también en modo WhatsApp; sin medio de pago y limpio pasa con aviso |
| Preview | ✅ build-id `50e5e00f3d44` · 20/20 URLs del sitemap en 200 · 404 real | `scripts/preview-check.sh` |
| E2E remoto sin reintentos | ✅ 5 passed, 1 skipped (`--retries=0`) | el skip es la compra por transferencia de `compra.spec.ts`, que en modo WhatsApp no corre. Vuelve a correr sola cuando haya alias |
| Conflictos con main | ✅ | `origin/main` (`bfd9000`) ya está en la rama; no hizo falta rebase. GitHub: MERGEABLE |

#### 2. Ejemplo real del mensaje (contenido actual: Serum ×2 + Crema, Gran Córdoba)
```
Hola! Quiero hacer este pedido:

• 2 × Serum Multi Active ($ 23.300 c/u)
• 1 × Crema Facial Porcelain ($ 23.450 c/u)

Subtotal de lista: $ 70.050
Con transferencia: $ 56.040 (20% off)
Entrega: Gran Córdoba · a coordinar

Nombre: Clienta Prueba
Teléfono: 351 000 0000
```
Se abre en `https://wa.me/5493517033348?text=Hola!%20Quiero%20hacer%20este%20pedido%3A…` (el número es el del panel). Si la zona tiene costo, se suma la línea «Total con transferencia y envío». Si los descuentos acumulan, el texto dice «(20% off + 5% por cantidad)». El email va solo si lo completan. Debajo del botón dice: «Soledad te responde por WhatsApp con los datos para pagar y el envío.» Al tocar el botón se mide `click_whatsapp` en GA4 (si hay ID), con `value` igual al total con transferencia.

#### 3. Cómo se pasa al checkout normal
1. Soledad (o Fede) entra a `/admin/` → **Ajustes → Pagos y WhatsApp**, carga **Alias** (y **Titular**; CBU opcional) → **Publicar** → **Publicar ahora**.
2. Decap commitea a `main` y Netlify redeploya. En ese build la regla da `checkout`: vuelven «Confirmar pedido», /pedido/ con alias y total, el pedido en Blobs y el aviso a n8n. El log de la puerta dice «con medio de pago (checkout normal)».
3. Con Mercado Pago pasa lo mismo: token en Netlify (scope Builds + Functions) y redeploy (ver §3 del reporte anterior).
4. Si se borran el alias y el CBU, la web vuelve sola al modo WhatsApp. Está explicado en `docs/guia-soledad.md` › «Cómo cargar el alias».

#### 4. Qué cambió en textos
- **Ficha:** precio de lista + «20% off pagando con transferencia ($ X) · envíos a todo el país». El CTA sigue siendo «Agregá al carrito».
- **Catálogo:** «Elegís, nos mandás el pedido por WhatsApp y te lo enviamos…» (solo en modo WhatsApp).
- **Términos › Medios de pago:** en modo WhatsApp explica que el pedido se manda por WhatsApp, que se paga por transferencia con 20% off con los datos que manda la tienda y que el pedido queda confirmado cuando se recibe el pago. En checkout, el texto de siempre.
- **Privacidad:** en modo WhatsApp aclara que los datos viajan en el mensaje (no se guardan en el sitio) y suma WhatsApp como canal.
- **Guía de Soledad:** «Mientras no haya alias: pedidos por WhatsApp» y «Cómo cargar el alias». No hay página de FAQ general; las FAQ de producto no hablan del medio de pago.

#### 5. Decisiones tomadas sin consultar
- 2026-10-27 · El modo se decide **en el build**, igual que el flag de MP: constante local `modoWhatsapp` en cada archivo, para que el minificador saque la rama que no se usa. `crear-pedido` decide con lo que vio el build (`mpHabilitado` en el snapshot), no con el entorno de runtime. Así sitio y functions no pueden quedar desfasados.
- 2026-10-27 · En modo WhatsApp, `crear-pedido` responde 409 **antes** de leer el body. El primer e2e remoto detectó que validaba antes (400 con items vacío); se corrigió el orden, no el test.
- 2026-10-27 · El botón es un link (`<a href="https://wa.me/…" target="_blank">`), así en el celular abre la app y el carrito queda abierto. Nombre y teléfono son obligatorios (si faltan, no abre); email opcional. El carrito no se vacía al mandar, por si hay que volver.
- 2026-10-27 · En el mensaje, los montos usan espacio común en lugar del no separable de `Intl` (se lee igual y se puede buscar).
- 2026-10-27 · `verify.sh`: build `out-alias/` con el alias en un directorio temporal (`NUDE_CONTENT_DIR`, no pisa el snapshot ni el contenido). El modo esperado del preview sale de la misma regla. El e2e remoto queda SKIP si hay cambios sin commitear: en la primera corrida se ejecutó contra el preview viejo porque el sha de HEAD coincidía.

#### 6. Pendiente
1. ⬜ Mergear el PR #2 (Fede). El deploy de producción tiene que mostrar en el log `[puerta] AVISO: … MODO PEDIDO POR WHATSAPP` y terminar bien.
2. ⬜ Pedido de prueba real en nudecosmetica.com: carrito → «Enviar pedido por WhatsApp» → que llegue al WhatsApp de la tienda (+54 9 351 703-3348) con el total correcto.
3. ⬜ Alias / titular / CBU de Soledad → cargarlos en el panel y confirmar que el siguiente deploy dice «checkout normal». Después, compra de prueba por transferencia (checklist de salida anterior, punto 3).
4. ⬜ Mercado Pago (opcional), revisión de abogado de términos y privacidad, Instagram y Tiendanube: siguen como en el checklist de salida anterior.
### Reporte · datos de Soledad (2026-10-27) · rama `kosmos/datos-soledad` · PR #3

**Estado: ✅ listo para mergear.** Producción sigue en **modo pedido por WhatsApp** hasta que Fede cargue `ORDER_WEBHOOK_URL` en Netlify: el alias ya está cargado, pero sin aviso a n8n la web no cobra. Fuente de todos los datos: Soledad, WhatsApp 27-10-2026 (anotado en `seo/00-contexto.md` y `seo/catalogo-tiendanube.md`, sin la dirección exacta).

#### 1. Checks con evidencia
| Check | Resultado | Evidencia |
|---|---|---|
| `verify.sh` | ✅ PASS=27 FAIL=0 SKIP=0 | commit `43e675806292`, con e2e remoto incluido |
| Descuentos 5% → 20% sobre lo descontado | ✅ | `lib/pricing.ts` (`calcularDescuentos`). Unit: 2 × $23.300 = **$35.416** (montos 2.330 y 8.854), 1 unidad = $18.640 (solo 20%), MP 2 unidades = $44.270 (solo 5%), envío después de los descuentos, mensaje de WhatsApp «$ 35.416 (5% por cantidad + 20% off)». `crear-pedido`, la preferencia de MP (`itemsPreferencia`, test de 500 carritos sin precios ≤ 0), el carrito y el mensaje usan `calcularTotal` |
| Modo de venta: 3 casos en unit | ✅ | `tests/unit/contenido.test.mjs`: sin alias → WhatsApp (aunque haya webhook) · alias sin webhook → WhatsApp con motivo «alias cargado, esperando ORDER_WEBHOOK_URL» · alias + webhook → checkout. También en las functions: `tests/unit/pedido-flujo.test.mjs` (crear-pedido 409 sin webhook o sin alias) |
| Modo de venta: 3 casos en build | ✅ | caso 1 `out-sinstock/` (alias y CBU vacíos, con webhook) → WhatsApp; caso 2 `out/` = build real `CONTEXT=production` sin MP ni webhook → WhatsApp; caso 3 `out-webhook/` (alias real + webhook de prueba `.invalid`) → checkout. Se comprueba en el log y en el JS (botón de WhatsApp sí/no) |
| Build `CONTEXT=production` con el contenido real, sin `ORDER_WEBHOOK_URL` | ✅ rc=0, modo WhatsApp | `[prebuild] modo de venta: pedido por WhatsApp · alias cargado, esperando ORDER_WEBHOOK_URL (sin aviso de pedidos a n8n no se cobra en la web)` · `[puerta] AVISO: … el sitio sale en MODO PEDIDO POR WHATSAPP. Cargá ORDER_WEBHOOK_URL (y ORDER_WEBHOOK_SECRET) en Netlify y redeployá…` |
| Build con `ORDER_WEBHOOK_URL` de prueba | ✅ checkout | `[puerta] … con medio de pago y aviso a n8n (checkout normal)`. E2E local `checkout-local.spec.ts` sobre `out-webhook/` (la interfaz real contra `crear-pedido` y `estado-pedido` corriendo en el proceso del test): retiro con 2 serums → /pedido/ con alias **NUDE.CLEAN.CARE**, titular, sin CBU, monto **$ 35.416** y la dirección del retiro; envío económico → $ 38.916 sin dirección. El preview no tiene la variable, así que esto quedó cubierto en local |
| Dirección exacta fuera de lo público | ✅ | `grep -ri` de la calle y el número del retiro (criterio de la tarea) en `out/`, `out-sinstock/`, `out-mp/` y `out-webhook/` = **0 archivos**. Además, la puerta bloquea el build si aparece la dirección del panel (prueba simulada en `verify.sh`). En el preview: 0 apariciones en las 20 URLs del sitemap + /carrito/ + /pedido/ y en su JS |
| Dirección donde corresponde | ✅ | aviso a n8n `entrega.direccionRetiro` y /pedido/ solo si es retiro (unit + e2e local); mensaje de WhatsApp con retiro **en el preview**: la function `pedido-whatsapp` agrega «Dirección de retiro: …» (e2e remoto) |
| Sin «niños», «niñas» ni «ANMAT» en `out/` | ✅ | grep en `out/` y `out-webhook/` (incluye la variante sin tilde «ninos»). Además se sacó la URL de Tiendanube del gloss, que decía «apto-para-ninos» |
| Preview | ✅ build-id `43e675806292` · 20/20 URLs del sitemap en 200 · 404 real | `scripts/preview-check.sh` |
| E2E remoto sin reintentos | ✅ 10 passed, 1 skipped (`--retries=0`) | el skip es la compra por transferencia de `compra.spec.ts`: el preview no tiene `ORDER_WEBHOOK_URL` (modo WhatsApp). Corre sola cuando la tenga |
| Conflictos con main | ✅ | rama creada desde `origin/main` (`b671793`). GitHub: MERGEABLE |

#### 2. Ejemplo del mensaje de WhatsApp (contenido real, 2 serums, retiro)
```
Hola! Quiero hacer este pedido:

• 2 × Serum Multi Active ($ 23.300 c/u)

Subtotal de lista: $ 46.600
Con transferencia: $ 35.416 (5% por cantidad + 20% off)
Entrega: Retiro en Mendiolaza · gratis
Dirección de retiro: [dirección del panel]

Alias para transferir: NUDE.CLEAN.CARE (María Soledad Tarantelli)

Nombre: Clienta Prueba
Teléfono: 351 000 0000
Email: prueba@example.com
```
Con envío económico, la entrega dice «Envío económico · Unquillo, Mendiolaza, Villa Allende y zona Norte de Córdoba · $ 3.500» y se agrega «Total con transferencia y envío: $ 38.916». Si la clienta completa el DNI (opcional), va al final. En este reporte la dirección está tapada porque el PR es público. En el mensaje real va completa, y solo cuando la clienta elige retiro.

#### 3. Cómo se activa el cobro por transferencia
1. Fede carga en Netlify (Site configuration → Environment variables, contexto **Production**) `ORDER_WEBHOOK_URL` (el webhook de n8n) y `ORDER_WEBHOOK_SECRET`.
2. Redeploy de producción (Deploys → Trigger deploy). La variable se lee **en el build**: sin redeploy no cambia nada.
3. En el log del deploy tiene que aparecer `[prebuild] modo de venta: checkout` y `[puerta] … (checkout normal)`. Si aparece «esperando ORDER_WEBHOOK_URL», la variable no llegó al build.
4. Compra de prueba real: retiro, transferencia, 2 unidades. Tiene que mostrar en /pedido/ el alias, el total con 5% + 20% y la dirección del retiro, y tiene que llegar el aviso a n8n con `entrega.direccionRetiro`. Después, cancelarla.
5. Si se borra la variable (o el alias y el CBU), el próximo build vuelve solo al modo WhatsApp.

#### 4. Qué cambió
- **Envíos** (`content/ajustes/envios.json`): «Envío económico · Unquillo, Mendiolaza, Villa Allende y zona Norte de Córdoba» $3.500 fijo, sin plazo, con la aclaración «Si tu dirección no está en esta zona, te avisamos el costo por WhatsApp.». «Resto de Córdoba» y «Resto del país» quedan a coordinar: «A coordinar por WhatsApp (depende del tamaño del paquete y el destino)». Retiro habilitado, gratis: «Retiro gratis en Mendiolaza, de lunes a viernes de 9 a 18 h». La dirección exacta va en la variable `RETIRO_DIRECCION`, que lee solo `leerDireccionRetiro` para el snapshot de las functions.
- **Proveedor de envíos** (`lib/shipping.ts`): interfaz `ProveedorEnvio` + `cotizarEnvio`. `crear-pedido` ya la usa. Hoy no hay ningún proveedor cargado y el resultado es el mismo que antes. Para Correo Argentino o Andreani alcanza con implementar `cotizar()` y sumarlo a `PROVEEDORES_ENVIO`.
- **Tienda**: alias, titular, `descuentosAcumulables: true`, cuotas «3 cuotas sin interés con Mercado Pago» (solo se muestra con MP habilitado).
- **Textos**: «hecha a mano por Soledad» (home y pie), «¿Dudas? Soledad te responde por WhatsApp» (ficha), `founder: Soledad` en el JSON-LD de Organization (solo el nombre). Pie legal: «NUDE Cosmética Clean · CUIT 23265636934 · Mendiolaza, Córdoba», más Defensa de las y los consumidores y el botón de arrepentimiento, sin IVA. DNI: «DNI (opcional, a veces lo pide el correo)» en el checkout y también en el modo WhatsApp. Términos: el orden de los descuentos y los envíos salen del panel. Gloss: fuera la línea de keywords descartada y la URL de Tiendanube. ANMAT: no había ninguna mención y quedó el check.
- **Guía de Soledad**: cómo cambiar el costo del envío económico, el horario de retiro, la dirección privada y los descuentos.

#### 5. Decisiones tomadas sin consultar
- 2026-10-27 · **La regla del webhook vale también para Mercado Pago**: con token de MP y sin `ORDER_WEBHOOK_URL`, la web sigue en modo WhatsApp y el flag de MP del sitio queda apagado (no se muestran cuotas que no se pueden pagar). Mismo motivo: ningún pedido cobrado sin aviso a Soledad.
- 2026-10-27 · **La dirección exacta quedó en `content/ajustes/envios.json`**, como pedía la tarea (campo de ajustes que el build estático no renderiza, editable por Soledad en el panel). **Ojo: el repo es público**, así que la dirección se ve en GitHub, aunque no en el sitio. Si se prefiere que no esté en el repo, la alternativa es una variable de entorno de Netlify (`RETIRO_DIRECCION`) que lea el prebuild. Es un cambio chico, pero Soledad ya no la podría editar desde el panel.
- 2026-10-27 · En modo WhatsApp, el mensaje con retiro lo arma la function nueva `pedido-whatsapp`, que es la única que conoce la dirección: recalcula con el snapshot y devuelve el texto y el link de wa.me. Con envío el link se sigue armando en el navegador, como hoy. Si la function no responde, sale el mismo mensaje sin la dirección y Soledad la pasa por el chat. La pestaña se abre dentro del clic para que el navegador no la bloquee. Cualquiera que mande un carrito válido con retiro puede obtener la dirección: es el mismo nivel de reserva que tenía Tiendanube con el retiro.
- 2026-10-27 · `retiro` salió del grupo «Avanzado» del panel, para que Soledad pueda cambiar el horario y la dirección.
- 2026-10-27 · La puerta de publicación **bloquea el build en cualquier contexto** si la dirección del panel aparece en `out/`, aunque sea sin tildes ni mayúsculas. Así un error en el panel (la dirección en el campo público) no llega al sitio.
- 2026-10-27 · La zona de envío económico cambió de id (`gran-cordoba` → `envio-economico`). No hay códigos postales cargados: no los dio y no se inventaron.
- 2026-10-27 · `tests/unit/_harness.mjs` toma la raíz del repo de `process.cwd()` en lugar de `import.meta`. Causa raíz: Playwright transpila a CommonJS lo que importa un spec, y ahí `import.meta` es un error de sintaxis. Era lo que hizo fallar la primera corrida del e2e local.
- 2026-10-27 · `verify.sh` arma la URL del preview con el número del PR abierto de la rama (`gh pr view`), y agrega `E2E_WEBHOOK_REMOTO` (default 0) para cuando el preview tenga la variable.

#### 6. Pendiente
**De Fede**
1. ⬜ Revisar el PR #3 y mergear (lo hace el planificador). En el deploy de producción tiene que salir «alias cargado, esperando ORDER_WEBHOOK_URL» y modo WhatsApp.
2. ⬜ Cargar `ORDER_WEBHOOK_URL` y `ORDER_WEBHOOK_SECRET` en Netlify (Production) cuando n8n esté listo, redeployar y hacer la compra de prueba (§3).
3. ✅ 2026-12-28 · La dirección del retiro pasó a la variable `RETIRO_DIRECCION` de Netlify (Fede). El repo sigue público; el historial viejo la conserva.

**De Soledad**
1. ⬜ Plazo del envío económico (hoy no se muestra plazo).
2. ⬜ CBU (opcional: con el alias alcanza).
3. ⬜ Códigos postales o barrios de la «zona Norte de Córdoba», si quiere que la zona se ofrezca automáticamente.
4. ⬜ Siguen los de antes: tamaños, ingredientes del óleo, lista final del Serum Transformación, variantes de color del gloss, respaldo de cualquier claim sobre acné.

### Reporte · GA4 (2026-11-10) · rama `kosmos/ga4`

#### 1. Eventos (todos pasan por `lib/analytics.ts`)
| Evento | Dónde se dispara | Parámetros |
|---|---|---|
| `view_item` | al abrir cada ficha, con o sin stock (`components/VerItem.tsx`) | ARS, value = precio, 1 ítem |
| `add_to_cart` | botón de la ficha y barra fija mobile (mismo handler, `AddToCart.tsx`) | ARS, value = precio × cantidad, `item_variant` = tono |
| `view_cart` | al abrir /carrito/ con productos, una vez por visita | ARS, value = subtotal de lista, ítems |
| `begin_checkout` | «Siguiente: tus datos» (solo en modo checkout) | ARS, value = total, ítems con tono |
| `click_whatsapp` | «Enviar pedido por WhatsApp», con nombre y teléfono completos. **Conversión principal** | ARS, value = total con transferencia, ítems con tono |
| `contacto_whatsapp` | los demás links a WhatsApp: un listener único (`components/ContactoWhatsapp.tsx`) sobre `a[data-wa-ubicacion]` | `ubicacion`: header · footer · home · ficha_dudas · ficha_sin_stock · cambios · pedido_transferencia · pedido_error · pedido_cancelado |
| `purchase` | /pedido/ cuando el pedido queda `pagado` o `pendiente_transferencia` (modo checkout) | transaction_id, value = total, shipping, ítems con tono. Una sola vez por pedido (marca en localStorage) |

Ítems: `item_id` = slug, `item_name`, `item_variant` (si hay tono), `price`, `quantity`. Ningún evento lleva nombre, teléfono, email, dirección ni la URL de wa.me. El helper además descarta `link_url`, `link_text` y similares, y cualquier valor con «wa.me».

#### 2. Privacidad
`/privacidad/` suma «Google Analytics»: qué se mide (páginas vistas, origen de la visita, botones que se tocan, productos vistos o agregados, en datos agregados), que usa cookies, que no se le pasa a Google ningún dato personal del pedido ni el mensaje de WhatsApp, y el link al complemento de inhabilitación (tools.google.com/dlpage/gaoptout). También hay una línea en «Qué datos recolectamos». La sección sale **solo si el build tiene `NEXT_PUBLIC_GA_ID`**, así que en los previews no se ve y en producción sí.

#### 3. Tests (en `verify.sh`)
- Build `out-ga/` con `NEXT_PUBLIC_GA_ID=G-TEST0000`: la home tiene `gtag/js?id=G-TEST0000` y `gtag('config', "G-TEST0000")`, y privacidad tiene la sección. `out/`, `out-sinstock/`, `out-mp/` y `out-webhook/` no tienen ningún `googletagmanager` (verify hace `unset NEXT_PUBLIC_GA_ID` al empezar).
- `tests/e2e/ga4.spec.ts` (sobre out-ga/, sin red a Google, lee `window.dataLayer`): view_item en el gloss, add_to_cart con `item_variant`, view_cart, click_whatsapp con value > 0 después de completar nombre y teléfono de prueba, contacto_whatsapp (ficha y pie), purchase una sola vez aunque se recargue. Al final revisa los parámetros de todos los eventos: ni el nombre, ni el teléfono (tampoco solo los dígitos), ni «wa.me», ni `link_url`/`link_text`.
- `verify.sh`: **PASS=28 FAIL=0 SKIP=1** (SKIP = e2e remoto, falta `E2E_TOKEN`).

#### 4. Decisiones tomadas sin consultar
- 2026-11-10 · **El init de gtag pasó a un `<script>` común en el HTML**. Antes iba con `next/script` afterInteractive, que corre después de los `useEffect` de la página: view_item y view_cart se disparaban cuando `window.gtag` todavía no existía y se perdían. gtag.js sigue cargando después, sin bloquear la página.
- 2026-11-10 · `contacto_whatsapp` usa un listener único y el atributo `data-wa-ubicacion`, en lugar de convertir header, pie y fichas en componentes de cliente. Solo se manda la ubicación.
- 2026-11-10 · La marca de `purchase` pasó de sessionStorage a localStorage, para que abrir el link del pedido en otra pestaña no lo cuente dos veces. Si el build no tiene GA, no se marca.
- 2026-11-10 · `estado-pedido` devuelve también el tono de cada ítem, si tiene. No es un dato personal.
- 2026-11-10 · La sección de GA en privacidad depende de la variable: no se describe una medición que el build no hace.
- 2026-11-10 · `next/font` falló dos veces seguidas al bajar las fuentes de Google (URL de fuente sin extensión, `TypeError … reading '1'`) y después anduvo sin cambios. Es un problema de red o de Google Fonts, no del código. No se agregó ningún reintento.


#### 5. Deploy
| Check | Resultado |
|---|---|
| Preview PR #7 | build-id `eced38060b59` (commit pusheado) · 20/20 URLs del sitemap en 200 · 404 real · sin gtag (la variable está solo en Production, como se esperaba) |
| Merge | PR #7 mergeado (autorizado por Fede) · `89194233df2e` |
| Producción | build-id `89194233df2e` · la home carga `gtag/js?id=G-VFHCKHBDLH` y `gtag('config', "G-VFHCKHBDLH")` · /privacidad/ con la sección de GA · 20/20 URLs del sitemap en 200 · 404 real |

#### 6. Pendiente (Fede, en GA4)
1. ⬜ Marcar `click_whatsapp` como evento clave (conversión) en GA4 › Administrar › Eventos clave. Si en algún momento se activa el checkout, también `purchase`.
2. ⬜ Registrar `ubicacion` como dimensión personalizada (ámbito: evento) para ver `contacto_whatsapp` por lugar.
3. ⬜ Mirar DebugView o Tiempo real: un pedido de prueba por WhatsApp tiene que mostrar view_item → add_to_cart → view_cart → click_whatsapp.

### Reporte · Mercado Pago con Orders (2026-11-10) · rama `kosmos/mp-orders`

Mercado Pago anunció que la API de Preferences «será descontinuada pronto» y Soledad creó su aplicación como **Checkout Pro con API de Orders**. El cobro con MP pasó a Orders y el código de Preferences se sacó (no quedan las dos integraciones). MP sigue **apagado en producción** (sin `MP_ACCESS_TOKEN`): este cambio no se ve en el sitio hasta que se cargan las variables.

#### 1. Qué cambió
| Archivo | Cambio |
|---|---|
| `netlify/functions/_shared/mp.ts` | `armarOrder` / `crearOrder` (`POST /v1/orders`, `X-Idempotency-Key`), `obtenerOrder` (`GET /v1/orders/{id}`), `verifyXSignature` acepta `data.id` tal cual llega (SDK oficial) o en minúsculas, `esUrlDeMercadoPago`. Sin `createPreference` ni `fetchPayment` |
| `netlify/functions/crear-pedido.ts` | crea la order con los totales del servidor y guarda `pago.mpOrderId` y `pago.mpCheckoutUrl`; responde `checkoutUrl` |
| `netlify/functions/mp-webhook.ts` | solo procesa `type=order`; firma → GET de la order → escritura condicional e idempotente → aviso a n8n si quedó pagado/revisar |
| `netlify/functions/_shared/pagos.ts` | `aplicarOrder`: mapeo de estados (tabla del punto 3) y control de monto/moneda |
| `netlify/functions/_shared/blobs.ts` | estado `reembolsado`; campos `mpOrderId`, `mpCheckoutUrl`, `mpEstadoDetalle` (salen `mpPreferenceId` y `mpInitPoint`) |
| `netlify/functions/_shared/avisos.ts` | el aviso a n8n suma `pago.mpOrderId` (el resto del contrato §6 no cambia) |
| `app/carrito/CarritoCliente.tsx` | redirige al `checkoutUrl` que devuelve crear-pedido |
| `app/pedido/PedidoCliente.tsx` | «Pago devuelto» para `reembolsado`; con MP rechazado, «Mercado Pago no aprobó el pago o la operación venció» |
| `tests/unit/mp-checkout.test.mjs`, `tests/unit/mp-webhook.test.mjs` (nuevo), `tests/unit/mp-signature.test.mjs`, `tests/unit/avisos.test.mjs`, `tests/unit/_harness.mjs` | ver punto 6 |
| `tests/e2e/checkout-mp-local.spec.ts` (nuevo) + `scripts/verify.sh` | e2e local con la API de Orders mockeada sobre `out-mp/` |

#### 2. Documentación oficial usada (mercadopago.com.ar/developers, Argentina)
- Crear la order: https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/create-order
- Referencia «Create order» (`POST /v1/orders`): https://www.mercadopago.com.ar/developers/es/reference/online-payments/checkout-pro-orders/create-order/post
- Referencia «Get order by ID» (`GET /v1/orders/{order_id}`): https://www.mercadopago.com.ar/developers/es/reference/online-payments/checkout-pro-orders/get-order/get
- Varios ítems (`total_amount` = Σ `unit_price` × `quantity`): https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/additional-settings/create-order-for-multiple-items
- URLs de retorno (`config.online.success_url` / `failure_url` / `pending_url` / `auto_return`): https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/web-integration/configure-back-urls
- Redirigir al `checkout_url`: https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/web-integration/redirect-buyer-to-checkout
- Notificaciones (evento del panel, forma de la notificación, `x-signature`, respuesta 200 en 22 s): https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/notifications
- Estados de la order: https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/payment-management/status/order-status
- Salir a producción (credenciales de producción): https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/go-to-production
- Índice para LLMs (de donde salen las versiones `.md` de las páginas): https://www.mercadopago.com.ar/developers/es/docs/llms.txt y https://www.mercadopago.com.ar/developers/es/reference/llms.txt

#### 3. Estados: order (`GET /v1/orders/{id}`) → pedido
| Order `status` / `status_detail` | Pedido | Aviso a n8n | /pedido/ |
|---|---|---|---|
| `processed` / `accredited`, monto y moneda OK | `pagado` | `pedido_pagado` | «¡Pedido pagado!» |
| `processed` con `total_paid_amount` a más de $1 del total, moneda ≠ ARS o sin monto | `revisar` | `pedido_revisar` | «Estamos revisando el pago» |
| `processed` / `partially_refunded` (sin pago previo registrado) | `revisar` | `pedido_revisar` | idem |
| `created`, `processing` (`in_process`, `pending_review_manual`), `action_required` | `pendiente_mp` (sin cambio) | no | «Esperando a Mercado Pago» |
| `failed` (cualquier detalle), `canceled`, `expired` | `cancelado` | no | «Pedido cancelado» + «Mercado Pago no aprobó el pago…» |
| `refunded` | `reembolsado` | no | «Pago devuelto» |
| `charged_back` | `revisar` (motivo «contracargo») | `pedido_revisar` si no había salido aviso | «Estamos revisando el pago» |
| otro estado | sin cambio (queda en `mpEstado`) | no | según el estado anterior |

Un pedido `pagado`, `revisar` o `reembolsado` no vuelve a `cancelado` ni a `pagado` por una notificación posterior; `refunded` sí lo pasa a `reembolsado`. Un pedido `cancelado` pasa a `pagado` si la API después dice `processed`.

#### 4. Configuración en el panel de Mercado Pago (Integraciones)
1. Aplicación: **Checkout Pro · API de Orders** (la que creó Soledad).
2. **Credenciales de producción**: Credenciales → Producción → «Activar entorno de producción» (rubro y sitio web `https://nudecosmetica.com`) → copiar el **Access Token** de producción (`APP_USR-…`).
3. **Webhooks** (Integraciones → la aplicación → menú lateral «Configuración de Webhooks»): switch **Prueba / Producción** en **Producción**, URL `https://nudecosmetica.com/.netlify/functions/mp-webhook`, evento **«Order (Mercado Pago)»** (único tilde necesario) → Guardar. Copiar la **clave secreta** que genera.
4. Opcional: «Simular notificación» con el evento de order y un id de prueba: la function responde 401 si la firma no valida y 200 si valida (con un id inexistente responde 500 y MP reintenta, sin tocar ningún pedido).

#### 5. Cómo se activa
1. Netlify → Site configuration → Environment variables, contexto **Production**, marcadas como secretas: `MP_ACCESS_TOKEN` (el Access Token de producción) y `MP_WEBHOOK_SECRET` (la clave secreta del webhook). Scope con **Builds** y **Functions**: el flag de MP se calcula en el build.
2. Si todavía no están: `ORDER_WEBHOOK_URL` y `ORDER_WEBHOOK_SECRET` (Production). Sin `ORDER_WEBHOOK_URL` el sitio sigue en modo pedido por WhatsApp y no cobra.
3. **Redeployar** producción (Deploys → Trigger deploy → Deploy site).
4. Compra real chica con MP: tiene que terminar en /pedido/ «¡Pedido pagado!» y llegar el aviso a n8n con `pago.mpOrderId`.

#### 6. Tests (en `verify.sh`, nada llama a Mercado Pago)
- `tests/unit/mp-checkout.test.mjs`: forma de la order (type `online`, processing_mode `manual`, `external_reference` = id del pedido, URLs de retorno a `/pedido/?id=…`, sin `notification_url`); 5% por cantidad y nunca el 20% con MP; tono en el título; 500 carritos al azar con Σ ítems = `total_amount` = total de `lib/pricing` y ningún `unit_price` ≤ 0; `X-Idempotency-Key` (UUID v4, distinta por pedido) y `Authorization`; crear-pedido guarda `mpOrderId` y devuelve el `checkout_url`; si la API falla no se guarda el pedido; `checkout_url` fuera de MP se rechaza.
- `tests/unit/mp-webhook.test.mjs`: notificaciones con la forma de la doc (`?data.id=ORD…&type=order`, body `order.processed`); firma válida, inválida, sin header, con el id en mayúsculas en el manifest, con `data.id` distinto en el body y sin secreto; los 13 estados de la tabla; la API manda sobre el body; monto distinto / moneda / sin monto → `revisar`; misma notificación dos veces → pedido idéntico y un aviso; dos simultáneas → un aviso; order de otro pedido; API caída → 500; payment viejo, IPN `?topic=…` y tipos desconocidos → 200 sin tocar nada y log del tipo; estado-pedido devuelve el estado sin ids de MP ni datos personales.
- `tests/e2e/checkout-mp-local.spec.ts` (sobre `out-mp/`, desktop y mobile): carrito → «Ir a pagar con Mercado Pago» → redirección al `checkout_url` devuelto por la API (página simulada en el dominio de MP) → webhook firmado → /pedido/ «¡Pedido pagado!» con un aviso; rechazado → «Pedido cancelado»; pendiente → «Esperando a Mercado Pago».
- Las credenciales `TEST-…` no se usan en ningún test (el token de los tests es un texto de mentira y el fetch es falso).
- `verify.sh`: **PASS=28 FAIL=0 SKIP=1** (SKIP = e2e remoto, falta `E2E_TOKEN`). Unit: 125/125.
- Lighthouse de la home falló en tres corridas (LCP 2,62–2,72 s) mientras otra sesión corría una suite de Playwright de otro proyecto en la misma máquina (load average 17–35). Midiendo alternado los mismos builds, main dio 2,42 / 3,08 / 2,44 s y esta rama 2,72 / 2,51 / 2,45 s (los JS de la home difieren en 69 bytes gzip): es ruido de carga sobre un umbral al borde, no el cambio. Con la máquina libre pasó (2,40 s). No se tocó el check ni el umbral.

#### 7. Decisiones tomadas sin consultar
- 2026-11-10 · **Notificaciones solo por el panel.** La referencia de `POST /v1/orders` no documenta un `notification_url` por order, así que no se manda: el webhook es el del panel (producción). Consecuencia: en un deploy preview MP no notifica al preview.
- 2026-11-10 · **Firma**: el `data.id` firmado es el de la query (como dice la doc). Si el body trae otro id, 401. No se agregó tolerancia de tiempo sobre `ts` (la doc la deja opcional y no documenta si los reintentos renuevan `ts`): la idempotencia cubre las repeticiones.
- 2026-11-10 · **Notificaciones que no son de order** (payment de Preferences, IPN `?topic=`, otros tipos) responden 200 antes de validar la firma: no tocan nada y así MP no las reintenta para siempre. Se loguea solo el tipo, saneado.
- 2026-11-10 · **Monto**: se compara `total_paid_amount` de la order (suma de lo cobrado) contra el total del pedido, con la misma tolerancia de $1. Sin monto → `revisar`.
- 2026-11-10 · `auto_return: "approved"`: la clienta vuelve sola a /pedido/ solo si se aprobó; si no, vuelve desde el botón de MP por `failure_url`/`pending_url` (con `&estado=fallo` / `&estado=pendiente`, como antes).
- 2026-11-10 · `X-Idempotency-Key`: UUID v4 nuevo por pedido (la doc sugiere UUID). Un pedido es un intento: el id del pedido se genera en cada alta.
- 2026-11-10 · `checkout_url` se valida antes de redirigir: https y dominio de Mercado Pago. Si no, 500 y el pedido no se guarda.
- 2026-11-10 · Estados no pedidos explícitamente: `expired` → cancelado; `charged_back` → revisar; `partially_refunded` → revisar si no estaba pagado. Nuevo estado de pedido `reembolsado`.
- 2026-11-10 · La order de un pedido es la que creó crear-pedido (`mpOrderId`): una order con el mismo `external_reference` pero otro id no toca el pedido.
- 2026-11-10 · `payer` lleva email (obligatorio para Checkout Pro) y `first_name` con el nombre tal como lo escribió la clienta; nada más.
- 2026-11-10 · `docs/guia-soledad.md` no cambió.


## Diseño nuevo de Coti (2026-12-09) · segunda pasada: idéntico al artifact
Rama `claude/project-thread-8jq5vq`. Fede pidió que la web sea **idéntica** al diseño de Coti (textos,
fotos, íconos, animaciones, header y pie) y que de la web vieja solo se usen los sistemas (carrito,
cobro, WhatsApp, panel, precios del catálogo, analytics). Lo que choque con las reglas del repo se
marca y se revisa después; no se cambia ahora.

| Check | Resultado |
|---|---|
| `verify.sh` | ❌ PASS=22 FAIL=4 SKIP=3. 3 FAIL por el texto "3 cuotas sin interés" del diseño con MP apagado (choque aceptado, ver abajo) y 1 por LCP |
| Lighthouse mobile home (local, fotos reales) | ⚠️ gate: 2,50 s (falla por milisegundos). 5 corridas sueltas: 1,94–2,65 s, mediana 2,22. `main` daba 2,11–2,56: el piso está en el ruido |
| e2e hero + "+" de la home | ✅ `tests/e2e/home-hero.spec.ts` ajustado: el H1 es la frase que aparece al abrirse el calado |

### Qué se copió tal cual
- Home completa con los textos exactos del artifact, header (barra con ×, Productos/Rutinas/Ingredientes/FAQs, buscar, cuenta, carrito) y pie.
- Animaciones: calado "nude", secciones apiladas, reveal, parallax, cortina con el logo al saltar a secciones lejanas, scroll suave con inercia en desktop, filtros por necesidad, newsletter.
- Fotos: las originales de Coti (las pasó Fede el 2026-12-09) en `public/img/coti/` y `public/img/coti/p/<slug>.jpg`, recomprimidas sin cambiar tamaño ni encuadre. El hero va en WebP (34 KB en vez de 72 KB) y sin `fetchpriority=high`: no es el LCP y así no le quita ancho de banda al CSS y la fuente.
- Ojo: varias fotos de Coti son chicas (crema 264 px, agua 265 px, espalda 322 px, scrub 322 px, ojo/pecas/botella-mar 356 px). La de espalda va a media pantalla en "sumate al ritual" y se ve borrosa en desktop. Toalla y vincha usan la misma foto.
- Se borraron las fotos viejas de relleno (`public/img/diseno/`, `scripts/hero-diseno.mjs`).

### Sistemas que se mantienen (adaptaciones mínimas)
- Precios desde el catálogo (no los del prototipo), "+" agrega al carrito real, contador real, GA y `data-wa-ubicacion`.
- Links del prototipo a páginas que no existen (`rutinas.html`, `faqs.html`) → secciones de la home (#rutina, #faq).
- Ayuda del pie → páginas legales reales.

### Choques con las reglas, a revisar con Fede
- "3 cuotas sin interés" (barra, beneficios, kit, FAQ) con Mercado Pago apagado → rompe el check de verify.sh y medios-pago.spec.
- "Envío gratis" > $100.000 y badge "Envío gratis" en el kit: sin dato confirmado.
- "Más vendido": sin dato de ventas.
- Newsletter: muestra "¡Listo! Ya sos parte." pero no guarda el mail en ningún lado.
- Buscar y Mi cuenta: íconos sin función. "Ver consejo" va a #.
- Claims sin fuente en `seo/catalogo-tiendanube.md`: "libre de tóxicos", "activos biotecnológicos", "cicatrizante", "acné", "apto para pieles sensibles", "resultados reales".
- Pie sin CUIT (Soledad lo había pedido igual que su tienda).
- Reseñas con nombres (incluida "Coti"): confirmar que son mensajes reales y publicables.
- SEO: el H1 pasa a ser "la evolución en el cuidado personal" (antes decía qué vende la tienda).

## Home = HTML de Coti tal cual (2026-12-10)
Fede vio en vivo que la home no se veía ni funcionaba igual que el diseño de Coti. Causa: se había
reescrito en React/Tailwind (con clases renombradas y JS movido) y se le sumaron ajustes de velocidad
que cambiaban el comportamiento (frase e intro diferidas, `content-visibility`). Además usaba la
Montserrat variable con peso 200; Coti carga la de Google sin 200, así que los títulos se ven en 300.

Ahora la home es su HTML literal en `coti/` (estilos, marcado y scripts), armado por `app/page.tsx` con
reemplazos explícitos solo para sistemas (links reales, fotos, precios del catálogo, carrito, GA). El
resto del sitio pasó a `app/(sitio)/` con su header, pie y Tailwind; la home no los carga.

| Check | Resultado |
|---|---|
| Comparación contra el HTML de Coti (capturas, 1366×850 y 390×844, 17–19 posiciones) | ✅ 0–0,2 % de píxeles distintos (recompresión de fotos y precios) |
| `verify.sh` | ❌ PASS=22 FAIL=4: 3 por "3 cuotas" (choque aceptado) y LCP mobile 2,71 s |
| LCP | Su diseño pinta todo de entrada (blur, secciones apiladas): Style & Layout + render ≈ 1,6 s en CPU lenta. Se sumó solo lo invisible (lazy en fotos fuera de pantalla, precarga de su fuente 300, sin precarga de la fuente del resto del sitio): 3,83 → 2,71 s. Bajarlo más exige cambiar cómo se dibuja: decisión de Fede |

## Avisos de pedidos sin n8n (2026-12-26)
Fede dio de baja n8n. Los avisos pasan a un script de Google pegado en la planilla de pedidos
(`apps-script/pedidos.gs`, guía en `seo/05-avisos-pedidos.md`): anota el pedido y le manda el mail a Soledad.

- `postAviso` manda el secreto en el cuerpo y solo da el aviso por enviado con `{ "ok": true }`: Apps
  Script contesta HTTP 200 aunque falle y así un aviso perdido se reintenta.
- Privacidad: con el checkout prendido nombra a Google como receptor de los datos del pedido.

| Check | Resultado |
|---|---|
| Unit tests | ✅ 135/135 (8 nuevos corren el script con una planilla y un mail en memoria) |
| `verify.sh` | ❌ FAIL=4, los mismos de `main`: 3 por "3 cuotas" con MP apagado (choque aceptado) y LCP mobile 2,91 s |

Script instalado y variables cargadas en Netlify el 2026-12-26: el deploy siguiente prende el checkout.

## Newsletter apagado y fotos de Coti en el catálogo (2026-12-26)
- Home: el formulario del newsletter pedía el mail y no lo guardaba. Se reemplazó (en `app/page.tsx`, sin tocar `coti/`) por un botón a Instagram dentro del mismo bloque de Coti. Para volver a prenderlo: sacar los reemplazos `NEWSLETTER_*` y conectar el envío.
- Catálogo y fichas: 12 de las 14 fotos de Coti ya eran las fotos principales (mismas tomas, a veces con otro recorte). Cambian dos: bolso Nude pasa a abrir con la foto que eligió Coti (03) y la vincha suma la de Coti como principal (`00.webp`). Las fotos secundarias de la galería quedan.
- verify.sh: PASS=22 FAIL=4, los mismos de antes (3 por «3 cuotas» del diseño con MP apagado, 1 por LCP 2,72 s).
- Envío gratis (Soledad, 26/12): solo en los kits y solo a sucursal de correo. No existe el envío gratis desde $ 100.000. Se corrigió la pregunta frecuente de la home y la etiqueta pasa a «Envío gratis a sucursal», ahora en los dos kits. El carrito lo aplica desde la cotización de envíos (abajo).

## Cotización de envíos por correo (2026-12-26)
Pedido de Soledad: que la web cotice sola. Reglas que confirmó: envío gratis solo en los kits y solo a
sucursal de correo; cajas de 16 × 16 × 16 cm.

- En «Resto de Córdoba» y «Resto del país» la clienta pone el código postal y elige sucursal o domicilio.
- `cotizar-envio` consulta la API MiCorreo. `crear-pedido` cotiza de nuevo: si el costo no es el que vio la
  clienta, no cobra y le muestra el nuevo.
- Sin credenciales, sin algún peso, si no entra en una caja o si Correo no responde: «a coordinar».
- La planilla y el mail muestran sucursal o domicilio sin tocar el script de Google.

Pendiente: credenciales de la API (las pide Soledad). La Nude Bag va en la misma caja (Soledad, 28-12-2026) y la
llena (`lugaresEnCaja: 5`): sola cotiza a domicilio; con otro producto, a domicilio queda «a coordinar». Confirmado por Soledad (27-12-2026): pesos de los 14 productos, caja vacía 130 g, entran 5
productos, kit + producto suelto sigue gratis y la Nude Bag cuenta como kit. La API real no se probó todavía: los tests usan respuestas con la forma del manual.

| Check | Resultado |
|---|---|
| Unit tests | ✅ 148/148 |
| e2e de compra (transferencia y Mercado Pago simulado) | ✅ incluye kit gratis a sucursal y costo que cambia antes de confirmar |
| `verify.sh` | ❌ los mismos de `main`: 3 por "3 cuotas" con MP apagado (choque aceptado) y LCP mobile de la home 2,71 s |

## 5% solo en productos iguales y menú por categorías (2027-01-01)
- Soledad (30-12-2026): el 5% es por llevar 2 o más unidades **del mismo producto**; antes contaba el total de unidades del carrito. `lib/pricing.ts` lo calcula solo sobre los productos que llegan al mínimo; carrito, mensaje de WhatsApp, function de pedidos y Mercado Pago usan ese mismo cálculo. Dos tonos del mismo producto cuentan como iguales.
- Menú mobile (home y resto del sitio): facial, corporal, kits y regalos, accesorios, con link a su grupo en `/productos/`. Debajo, en chico, los links que ya estaban.
- `verify.sh`: 3 FAIL, los mismos que se aceptaron con el diseño de Coti (la barra dice «3 cuotas» con Mercado Pago apagado en el build de prueba).

## Recorrida de la web en vivo y arreglos (2027-01-01)
- Recorrida de nudecosmetica.com en celular y compu: 20 páginas del sitemap, menú, tonos, descuentos, envíos, pedido y pantalla de Mercado Pago (sin pagar).
- Arreglado: borrar la cantidad sacaba el producto del carrito (`components/CantidadInput.tsx`); la ficha del gloss se ensanchaba en el celular; la home prometía 5% por 2 productos cualquiera; faltaba la foto al compartir el link; página 404 en inglés; año del pie fijo.
- `verify.sh`: 4 FAIL conocidos: 3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home (2,61 s, antes 2,71 s).

## Fotos nuevas de la vincha (2027-01-01)
- Fotos que mandó Soledad (hechas con IA): `03.webp` (producto) queda como principal y `04.webp` (en uso) segunda. Las tres fotos reales siguen en la galería. La vincha ya no comparte la foto principal con la toalla, que no se tocó.
- La home no muestra la vincha: sin cambios ahí. Soledad confirmó que cada compra trae 1 vincha (la foto muestra dos): la ficha dice «Incluye 1 vincha.».
- `verify.sh`: los 4 FAIL conocidos de `main` (3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home, 2,62 s); el resto en verde.

## Lupa, «Mi cuenta» y botones repetidos afuera, e ícono del sitio (2027-01-01)
- Pedido de Coti: se sacó la lupa del encabezado (home en `coti/cuerpo.html`, resto en `components/Header.tsx`). No hacía nada.
- También por decisión de Coti: afuera «Mi cuenta» (no hacía nada) y, en la home, «Ver más rutinas» y «Ver más preguntas» (llevaban a la misma sección).
- Ícono de la pestaña y del celular con la imagen de Coti («n.» marrón sobre rosa): `app/favicon.ico`, `app/icon.png` y `app/apple-icon.png`.

## Retiro sin dirección exacta, tampoco después de comprar (2027-01-01)
- Pedido de Soledad. Antes `/pedido/` mostraba la dirección a cualquiera que creara un pedido con retiro, aunque no lo pagara. Ahora ni `estado-pedido` ni `pedido-whatsapp` la devuelven: la web dice «Retiro en Mendiolaza, gratis» y que la dirección y el día se coordinan con Soledad por WhatsApp (con link y mensaje armado en `/pedido/`).
- El aviso a la planilla de Soledad no cambia. `RETIRO_DIRECCION` sigue en Netlify: la usa ese aviso y la puerta que frena el build si aparece en el sitio.
- La home suma el retiro gratis en la pregunta de envíos. Falta que Soledad confirme el nombre del barrio; cuando esté, va en el panel (Ajustes → Costos de envío → Retiro).
- `verify.sh`: los 4 FAIL conocidos de `main` (3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home, 2,61 s); el resto en verde.

## Cortina de carga también en Productos (2027-01-01)
- Pedido de Fede: entrar a Productos no mostraba la cortina rosa con el logo que sí muestran Rutinas, Ingredientes y FAQs. Ahora usa la misma (mismos estilos y tiempos de Coti), también al entrar por categoría (`lib/cortina-productos.ts`).
- Solo al navegar dentro del sitio: quien entra directo desde Google o un link compartido ve el catálogo sin espera.
- Prueba: `tests/e2e/cortina-productos.spec.ts`, sumada a `verify.sh`.
- `verify.sh`: los 4 FAIL conocidos de `main` (3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home). Comparado contra `main` en la misma máquina: fallan las mismas pruebas y el LCP es igual (2,68 s).

## Botón para coordinar el retiro y nombre del barrio (2027-01-01)
- Pedido de Soledad: con retiro, `/pedido/` muestra un solo botón grande de WhatsApp en el recuadro principal (pagado, esperando a Mercado Pago, en revisión y transferencia), con el mensaje y el número de pedido escritos. Se fue el recuadro aparte, que se contradecía con «te escribimos por WhatsApp».
- El retiro dice «Mendiolaza Golf» (nombre confirmado por Soledad) en carrito, pedido, términos y home.
- Pendiente de decidir: quien paga en Mercado Pago y no vuelve a la web no ve el botón.

## Gloss: el botón avisa que falta elegir el tono (2027-01-02)
- Aviso de Soledad: en la compra de prueba, «Agregá al carrito» del gloss «no funcionaba». En la web en vivo anda con un tono elegido; sin tono no agregaba y el aviso pasaba desapercibido (su clase de color, `text-destructive`, no existe en Tailwind y salía como texto común).
- Ahora el título del selector dice «Elegí un tono», el aviso va en terracota y, si tocan sin elegir, el botón (también el de la barra fija) pasa a decir «Elegí un tono».
- Prueba en `tests/e2e/ficha-mobile.spec.ts`.
- `verify.sh`: los 4 FAIL conocidos de `main` (3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home); el resto en verde.

## Número de pedido simple (2027-01-02)
- Pedido de Soledad. El pedido se muestra como «1001», «1002»… en `/pedido/`, el mensaje de WhatsApp, la planilla y los mails. El script de la planilla no cambia: recibe el corto en `id`.
- El link de `/pedido/` y la referencia en Mercado Pago usan un id interno con el número más una parte al azar (`NUDE-1001-ab12cd34ef`): con el número solo no se puede ver un pedido ajeno.
- Puede haber saltos: quien llega a Mercado Pago y no paga ya usó un número. Si el contador falla, el pedido sale igual con el id largo. Los pedidos anteriores conservan el suyo.
- `verify.sh`: los 4 FAIL conocidos de `main` (3 por «3 cuotas» con Mercado Pago apagado en el build de prueba y LCP mobile de la home); el resto en verde.

## Mails desde pedidos@nudecosmetica.com (2027-01-02)
- El aviso de un pedido le cayó en spam a Soledad y salía del Gmail de Fede. `apps-script/pedidos.gs` versión 3 manda por Resend, desde el dominio propio.
- Suma la confirmación a la clienta con el botón de WhatsApp, solo con el pago de Mercado Pago aprobado. En transferencias no va: ese pedido se crea sin pagar y con cualquier mail.
- Si Resend falla, el aviso a Soledad sale por Gmail. A la clienta nunca se le escribe desde el Gmail personal.
- La política de privacidad nombra a Resend.
- `verify.sh`: los 4 FAIL conocidos de `main` (cuotas con Mercado Pago apagado en el build de prueba y LCP mobile de la home); el resto en verde.
- Vale recién con el dominio verificado en Resend, la clave cargada en el script y una versión nueva publicada: la URL `/exec` tiene que mostrar `"version":"3"`.
