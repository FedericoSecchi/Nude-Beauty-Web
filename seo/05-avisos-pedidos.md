# 05 · Avisos de pedidos — NUDE

Actualizado: 26-12-2026. Reemplaza al flujo de n8n, que se dio de baja.

> El repo es público: acá no van la URL de la app web, el link a la planilla ni el secreto.

La web manda cada pedido a un script de Google pegado en la planilla **Nude - Pedidos web** (Drive de
Fede). Código: `apps-script/pedidos.gs`. Contrato: `seo/PLAN.md` §6.

## Qué hace el script
1. Compara `secreto` con el que generó la función `preparar`. Si no coincide, responde `ok: false`.
2. Guarda la fila del pedido, o la actualiza si el ID ya está. No toca la columna **Despachado**.
3. Le manda un mail a Soledad, uno solo por pedido y tipo (lo anota en **Mail enviado**).
4. Si el pedido ya está pagado con Mercado Pago, le manda a la clienta la confirmación con un botón de
   WhatsApp, una sola vez (`clienta` en **Mail enviado**; `clienta: falló` si no salió). Por transferencia no:
   cualquiera puede crear ese pedido sin pagar y con cualquier mail. Nunca lleva la dirección de retiro.
5. Responde `ok: true`. Con cualquier otra respuesta la web reintenta sola (10 min, 20, 40… hasta 6 h).

## Instalarlo
1. Planilla → Extensiones → Apps Script → pegar `apps-script/pedidos.gs` → guardar.
2. Ejecutar `preparar`, aceptar los permisos y copiar el secreto del registro.
3. Implementar → Nueva implementación → Aplicación web, ejecutar como «Yo», acceso «Cualquier persona».
4. En Netlify (Production): `ORDER_WEBHOOK_SECRET` con el secreto, `ORDER_WEBHOOK_URL` con la URL que
   termina en `/exec`. La web empieza a cobrar en el siguiente deploy.

Abrir la URL `/exec` en el navegador tiene que mostrar `"servicio":"nude-pedidos"` y la
`version` del archivo (`VERSION`).

## Para tener en cuenta
- Si cambia el código, hay que publicarlo: Implementar → Gestionar implementaciones → editar → versión
  nueva. Así la URL sigue siendo la misma. Con «Nueva implementación» cambia.
- Los mails salen de `pedidos@nudecosmetica.com` por Resend (plan gratis: 100 por día y 3.000 por mes). La
  clave va en Apps Script → Configuración del proyecto → Propiedades del script, como `RESEND_CLAVE`.
- Sin esa clave, el aviso a Soledad sale del Gmail de Fede y a la clienta no se le escribe. Si Resend
  falla, el aviso a Soledad también sale por Gmail.
- Para comprobarlo: ejecutar `probarMail`. Le manda un mail de ejemplo a la cuenta dueña del script.
- El dominio se verifica con registros DNS en Cloudflare (`send` y `resend._domainkey`). No borrarlos.
- No renombrar ni mover las columnas de la planilla: el script se frena para no escribir en otra.
