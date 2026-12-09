// Genera las fotos del hero del diseño nuevo (public/img/diseno/) desde una foto de producto.
// Se corre a mano una vez: node scripts/hero-diseno.mjs. Cuando Coti pase la foto final, cambiá `src`.
import sharp from 'sharp';
const src='public/img/productos/oleo-corporal-autobronceante/03.webp';
const o='public/img/diseno/';
// mobile: vertical, 640 / 480
for (const w of [480,640]) await sharp(src).resize({width:w}).webp({quality:58}).toFile(`${o}hero-mobile-${w}.webp`);
// desktop: recorte horizontal (16:10) centrado un poco abajo (mano + frasco)
const meta=await sharp(src).metadata();
const h=Math.round(meta.width*10/16);
const top=Math.round((meta.height-h)*0.62);
for (const w of [960,1440]) await sharp(src).extract({left:0,top,width:meta.width,height:h}).resize({width:w}).webp({quality:60}).toFile(`${o}hero-${w}.webp`);
