// Contenido de la home del diseño nuevo (Coti, dic-2026). Los textos del diseño se ajustaron a las
// reglas del repo: solo hechos con fuente (content/productos, seo/00-contexto.md) y nada que la web no
// cumpla (sin "envío gratis", sin cuotas con MP apagado, sin "más vendido" sin datos).

/** Filtros de "encontrá lo que tu piel necesita". Los productos de cada uno vienen del diseño. */
export const necesidades = [
  { id: 'esenciales', nombre: 'Esenciales' },
  { id: 'manchas', nombre: 'Manchas y tono' },
  { id: 'lineas', nombre: 'Líneas de expresión' },
  { id: 'poros', nombre: 'Poros' },
  { id: 'sensible', nombre: 'Piel sensible' },
  { id: 'hidra', nombre: 'Hidratación' },
] as const;

export type Necesidad = (typeof necesidades)[number]['id'];

/** Orden del carril + necesidades de cada producto (mapa del diseño). */
export const carril: { slug: string; necesidades: Necesidad[] }[] = [
  { slug: 'serum-multi-active', necesidades: ['esenciales', 'manchas', 'poros', 'sensible', 'hidra'] },
  { slug: 'serum-transformacion', necesidades: ['esenciales', 'lineas', 'manchas'] },
  { slug: 'kit-facial-new-skin', necesidades: ['esenciales', 'hidra'] },
  { slug: 'agua-micelar-bifasica', necesidades: ['esenciales', 'sensible', 'hidra'] },
  { slug: 'contorno-de-ojos-gleaming-eyes', necesidades: ['lineas', 'hidra'] },
  { slug: 'crema-facial-porcelain', necesidades: ['hidra', 'lineas', 'poros'] },
  { slug: 'kit-facial-experiencia-completa', necesidades: ['lineas', 'manchas'] },
  { slug: 'crema-corporal-velvet', necesidades: ['hidra'] },
];

/** Categorías con las fotos que aparecen al pasar el mouse (desktop). */
export const categoriasHome = [
  {
    id: 'face',
    nombre: 'facial',
    fotos: [
      { src: '/img/productos/crema-facial-porcelain/01.webp', label: 'Crema Porcelain', tam: 'l', pos: 'left-0 top-[6%]' },
      { src: '/img/productos/contorno-de-ojos-gleaming-eyes/01.webp', label: 'Contorno de ojos', tam: 'm', pos: 'right-0 top-[12%]' },
      { src: '/img/productos/serum-multi-active/01.webp', label: 'Sérums', tam: 's', pos: 'right-[9%] bottom-[6%]' },
    ],
  },
  {
    id: 'body',
    nombre: 'corporal',
    fotos: [
      { src: '/img/productos/oleo-corporal-autobronceante/01.webp', label: 'Óleo autobronceante', tam: 'm', pos: 'left-[3%] bottom-[8%]' },
      { src: '/img/productos/crema-corporal-velvet/01.webp', label: 'Crema corporal y de manos Velvet', tam: 'l', pos: 'right-0 top-[8%]' },
    ],
  },
  {
    id: 'sets',
    nombre: 'kits y regalos',
    fotos: [
      { src: '/img/productos/kit-facial-new-skin/01.webp', label: 'Kit New Skin', tam: 'l', pos: 'left-0 top-[10%]' },
      { src: '/img/productos/kit-facial-experiencia-completa/01.webp', label: 'Kit Experiencia Completa', tam: 's', pos: 'right-[4%] bottom-[10%]' },
    ],
  },
  {
    id: 'accesorios',
    nombre: 'accesorios',
    fotos: [
      { src: '/img/productos/pads-desmaquillantes/01.webp', label: 'Pads desmaquillantes', tam: 'm', pos: 'right-[2%] top-[16%]' },
      { src: '/img/productos/toalla-microfibra/01.webp', label: 'Toalla microfibra', tam: 's', pos: 'left-[6%] bottom-[12%]' },
    ],
  },
] as const;

