// Cortina de entrada al catálogo: la misma que usa la home de Coti al ir a Rutinas, Ingredientes o FAQs
// (.jump de coti/coti.css y coti/script.js), con sus mismos tiempos. Productos es otra página, así que
// va en dos partes unidas por una marca en sessionStorage.
// Si se entra directo a /productos/ (Google, un link compartido) no hay cortina: no demora la carga.

// Al tocar un link al catálogo desde otra página. En la home la cortina tapa antes de salir; en el resto
// del sitio aparece al llegar, igual que con los links a las secciones de la home.
export const CORTINA_SALIDA = `{
const RMC=matchMedia('(prefers-reduced-motion:reduce)');
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||RMC.matches)return;
 const a=e.target.closest('a[href]');if(!a||a.target||a.origin!==location.origin||a.pathname!=='/productos/'||location.pathname==='/productos/')return;
 try{sessionStorage.setItem('nude.cortina','1')}catch(_){return}
 const J=document.getElementById('jump');if(!J)return;
 e.preventDefault();J.classList.remove('out');J.classList.add('on');
 setTimeout(()=>{location.href=a.href},650);
});
addEventListener('pageshow',e=>{if(e.persisted){const J=document.getElementById('jump');if(J)J.classList.remove('on')}});
}`;

// Al llegar a /productos/: va justo después de #jump, para que tape antes del primer pintado.
export const CORTINA_LLEGADA = `{
let hay=false;try{hay=sessionStorage.getItem('nude.cortina')==='1';sessionStorage.removeItem('nude.cortina')}catch(_){}
if(hay){
 const root=document.documentElement,J=document.getElementById('jump');root.classList.add('jumping');
 const reveal=()=>{root.classList.remove('jumping');J.classList.add('out');setTimeout(()=>J.classList.remove('out'),1300)};
 const run=()=>setTimeout(reveal,1100);
 if(document.readyState==='complete')run();else addEventListener('load',run);
}
}`;
