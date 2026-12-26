/* Sistemas de la tienda que usa la home de Coti (esto NO es parte del diseño):
   - window.__nude.precios / .transf: precios del catálogo (panel de Soledad), los inyecta app/page.tsx.
   - window.__nude.agregar(): el "+" agrega al carrito real (localStorage nude.carrito.v1, mismo formato
     que el resto del sitio), avisa al contador y manda add_to_cart a GA4 si está cargado.
   Sin datos personales en ningún evento. */
(function(){
  var N=window.__nude=window.__nude||{};var KEY='nude.carrito.v1';
  function leer(){try{var p=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(p)?p.filter(function(i){return i&&typeof i.slug==='string'&&isFinite(i.cantidad)}):[]}catch(e){return[]}}
  N.cantidad=function(){return leer().reduce(function(a,i){return a+(Number(i.cantidad)||0)},0)};
  N.agregar=function(slug,nombre,precio){
    var items=leer();var ex=null;for(var k=0;k<items.length;k++){if(items[k].slug===slug&&!items[k].variante){ex=items[k];break}}
    if(ex)ex.cantidad=Math.min(20,ex.cantidad+1);else items.push({slug:slug,cantidad:1,nombre:nombre,precio:precio});
    try{localStorage.setItem(KEY,JSON.stringify(items));window.dispatchEvent(new Event('nude:cart'))}catch(e){}
    try{if(typeof window.gtag==='function')window.gtag('event','add_to_cart',{currency:'ARS',value:precio,items:[{item_id:slug,item_name:nombre,price:precio,quantity:1}]})}catch(e){}
    return N.cantidad();
  };
})();
