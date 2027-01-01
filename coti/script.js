{
const P={
 'serum-multi-active':{n:'Serum Multi-Active',b:'Manchas, poros y glow. 5 en 1, día y noche.',p:23300,t:['mas','manchas','poros','sensible','hidra'],w:'dn'},
 'serum-transformacion':{n:'Serum Transformación',b:'Bakuchiol y retinoides. Repara de noche.',p:34550,t:['mas','lineas','poros','sensible'],w:'n'},
 'kit-facial-new-skin':{n:'Kit Facial New Skin',b:'Los cuatro básicos de tu rutina.',p:93450,t:['mas','hidra'],w:''},
 'agua-micelar-bifasica':{n:'Agua Micelar Bifásica',b:'Desmaquilla, limpia y humecta. 5 en 1.',p:25200,t:['mas','sensible','hidra'],w:'dn'},
 'contorno-de-ojos-gleaming-eyes':{n:'Contorno Gleaming Eyes',b:'Arrugas, ojeras y bolsas.',p:22000,t:['lineas','hidra'],w:'dn'},
 'crema-facial-porcelain':{n:'Crema Facial Porcelain',b:'Humecta, repara y minimiza poros.',p:23450,t:['hidra','lineas','poros'],w:'dn'},
 'kit-facial-experiencia-completa':{n:'Kit Facial Experiencia Completa',b:'Los cinco faciales de Nude.',p:128000,t:['lineas','manchas'],w:'',g:1},
 'crema-corporal-velvet':{n:'Crema corporal y de manos Velvet',b:'Humecta y reafirma. Cuerpo y manos.',p:40500,t:['hidra'],w:''}
};
const fmt=n=>'$ '+n.toLocaleString('es-AR');
const CH=[['mas','Más vendidos'],['manchas','Manchas y tono'],['lineas','Antiage'],['poros','Imperfecciones y poros'],['sensible','Piel sensible'],['hidra','Hidratación']];
const chips=document.getElementById('chips'),rail=document.getElementById('rail'),live=document.getElementById('live'),seeAll=document.getElementById('seeAll');
chips.innerHTML=CH.map(([k,l],i)=>`<button class="chip" role="tab" aria-selected="${i==0}" data-k="${k}">${l}</button>`).join('');
function render(k){
  const items=Object.entries(P).filter(([,v])=>v.t.includes(k));
  rail.style.opacity=0;
  setTimeout(()=>{
    rail.innerHTML=items.map(([s,v],i)=>`<article class="card">
      <div class="ph"><a href="producto.html?p=${s}" tabindex="-1"><img src="img/p/${s}.jpg" alt="${v.n}" loading="lazy"></a>${k=='mas'&&i==0?'<span class="badge"><span class="dot"></span>Más vendido</span>':v.g?'<span class="badge"><span class="dot"></span>Envío gratis</span>':''}
      <button class="add" data-add="${s}" aria-label="Agregar ${v.n}">+</button></div>
      <a class="nm" href="producto.html?p=${s}">${v.n}</a><p>${v.b}</p>
      <div class="pr"><span class="price">${fmt(v.p)}</span><small class="price">${fmt(Math.round(v.p*.8))} con transferencia</small></div><p class="promo">5% off comprando 2 o más</p></article>`).join('');
    rail.scrollLeft=0;rail.style.opacity=1;
  },150);
  const lbl=CH.find(c=>c[0]==k)[1];
  live.textContent=`${items.length} productos para ${lbl}`;

}
chips.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;chips.querySelectorAll('.chip').forEach(c=>c.setAttribute('aria-selected',c==b));render(b.dataset.k)});
render('mas');
const step=d=>{const c=rail.querySelector('.card');if(c)rail.scrollBy({left:d*(c.offsetWidth+16),behavior:'smooth'})};
document.getElementById('prev').onclick=()=>step(-1);document.getElementById('next').onclick=()=>step(1);
rail.addEventListener('keydown',e=>{if(e.key=='ArrowRight')step(1);if(e.key=='ArrowLeft')step(-1)});

