export const HASH_CONTRASENA = Symbol('HASH_CONTRASENA');

/** scrypt con los parámetros en el propio hash (PasswordService del CRM). */
export interface HashContrasenaPort {
  hash(contrasena: string): Promise<string>;

  /** Nunca lanza: un hash corrupto cuenta como contraseña incorrecta. */
  verificar(contrasena: string, hash: string): Promise<boolean>;

  /**
   * Gasta el mismo tiempo que una verificación real. Se usa cuando el correo
   * no existe, para no revelar qué correos tienen cuenta.
   */
  verificarFicticio(contrasena: string): Promise<false>;

  necesitaRecodificar(hash: string): boolean;
}
