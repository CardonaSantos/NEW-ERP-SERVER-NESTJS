import {
  ContrasenaInvalidaError,
  UsuarioInvalidoError,
} from '../errors/usuario.errors';

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const CONTRASENA_MIN = 8;
export const CONTRASENA_MAX = 128;

export function normalizarCorreo(correo: string): string {
  const limpio = correo.trim().toLowerCase();
  if (!CORREO.test(limpio) || limpio.length > 254) {
    throw new UsuarioInvalidoError('El correo no es válido.');
  }
  return limpio;
}

export function textoRequerido(
  valor: string,
  campo: string,
  max: number,
): string {
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (!limpio) throw new UsuarioInvalidoError(`${campo} es obligatorio.`);
  if (limpio.length > max) {
    throw new UsuarioInvalidoError(`${campo} admite hasta ${max} caracteres.`);
  }
  return limpio;
}

export function textoOpcional(
  valor: string | null | undefined,
  max: number,
): string | null {
  if (valor === null || valor === undefined) return null;
  const limpio = valor.trim().replace(/\s+/g, ' ');
  if (limpio.length > max) {
    throw new UsuarioInvalidoError(`Un dato admite hasta ${max} caracteres.`);
  }
  return limpio || null;
}

/** Longitud de 8 a 128 y no solo espacios. Se revisa antes de codificarla. */
export function asegurarContrasenaValida(contrasena: string): void {
  if (
    typeof contrasena !== 'string' ||
    contrasena.length < CONTRASENA_MIN ||
    contrasena.length > CONTRASENA_MAX ||
    !contrasena.trim()
  ) {
    throw new ContrasenaInvalidaError(
      `La contraseña debe tener entre ${CONTRASENA_MIN} y ${CONTRASENA_MAX} caracteres.`,
    );
  }
}
