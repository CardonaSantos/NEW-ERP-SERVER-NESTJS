export const EMPRESA = Symbol('EMPRESA');

/** Límites de la licencia; null = sin límite. */
export type LimitesLicencia = {
  limiteSucursales: number | null;
  limiteUsuarios: number | null;
};

export interface EmpresaFacadePort {
  /**
   * Sube `versionPermisos`: la caché de permisos de la cadena de guards
   * cambia de clave y el cambio vale en la siguiente petición. Se llama
   * dentro de la unidad de trabajo de quien cambia roles, permisos,
   * asignaciones o sucursales.
   */
  incrementarVersionPermisos(): Promise<void>;

  /** Sin empresa configurada no hay límites. */
  limitesLicencia(): Promise<LimitesLicencia>;
}