const S=[['agua-micelar-bifasica','Agua micelar','Limpia y desmaquilla.','dn'],['contorno-de-ojos-gleaming-eyes','Contorno de ojos','Ojeras y bolsas.','dn'],['serum-multi-active','Sérum','Multi-Active de día y de noche; Transformación solo de noche.','dn'],['crema-facial-porcelain','Crema','Humecta y repara.','dn'],[null,'Protector solar','No está en Nude: usá el que quieras, todos los días.','d']];
document.getElementById('steps').innerHTML=S.map(([s,n,d,w],i)=>`<li class="step glass"><span class="num">0${i+1}</span>
  ${s?`<img src="img/p/${s}.jpg" alt="">`:`<img src="img/piel-espalda.jpg" alt="">`}
  <div class="info"><h3>${s?`<a href="producto.html?p=${s}">${n}</a>`:n}</h3><p class="desc">${d}</p><div class="when">${w.includes('d')?'<span class="d">Día</span>':''}${w.includes('n')?'<span class="n">Noche</span>':''}</div></div>
  <div class="row">${s?`<span class="price">${fmt(P[s].p)}</span><button class="add" data-add="${s}" aria-label="Agregar ${P[s].n}">+</button>`:'<button class="link" type="button" data-consejo>Ver consejo</button>'}</div></li>`).join('');

const A=[['Niacinamida 5%','Empareja el tono, ayuda a reducir manchas, minimiza los poros y ayuda a mejorar el aspecto de la piel con imperfecciones o tendencia al acné.','Serum Multi-Active'],['Bakuchiol','Repara la piel de noche. Antioxidante y antiage, apto para pieles sensibles.','Serum Transformación'],['Ácido hialurónico','De alto y bajo peso molecular: un boost de hidratación con efecto relleno.','Multi-Active · Transformación · Gleaming Eyes'],['Péptidos','Matrixil-Syn Coll y Regu-Age PF: firmeza, líneas de expresión, bolsas y ojeras.','Multi-Active · Transformación · Gleaming Eyes'],['Retinoides liposomados','Mejoran la pigmentación, unifican el tono y reducen arrugas.','Serum Transformación'],['Centella asiática','Regeneradora y calmante: calma la piel y estimula el colágeno.','Multi-Active · Porcelain · Velvet']];
document.getElementById('acts').innerHTML=A.map(([h,p,s])=>`<li><h3>${h}</h3><p>${p}</p><small><span class="dot"></span>${s}</small></li>`).join('');

const F=[['¿En qué orden uso los productos?','Agua micelar, contorno de ojos, sérum y crema facial. De día, terminá siempre con protector solar.'],['¿Sirven para piel sensible?','Sí. El Serum Multi-Active usa vitamina C estable, que no irrita, y el Serum Transformación está indicado para pieles sensibles y con imperfecciones.'],['¿Hacen envíos a todo el país?','Sí, enviamos a cualquier punto de Argentina. El envío es gratis en compras superiores a $ 100.000.'],['¿Qué medios de pago aceptan?','20% off pagando con transferencia o 3 cuotas sin interés con cualquier tarjeta. Además, 5% off comprando 2 o más productos.'],['¿Puedo cambiar o devolver un producto?','Sí, dentro de los 10 días corridos, sin uso, en su envase original y con el sello intacto.']];
const faq=document.getElementById('faq');
faq.innerHTML=F.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
faq.addEventListener('toggle',e=>{if(e.target.open)faq.querySelectorAll('details').forEach(d=>{if(d!==e.target)d.open=false})},true);

let n=0;const count=document.getElementById('count'),toast=document.getElementById('toast'),tt=document.getElementById('toastTxt');let tm;
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;e.preventDefault();n++;count.textContent=n;document.getElementById('cartBtn').setAttribute('aria-label',`Carrito, ${n} productos`);tt.textContent=`${P[b.dataset.add].n} · agregado al carrito`;toast.classList.add('on');clearTimeout(tm);tm=setTimeout(()=>toast.classList.remove('on'),2200)});

