export type Categoria = 'face' | 'body' | 'sets' | 'accesorios';

export interface FAQ {
  q: string;
  a: string;
}

export interface Activo {
  nombre: string;
  queHace: string;
}

export interface Producto {
  slug: string;
  nombre: string;
  categoria: Categoria | null;
  precio: number;
  disponible: boolean;
  imagenes: string[];
  tamano: string | null;
  /** Tonos (o variantes) a elegir antes de agregar al carrito. Vacío = sin opciones. */
  variantes?: string[];
  h1: string;
  resumen: string;
  activos: Activo[];
  ingredientes: string;
  modoDeUso: string;
  pasoRutina: number | null;
  beneficios: string[];
  faq: FAQ[];
  relacionados: string[];
  incluye?: string[];
  seo: {
    title: string;
    description: string;
  };
  avisoPatch?: boolean;
  tiendanubeUrl?: string;
  fichaCorta?: boolean;
  /** Peso ya envasado, en gramos. Sin este dato no se puede cotizar el envío por correo. */
  pesoGramos?: number | null;
  /** Un pedido que lo incluye viaja gratis a sucursal de correo (kits faciales y Nude Bag; Soledad, 27-12-2026). */
  envioGratisSucursal?: boolean;
  /** Lugares que ocupa en la caja de envío. Vacío: 1, o la cantidad de productos que trae si es un kit. */
  lugaresEnCaja?: number | null;
}

export interface AjustesTienda {
  descuentoTransferencia: number;
  descuentoCantidad: { minUnidades: number; porcentaje: number };
  descuentosAcumulables: boolean;
  cuotasTexto: string;
  alias: string | null;
  cbu: string | null;
  titularCuenta: string | null;
  horasReservaTransferencia: number;
  whatsapp: string;
  emailTienda: string;
}

export interface ZonaEnvio {
  id: string;
  nombre: string;
  provincias: string[];
  codigosPostales?: string[];
  costo: number;
  plazoTexto: string;
  /** Texto chico debajo de la zona en el carrito (ej. «Si tu dirección no está en esta zona…»). */
  aclaracion: string;
  modo: 'fijo' | 'coordinar';
}

/** Caja en la que despacha Soledad (cm y gramos). */
export interface CajaEnvio {
  largo: number;
  ancho: number;
  alto: number;
  /** Peso de la caja con el relleno, sin productos. null = sin dato: no se cotiza. */
  pesoGramos: number | null;
  /** Cuántos productos entran. null = sin dato: no se cotiza. Un kit cuenta por los que trae. */
  maxProductos: number | null;
}

export interface AjustesEnvios {
  zonas: ZonaEnvio[];
  retiro: {
    habilitado: boolean;
    /** Texto público (días y horario). La dirección exacta NO va acá: ver leerDireccionRetiro. */
    direccionTexto: string;
    costo: number;
  };
  envioGratisDesde: number | null;
  caja?: CajaEnvio | null;
  /** Código postal desde donde despacha Soledad. */
  cpOrigen?: string | null;
}
