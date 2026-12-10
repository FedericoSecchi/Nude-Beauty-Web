// Contenido de la home tal cual el artifact de Coti (dic-2026). Textos, nombres y fotos sin cambios:
// lo único que sale del sistema de la tienda son los precios (content/productos, panel de Soledad).
// Lo que choca con las reglas del repo está listado en el PR para verlo más adelante.

/** Fotos del artifact: public/img/coti/<nombre> (las pasa Coti). */
export const foto = (nombre: string) => `/img/coti/${nombre}`;
export const fotoProducto = (slug: string) => `/img/coti/p/${slug}.jpg`;

export const productosHome: Record<
  string,
  { n: string; b: string; t: string[]; w: string; g?: 1 }
> = {
  'serum-multi-active': { n: 'Serum Multi-Active', b: 'Manchas, poros y glow. 5 en 1, día y noche.', t: ['mas', 'manchas', 'poros', 'sensible', 'hidra'], w: 'dn' },
  'serum-transformacion': { n: 'Serum Transformación', b: 'Bakuchiol y retinoides. Repara de noche.', t: ['mas', 'lineas', 'poros', 'sensible'], w: 'n' },
  'kit-facial-new-skin': { n: 'Kit Facial New Skin', b: 'Los cuatro básicos de tu rutina.', t: ['mas', 'hidra'], w: '' },
  'agua-micelar-bifasica': { n: 'Agua Micelar Bifásica', b: 'Desmaquilla, limpia y humecta. 5 en 1.', t: ['mas', 'sensible', 'hidra'], w: 'dn' },
  'contorno-de-ojos-gleaming-eyes': { n: 'Contorno Gleaming Eyes', b: 'Arrugas, ojeras y bolsas.', t: ['lineas', 'hidra'], w: 'dn' },
  'crema-facial-porcelain': { n: 'Crema Facial Porcelain', b: 'Humecta, repara y minimiza poros.', t: ['hidra', 'lineas', 'poros'], w: 'dn' },
  'kit-facial-experiencia-completa': { n: 'Kit Facial Experiencia Completa', b: 'Los cinco faciales de Nude.', t: ['lineas', 'manchas'], w: '', g: 1 },
  'crema-corporal-velvet': { n: 'Crema corporal y de manos Velvet', b: 'Humecta y reafirma. Cuerpo y manos.', t: ['hidra'], w: '' },
};

export const chipsHome: [string, string][] = [
  ['mas', 'Más vendidos'],
  ['manchas', 'Manchas y tono'],
  ['lineas', 'Antiage'],
  ['poros', 'Acné y poros'],
  ['sensible', 'Piel sensible'],
  ['hidra', 'Hidratación'],
];

export const categoriasHome = [
  { nombre: 'facial', n: '06', href: '/productos/#face' },
  { nombre: 'corporal', n: '02', href: '/productos/#body' },
  { nombre: 'kits y regalos', n: '03', href: '/productos/#sets' },
  { nombre: 'accesorios', n: '03', href: '/productos/#accesorios' },
];

export const flotantes: { g: number; tam: 'l' | 'm' | 's'; style: Record<string, string>; src: string; label: string }[] = [
  { g: 0, tam: 'l', style: { left: '0', top: '6%' }, src: foto('crema.jpg'), label: 'Crema Porcelain' },
  { g: 0, tam: 'm', style: { right: '0', top: '12%' }, src: foto('ojo.jpg'), label: 'Contorno de ojos' },
  { g: 0, tam: 's', style: { right: '9%', bottom: '6%' }, src: foto('pecas.jpg'), label: 'Sérums' },
  { g: 1, tam: 'm', style: { left: '3%', bottom: '8%' }, src: foto('espalda.jpg'), label: 'Óleo autobronceante' },
  { g: 1, tam: 'l', style: { right: '0', top: '8%' }, src: foto('scrub.jpg'), label: 'Crema corporal y de manos Velvet' },
  { g: 2, tam: 'l', style: { left: '0', top: '10%' }, src: fotoProducto('kit-facial-new-skin'), label: 'Kit New Skin' },
  { g: 2, tam: 's', style: { right: '4%', bottom: '10%' }, src: fotoProducto('kit-facial-experiencia-completa'), label: 'Kit Facial Experiencia Completa' },
  { g: 3, tam: 'm', style: { right: '2%', top: '16%' }, src: foto('botella-mar.jpg'), label: 'Pads desmaquillantes' },
  { g: 3, tam: 's', style: { left: '6%', bottom: '12%' }, src: foto('agua.jpg'), label: 'Toalla microfibra' },
];

