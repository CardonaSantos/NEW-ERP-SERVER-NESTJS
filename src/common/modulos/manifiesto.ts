/**
 * Lo que un contexto aporta a las tablas `Modulo` y `Permiso` (estándar §7).
 * TypeScript puro: lo importan el manifiesto de cada contexto y la semilla.
 */
export type PermisoManifiesto = {
  /** `<contexto>.<recurso>.<accion>`: la BD lo exige con un CHECK. */
  clave: string;

  descripcion: string;

  /** true: vale solo en la sucursal activa. false: alcance global. */
  porSucursal: boolean;

  /** La acción puede exigir PIN de supervisor. */
  requiereAutorizacion?: boolean;
};

export type ManifiestoModulo = {
  clave: string;

  nombre: string;

  descripcion: string;

  /** Siempre activo (plataforma): no se puede quitar. */
  esBase: boolean;

  orden: number;

  /** Contextos sin los que este no funciona. */
  dependeDe: string[];

  permisos: PermisoManifiesto[];
};

/** Separa `plataforma.usuario.gestionar` en recurso y acción. */
export function partirClavePermiso(clave: string): {
  modulo: string;
  recurso: string;
  accion: string;
} {
  const ultimoPunto = clave.lastIndexOf('.');
  const primerPunto = clave.indexOf('.');

  if (primerPunto <= 0 || ultimoPunto === primerPunto) {
    throw new Error(`Clave de permiso mal formada: ${clave}`);
  }

  return {
    modulo: clave.slice(0, primerPunto),
    recurso: clave.slice(0, ultimoPunto),
    accion: clave.slice(ultimoPunto + 1),
  };
}