const cats=document.getElementById('cats');
cats.querySelectorAll('a[data-c]').forEach(a=>{const on=()=>cats.querySelectorAll('.float').forEach(f=>f.classList.toggle('on',f.dataset.g==a.dataset.c));a.addEventListener('mouseenter',on);a.addEventListener('focus',on)});
const catShow=g=>cats.querySelectorAll('.float').forEach(f=>f.classList.toggle('on',f.dataset.g==g));
if('IntersectionObserver' in window){const co=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&!cats.querySelector('.float.on'))catShow('0')}),{threshold:.4});co.observe(cats)}else catShow('0');

const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
{const S=[...document.querySelectorAll('main > section.scr')];
 S.forEach((s,i)=>{s.style.zIndex=i+1});
 const tops=()=>S.forEach(s=>{s.style.top=Math.min(0,innerHeight-s.offsetHeight)+'px'});
 const cover=()=>{const vh=innerHeight;S.forEach((s,i)=>{if(s.hidden)return;let j=i+1;while(S[j]&&S[j].hidden)j++;const n=S[j]||document.querySelector('footer');if(!n)return;const t=n.getBoundingClientRect().top;const k=Math.min(1,Math.max(0,1-t/vh));s.style.transform=k>0&&k<1?`scale(${1-.04*k})`:k>=1?"scale(.96)":"";s.style.setProperty("--k",k.toFixed(3))})};
 tops();addEventListener('resize',tops);addEventListener('load',tops);
 if(!RM){(window.__L=window.__L||[]).push(cover);cover()}
}
{const tr=document.getElementById('heroTrack'),mk=document.getElementById('heroMask'),mg=document.getElementById('mg'),dm=document.getElementById('heroDim'),ph=document.getElementById('heroPhoto'),ui=document.getElementById('heroUi'),fn=document.getElementById('heroFinal'),cue=document.getElementById('cue');
 const cl=(v,a,b)=>Math.min(1,Math.max(0,(v-a)/(b-a)));const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 let started=false;
 const fitMask=()=>{const ar=innerWidth/innerHeight;if(ar<.9){const W=1220,H=W/ar;mk.setAttribute("viewBox",`110 ${400-H/2} ${W} ${H}`)}else mk.setAttribute('viewBox','0 0 1440 900')};fitMask();addEventListener('resize',fitMask);
 const hero=()=>{const r=tr.getBoundingClientRect(),run=tr.offsetHeight-2*innerHeight,p=Math.min(1,Math.max(0,-r.top/run));
  if(p>0.001&&!started){started=true;mk.style.animation='none';mk.style.opacity=1}
  const z=ease(cl(p,0,.62));
  if(started){const zz=1+z*38;mg.setAttribute('transform',`translate(954 385) scale(${zz.toFixed(3)}) translate(-954 -385)`);mk.style.opacity=(1-cl(p,.46,.64)).toFixed(3)}
  ph.style.transform=`scale(${(1.06-.06*ease(cl(p,0,.7))).toFixed(4)})`;
  dm.style.opacity=(.16*cl(p,.55,.85)).toFixed(3);
  ui.style.opacity=1-cl(p,.05,.25);
  fn.classList.toggle('on',p>.6);fn.style.opacity=p>.55?1:0};
 if(!RM){(window.__L=window.__L||[]).push(hero);addEventListener('resize',hero);hero()}
 else{mk.style.display='none';fn.classList.add('on');fn.style.opacity=1}
 cue.addEventListener('click',e=>{if(RM)return;e.preventDefault();scrollTo({top:tr.offsetTop+tr.offsetHeight-innerHeight*.98,behavior:'smooth'})});
}
document.querySelectorAll('main section:not(.hero)').forEach(sec=>{
  let i=0;sec.querySelectorAll('.eyebrow,h2,.lead,.ctas,.chips,.rail,.shop-ft,.step,.acts li,.mosaic>*,details,.kit-txt>ul,.kit-buy,.close-txt>p,.nl,.rev,.rev-nav,.cats-box li,.ritual-ft,.ritual-hd,.swatch,.benef li,.faq aside p,.intro-g>div').forEach(el=>{el.classList.add('rv');el.style.setProperty('--d',Math.min(i++,8)*0.08+'s')});
});
if(!RM&&'IntersectionObserver' in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});document.querySelectorAll('.rv').forEach(el=>io.observe(el))}else document.querySelectorAll('.rv').forEach(el=>el.classList.add('in'));
const PX=[...document.querySelectorAll('[data-px]')];let tick=false;
const para=()=>{tick=false;const vh=innerHeight;PX.forEach(el=>{const r=el.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const k=parseFloat(el.dataset.px)||0.18;const y=el.closest('.hero')?scrollY*k:(r.top+r.height/2-vh/2)*-k;el.style.transform=`translate3d(0,${y.toFixed(1)}px,0)`})};
if(!RM){(window.__L=window.__L||[]).push(para);addEventListener('resize',para);para()}
let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;(window.__L||[]).forEach(f=>f())})},{passive:true});
const rt=document.getElementById('revTrack'),rc=document.getElementById('revCount'),rb=document.getElementById('revBar'),rn=rt.children.length;
const revUpd=()=>{const w=rt.children[0].offsetWidth+20,i=Math.round(rt.scrollLeft/w),vis=Math.max(1,Math.round(rt.clientWidth/w));rc.textContent=String(Math.min(i+1,rn)).padStart(2,'0')+' / '+String(rn).padStart(2,'0');rb.style.width=(vis/rn*100)+'%';rb.style.left=(Math.min(i,rn-vis)/rn*100)+'%'};
const revGo=d=>rt.scrollBy({left:d*(rt.children[0].offsetWidth+20),behavior:'smooth'});
document.getElementById('revPrev').onclick=()=>revGo(-1);document.getElementById('revNext').onclick=()=>revGo(1);
rt.addEventListener('scroll',()=>requestAnimationFrame(revUpd),{passive:true});rt.addEventListener('keydown',e=>{if(e.key=='ArrowRight')revGo(1);if(e.key=='ArrowLeft')revGo(-1)});revUpd();addEventListener('resize',revUpd);
const hdr=document.getElementById('hdr');const onS=()=>hdr.classList.toggle('solid',scrollY>innerHeight*.6);document.querySelector('.wa').classList.toggle('off',scrollY<innerHeight*.6);addEventListener('scroll',onS,{passive:true});onS();
const nl=document.getElementById('nl'),msg=document.getElementById('nlmsg');
nl.addEventListener('submit',e=>{e.preventDefault();const v=document.getElementById('mail').value.trim();msg.textContent=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?'¡Listo! Ya sos parte.':'Revisá tu mail: falta algo.'});
}

