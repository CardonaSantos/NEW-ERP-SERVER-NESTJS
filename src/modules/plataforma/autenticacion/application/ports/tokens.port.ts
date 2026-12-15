import type { ClaimsAcceso } from 'src/common/autorizacion/token-acceso';

export const TOKENS = Symbol('TOKENS');

export interface TokensPort {
  /** Access token JWT firmado. */
  firmarAcceso(
    claims: ClaimsAcceso,
  ): Promise<{ token: string; expiraEnSegundos: number }>;

  /** Refresh opaco de 256 bits. */
  generarOpaco(): string;

  /** SHA-256: lo único que se guarda de un token opaco o de un correo. */
  hash(valor: string): string;
}
