import { createContext, runInContext } from 'node:vm';

// Las listas de la home (filtros, productos, rutina, ingredientes y preguntas) las arma el script de
// Coti en el navegador. Para que Google, otros buscadores y las IA las lean sin ejecutar JavaScript,
// acá se corre ESE MISMO código en el build, se guarda el HTML que genera y se saca del script lo que
// ya no hace falta repetir. No se copia ningún texto ni marcado: si Coti cambia su script, esto sale
// cambiado igual; si cambia la estructura y algo no se encuentra, el build falla.

const LISTAS = ['chips', 'rail', 'steps', 'acts', 'faq'] as const;
type Lista = (typeof LISTAS)[number];

const DESDE = 'const P={';
const RENDER_INICIAL = "render('mas');\n";
const PASOS = "const S=[['agua-micelar-bifasica'";
const FAQ = "const faq=document.getElementById('faq');\n";
const FIN_FAQ = "</p></details>`).join('');\n";

function posicion(texto: string, buscado: string, desde = 0): number {
  const i = texto.indexOf(buscado, desde);
  if (i < 0) throw new Error(`coti/script.js: no encontré «${buscado.trim()}» (¿cambió el diseño?)`);
  return i;
}

// Las fotos de la tira de productos empiezan a bajar 150 ms después de arrancar el script, como siempre
// (es el fundido de Coti). Si bajaran apenas llega el HTML competirían con el primer pintado en celular:
// el LCP de la home subía 0,35 s. El texto está igual en el HTML; sin JavaScript se ve normal.
export const ESPERA_TIRA =
  '<style id="esperaTira">#rail{content-visibility:hidden}</style>' +
  '<noscript><style>#rail{content-visibility:visible!important}</style></noscript>';
const MOSTRAR_TIRA = "setTimeout(()=>document.getElementById('esperaTira').remove(),150);\n";

/** `script` ya viene con los reemplazos de la tienda (precios, links, fotos). */
export function homeEstatica(
  script: string,
  nude: { precios: Record<string, number>; transf: Record<string, number> },
): { listas: Record<Lista, string>; script: string } {
  const inicio = posicion(script, DESDE);
  const fin = posicion(script, FIN_FAQ, posicion(script, FAQ)) + FIN_FAQ.length;

  // DOM mínimo: solo guarda lo que el script escribe en innerHTML.
  const nodos: Record<string, { innerHTML: string; [k: string]: unknown }> = {};
  const nodo = (id: string) =>
    (nodos[id] ??= { innerHTML: '', style: {}, addEventListener() {}, querySelector: () => null });
  const contexto = createContext({
    window: { __nude: nude },
    document: { getElementById: nodo },
    setTimeout: (f: () => void) => f(),
  });
  runInContext(`{${script.slice(inicio, fin)}}`, contexto);

  const listas = {} as Record<Lista, string>;
  for (const id of LISTAS) {
    const html = nodos[id]?.innerHTML;
    if (!html) throw new Error(`coti/script.js: la lista «${id}» salió vacía`);
    listas[id] = html;
  }

  // En el navegador quedan los filtros (render al tocar un chip); lo que ya está en el HTML no se rehace.
  const chips = posicion(script, 'chips.innerHTML=');
  const render = posicion(script, RENDER_INICIAL);
  const pasos = posicion(script, PASOS);
  return {
    listas,
    script:
      script.slice(0, chips) +
      MOSTRAR_TIRA +
      script.slice(script.indexOf('\n', chips) + 1, render) +
      script.slice(render + RENDER_INICIAL.length, pasos) +
      FAQ +
      script.slice(fin),
  };
}