{
const J=document.getElementById('jump'),root=document.documentElement,RMJ=matchMedia('(prefers-reduced-motion:reduce)').matches;
const topOf=el=>{let y=0,n=el;while(n){y+=n.offsetTop;n=n.offsetParent}return y};
const go=el=>{root.style.scrollBehavior='auto';scrollTo(0,Math.max(0,topOf(el)-(el.classList.contains('scr')?0:90)));requestAnimationFrame(()=>root.style.scrollBehavior='')};
const reveal=()=>{J.classList.remove('on');root.classList.remove('jumping');J.classList.add('out');setTimeout(()=>J.classList.remove('out'),1300)};
document.addEventListener('click',e=>{
 if(e.defaultPrevented)return;const a=e.target.closest('a[href^="#"]');if(!a)return;
 const id=a.getAttribute('href').slice(1);const el=id&&document.getElementById(id);if(!el)return;
 if(Math.abs(topOf(el)-scrollY)<innerHeight*1.5)return; // cerca: scroll suave normal
 e.preventDefault();history.pushState(null,'','#'+id);
 if(RMJ){go(el);return}
 J.classList.remove('out');J.classList.add('on');
 setTimeout(()=>{go(el);setTimeout(reveal,420)},650);
});
if(root.classList.contains('jumping')){
 const el=document.getElementById(location.hash.slice(1));
 const run=()=>{go(el);setTimeout(()=>{go(el);reveal()},1100)};
 if(document.readyState==='complete')run();else addEventListener('load',run);
}
}