/** Rutina en 5 pasos. El protector solar no es de NUDE (ningún producto declara protección UV). */
export const rutina: { slug: string | null; nombre: string; texto: string; dia: boolean; noche: boolean }[] = [
  { slug: 'agua-micelar-bifasica', nombre: 'Agua micelar', texto: 'Desmaquilla y limpia.', dia: true, noche: true },
  { slug: 'contorno-de-ojos-gleaming-eyes', nombre: 'Contorno de ojos', texto: 'Bolsas y ojeras.', dia: true, noche: true },
  {
    slug: 'serum-multi-active',
    nombre: 'Sérum',
    texto: 'Multi-Active de día y de noche; Transformación, solo de noche.',
    dia: true,
    noche: true,
  },
  { slug: 'crema-facial-porcelain', nombre: 'Crema', texto: 'Humecta y nutre.', dia: true, noche: true },
  {
    slug: null,
    nombre: 'Protector solar',
    texto: 'No es de NUDE: usá el que elijas, todos los días.',
    dia: true,
    noche: false,
  },
];

/** "Activos con nombre": qué hace cada uno, con el texto de las fichas (content/productos). */
export const activosHome = [
  {
    nombre: 'Niacinamida al 5%',
    texto: 'Ayuda a emparejar el tono y a que los poros se vean más chicos.',
    productos: 'Serum Multi-Active',
  },
  {
    nombre: 'Bakuchiol',
    texto: 'Activo principal del tratamiento de noche: ayuda a reducir arrugas y líneas de expresión.',
    productos: 'Serum Transformación',
  },
  {
    nombre: 'Ácido hialurónico',
    texto: 'De alto y bajo peso molecular: hidrata y aporta efecto relleno.',
    productos: 'Multi-Active · Transformación · Gleaming Eyes',
  },
  {
    nombre: 'Péptidos',
    texto: 'Regu-Age PF, pensados para bolsas y ojeras.',
    productos: 'Gleaming Eyes',
  },
  {
    nombre: 'Retinoides en liposomas',
    texto: 'Trabajan de noche, junto con el bakuchiol, sobre arrugas, manchas y luminosidad.',
    productos: 'Serum Transformación',
  },
  {
    nombre: 'Centella asiática',
    texto: 'Acompaña el efecto del sérum sobre rojeces e hinchazón.',
    productos: 'Multi-Active · Velvet',
  },
];

/**
 * Mensajes de clientas que pasó Coti con el diseño (Instagram y WhatsApp). Sin estrellas ni
 * schema de reseñas (decisión 30-10: nada de reseñas marcadas). Confirmar que son reales y que se
 * pueden publicar con el nombre: ver el PR.
 */
export const resenas = [
  { texto: 'Este Sérum Multi-Active es lo más. ¡Gracias, Nude!', nombre: 'Ale', producto: 'Serum Multi-Active', origen: 'Instagram' },
  { texto: 'La mejor crema corporal y de manos que probé hasta hoy. ¡Gracias, Nude!', nombre: 'Coti', producto: 'Crema Velvet', origen: 'Instagram' },
  { texto: 'El agua micelar de 300, la amo de verdad. Y el sérum Multi-Active.', nombre: 'Lore', producto: 'Agua Micelar', origen: 'Instagram' },
  { texto: 'Hoy me llegó mi caja. ¡Todo hermoso!', nombre: 'Anto', producto: 'Kit Nude', origen: 'WhatsApp' },
  { texto: '¡Me encantaaa! Hoy lo pruebo.', nombre: 'Vicky', producto: 'Kit Nude', origen: 'WhatsApp' },
  { texto: 'Ya soy fan de tus productos.', nombre: 'Pau', producto: 'Productos Nude', origen: 'Instagram' },
  { texto: '¡Re bien! Me encantan.', nombre: 'Jesi', producto: 'Productos Nude', origen: 'Instagram' },
];

/** Mosaico de Instagram: fotos reales de producto. */
export const mosaico = {
  grande: { src: '/img/productos/contorno-de-ojos-gleaming-eyes/03.webp', alt: 'Contorno de ojos Gleaming Eyes en la arena' },
  fotos: [
    { src: '/img/productos/creamy-gloss-blush-2-en-1/03.webp', alt: 'Creamy Gloss Blush en sus tonos' },
    { src: '/img/productos/crema-facial-porcelain/01.webp', alt: 'Crema Facial Porcelain' },
    { src: '/img/productos/oleo-corporal-autobronceante/02.webp', alt: 'Óleo autobronceante en la playa' },
    { src: '/img/productos/serum-transformacion/03.webp', alt: 'Serum Transformación al sol' },
    { src: '/img/productos/pads-desmaquillantes/03.webp', alt: 'Pads desmaquillantes y bolsita' },
  ],
};
