/**
 * Catálogos fiscales editables. El `codigo` es el valor que se envía en el
 * DTE de FEL. POR CONFIRMAR contra el esquema XML vigente de la SAT y con
 * el certificador elegido antes de emitir el primer DTE.
 */
export const AFILIACIONES_IVA = [
  { codigo: 'GEN', nombre: 'General' },
  { codigo: 'PEQ', nombre: 'Pequeño contribuyente' },
  { codigo: 'EXE', nombre: 'Exento' },
];

export const REGIMENES_ISR = [
  {
    codigo: 'UTILIDADES',
    nombre: 'Sobre las utilidades de actividades lucrativas',
  },
  {
    codigo: 'OPCIONAL_SIMPLIFICADO',
    nombre: 'Opcional simplificado sobre ingresos de actividades lucrativas',
  },
  { codigo: 'NO_APLICA', nombre: 'No aplica (pequeño contribuyente)' },
];

/** Certificadores FEL comunes. El NIT de cada uno queda por confirmar. */
export const CERTIFICADORES_FEL = [
  { codigo: 'INFILE', nombre: 'INFILE' },
  { codigo: 'DIGIFACT', nombre: 'DIGIFACT' },
  { codigo: 'GUATEFACTURAS', nombre: 'Guatefacturas' },
  { codigo: 'MEGAPRINT', nombre: 'Megaprint' },
  { codigo: 'ECOFACTURAS', nombre: 'Ecofacturas' },
];
