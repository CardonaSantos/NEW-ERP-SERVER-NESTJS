import type { ManifiestoModulo } from '../../common/modulos/manifiesto';

/** Claves de permiso del contexto `catalogo` para `@Requiere`. */
export const PERMISOS_CATALOGO = {
  PRODUCTO_VER: 'catalogo.producto.ver',
  PRODUCTO_GESTIONAR: 'catalogo.producto.gestionar',
  CLASIFICACION_GESTIONAR: 'catalogo.clasificacion.gestionar',
  CLIENTE_VER: 'catalogo.cliente.ver',
  CLIENTE_GESTIONAR: 'catalogo.cliente.gestionar',
  PROVEEDOR_VER: 'catalogo.proveedor.ver',
  PROVEEDOR_GESTIONAR: 'catalogo.proveedor.gestionar',
} as const;

/**
 * Fuente de verdad de lo que `catalogo` aporta a `Modulo` y `Permiso`.
 * Es núcleo: siempre activo y sin cobro aparte. Sus datos son de la empresa,
 * no de una sucursal, así que todos sus permisos son de alcance global.
 */
export const CATALOGO_MANIFEST: ManifiestoModulo = {
  clave: 'catalogo',
  nombre: 'Catálogo',
  descripcion:
    'Productos con variantes, clasificación, unidades, clientes y proveedores.',
  esBase: true,
  orden: 1,
  dependeDe: ['plataforma'],
  permisos: [
    {
      clave: PERMISOS_CATALOGO.PRODUCTO_VER,
      descripcion:
        'Buscar y ver productos, variantes, categorías, marcas, etiquetas, atributos y unidades',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.PRODUCTO_GESTIONAR,
      descripcion:
        'Crear, editar, duplicar, activar y desactivar productos, variantes, códigos, fotos y kits',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.CLASIFICACION_GESTIONAR,
      descripcion:
        'Crear y editar categorías, marcas, etiquetas, atributos y unidades de medida',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.CLIENTE_VER,
      descripcion: 'Buscar y ver clientes y sus grupos',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.CLIENTE_GESTIONAR,
      descripcion:
        'Crear, editar, activar y desactivar clientes, sus documentos, contactos, direcciones y archivos, y los grupos de clientes',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.PROVEEDOR_VER,
      descripcion: 'Buscar y ver proveedores',
      porSucursal: false,
    },
    {
      clave: PERMISOS_CATALOGO.PROVEEDOR_GESTIONAR,
      descripcion:
        'Crear, editar, activar y desactivar proveedores, sus contactos, cuentas bancarias, archivos y productos que surten',
      porSucursal: false,
    },
  ],
};
