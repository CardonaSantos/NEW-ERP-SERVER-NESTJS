/**
 * Orígenes web que pueden llamar a la API y abrir sockets. Salen de la
 * variable ORIGENES_PERMITIDOS (separados por coma), nunca del código.
 */
export function leerOrigenesPermitidos(
  valor: string | undefined = process.env.ORIGENES_PERMITIDOS,
): ReadonlySet<string> {
  return new Set(
    (valor ?? '')
      .split(',')
      .map((origen) => origen.trim())
      .filter((origen) => origen.length > 0),
  );
}

const ORIGENES_PERMITIDOS = leerOrigenesPermitidos();

/**
 * Callback de CORS compartido por HTTP y Socket.IO. Sin `Origin` (app móvil,
 * otro servidor) se permite: CORS solo protege a los navegadores.
 */
export function validarOrigen(
  origin: string | undefined,
  cb: (error: Error | null, permitido?: boolean) => void,
): void {
  cb(null, !origin || ORIGENES_PERMITIDOS.has(origin));
}