/* scroll suave con inercia + secciones que se acomodan (solo mouse/trackpad en desktop) */
{
const RMs=matchMedia('(prefers-reduced-motion:reduce)').matches,fine=matchMedia('(pointer:fine)').matches;
if(!RMs&&fine){
 const root=document.documentElement;
 let cur=scrollY,tgt=scrollY,run=false,idle=0,lock=false;
 const max=()=>root.scrollHeight-innerHeight;
 const topOf=el=>{let y=0,n=el;while(n){y+=n.offsetTop;n=n.offsetParent}return y};
 const pts=()=>{const a=[0];const tr=document.getElementById('heroTrack');if(tr)a.push(tr.offsetTop+tr.offsetHeight-innerHeight);document.querySelectorAll('.scr').forEach(el=>a.push(topOf(el)));return a.filter(v=>v>=0&&v<=max()).sort((x,y)=>x-y)};
 const step=()=>{cur+=(tgt-cur)*.075;if(Math.abs(tgt-cur)<.5)cur=tgt;lock=true;scrollTo({top:cur,behavior:'instant'});lock=false;if(cur!==tgt)requestAnimationFrame(step);else run=false};
 const go=()=>{if(!run){run=true;requestAnimationFrame(step)}};
 const scrollable=el=>{for(let n=el;n&&n!==document.body;n=n.parentElement){const cs=getComputedStyle(n);if(/(auto|scroll)/.test(cs.overflowY)&&n.scrollHeight>n.clientHeight)return true}return false};
 addEventListener('wheel',e=>{
  if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||scrollable(e.target)||root.classList.contains('jumping'))return;
  e.preventDefault();
  let d=e.deltaY*(e.deltaMode==1?32:e.deltaMode==2?innerHeight:1);
  d=Math.max(-160,Math.min(160,d))*.55;       // más lento y sin saltos bruscos
  if(!run)cur=scrollY;
  tgt=Math.max(0,Math.min(max(),tgt+d));go();
  clearTimeout(idle);idle=setTimeout(()=>{   // al soltar, se acomoda a la sección más cercana
   const p=pts(),near=p.reduce((a,b)=>Math.abs(b-tgt)<Math.abs(a-tgt)?b:a,p[0]);
   if(Math.abs(near-tgt)<innerHeight*.28){tgt=near;go()}
  },160);
 },{passive:false});
 addEventListener('scroll',()=>{if(!lock&&!run){cur=tgt=scrollY}},{passive:true});
 addEventListener('resize',()=>{cur=tgt=scrollY});
}
}

/* menú mobile */
{
const M=document.getElementById('menu'),B=document.getElementById('burger'),root=document.documentElement,fondo=document.querySelectorAll('main,footer,.wa');
const poner=on=>{M.hidden=!on;B.setAttribute('aria-expanded',on);B.setAttribute('aria-label',on?'Cerrar menú':'Abrir menú');root.classList.toggle('menu-on',on);fondo.forEach(e=>{e.inert=on})};
B.addEventListener('click',()=>poner(M.hidden));
M.addEventListener('click',e=>{if(e.target.closest('a'))poner(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden){poner(false);B.focus()}});
matchMedia('(min-width:861px)').addEventListener('change',e=>{if(e.matches)poner(false)});
addEventListener('pageshow',()=>poner(false));
}

/* consejo del protector solar */
{
const D=document.getElementById('consejo');
document.addEventListener('click',e=>{if(e.target.closest('[data-consejo]'))D.showModal();else if(e.target===D||e.target.closest('[data-cerrar]'))D.close()});
}

/* barra de avisos en loop: copias del texto, ocultas para lectores de pantalla */
{
const T=document.getElementById('loopT');
for(let i=0;i<11;i++){const c=T.children[0].cloneNode(true);c.setAttribute('aria-hidden','true');T.append(c)}
}