export const pasosRutina: [string | null, string, string, string][] = [
  ['agua-micelar-bifasica', 'Agua micelar', 'Limpia y desmaquilla.', 'dn'],
  ['contorno-de-ojos-gleaming-eyes', 'Contorno de ojos', 'Ojeras y bolsas.', 'dn'],
  ['serum-multi-active', 'Sérum', 'Multi-Active de día y de noche; Transformación solo de noche.', 'dn'],
  ['crema-facial-porcelain', 'Crema', 'Humecta y repara.', 'dn'],
  [null, 'Protector solar', 'No está en Nude: usá el que quieras, todos los días.', 'd'],
];

export const activosHome: [string, string, string][] = [
  ['Niacinamida 5%', 'Empareja el tono, ayuda a reducir manchas y minimiza los poros.', 'Serum Multi-Active'],
  ['Bakuchiol', 'Repara la piel de noche. Antioxidante y antiage, apto para pieles sensibles.', 'Serum Transformación'],
  ['Ácido hialurónico', 'De alto y bajo peso molecular: un boost de hidratación con efecto relleno.', 'Multi-Active · Transformación · Gleaming Eyes'],
  ['Péptidos', 'Matrixil-Syn Coll y Regu-Age PF: firmeza, líneas de expresión, bolsas y ojeras.', 'Multi-Active · Transformación · Gleaming Eyes'],
  ['Retinoides liposomados', 'Mejoran la pigmentación, unifican el tono y reducen arrugas.', 'Serum Transformación'],
  ['Centella asiática', 'Regeneradora y cicatrizante: calma la piel y estimula el colágeno.', 'Multi-Active · Porcelain · Velvet'],
];

export const resenas: [string, string, string, string][] = [
  ['Instagram', 'Este Sérum Multi-Active es lo más. ¡Gracias, Nude!', 'Ale', 'Serum Multi-Active'],
  ['Instagram', 'La mejor crema corporal y de manos que probé hasta hoy. ¡Gracias, Nude!', 'Coti', 'Crema Velvet'],
  ['Instagram', 'El agua micelar de 300, la amo de verdad. Y el sérum Multi-Active.', 'Lore', 'Agua Micelar'],
  ['WhatsApp', 'Hoy me llegó mi caja. ¡Todo hermoso!', 'Anto', 'Kit Nude'],
  ['WhatsApp', '¡Me encantaaa! Hoy lo pruebo.', 'Vicky', 'Kit Nude'],
  ['Instagram', 'Ya soy fan de tus productos.', 'Pau', 'Productos Nude'],
  ['Instagram', '¡Re bien! Me encantan.', 'Jesi', 'Productos Nude'],
];

export const faqHome: [string, string][] = [
  ['¿En qué orden uso los productos?', 'Agua micelar, contorno de ojos, sérum y crema facial. De día, terminá siempre con protector solar.'],
  ['¿Sirven para piel sensible?', 'Sí. El Serum Multi-Active usa vitamina C estable, que no irrita, y el Serum Transformación está indicado para pieles sensibles y con acné.'],
  ['¿Hacen envíos a todo el país?', 'Sí, enviamos a cualquier punto de Argentina. El envío es gratis en compras superiores a $ 100.000.'],
  ['¿Qué medios de pago aceptan?', '20% off pagando con transferencia o 3 cuotas sin interés con cualquier tarjeta. Además, 5% off comprando 2 o más productos.'],
  ['¿Puedo cambiar o devolver un producto?', 'Sí, dentro de los 10 días corridos, sin uso, en su envase original y con el sello intacto.'],
];
