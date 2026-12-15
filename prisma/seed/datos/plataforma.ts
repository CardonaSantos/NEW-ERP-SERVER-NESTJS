/**
 * Datos de la semilla de `plataforma` que no viven en su manifiesto
 * (src/modules/plataforma/plataforma.manifest.ts): el rol de sistema y la
 * sucursal inicial.
 */
export const ROL_ADMINISTRADOR = {
  nombre: 'Administrador',
  descripcion:
    'Administra la empresa: usuarios, roles, sucursales y auditoría.',
  plantillaClave: 'administrador',
  esSistema: true,
};

/** Primera sucursal de una instalación nueva (establecimiento SAT 1). */
export const SUCURSAL_INICIAL = {
  codigo: 'CENTRAL',
  nombre: 'Central',
  codigoEstablecimientoSat: 1,
  departamentoCodigo: '01',
  municipioNombre: 'Guatemala',
};
