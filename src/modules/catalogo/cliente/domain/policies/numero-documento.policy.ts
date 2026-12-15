import { nitOpcional } from 'src/common/hexagonal/texto';

import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';

const CUI = /^[0-9]{13}$/;
const EXTRANJERO = /^[A-Z0-9]{3,30}$/;

/**
 * Deja el número del documento como se guarda y como lo exige la base:
 * NIT sin guiones y en mayúsculas, DPI de 13 dígitos, documento extranjero
 * en mayúsculas sin espacios ni guiones.
 */
export function normalizarNumeroDocumento(
  tipo: TipoDocumentoCliente,
  numero: string,
  error: (mensaje: string) => Error,
): string {
  if (tipo === TipoDocumentoCliente.NIT) {
    const nit = nitOpcional(numero, 'El NIT', error);
    if (nit === null) throw error('El NIT es obligatorio.');
    return nit;
  }

  const limpio = numero.replace(/[-\s]/g, '').toUpperCase();

  if (tipo === TipoDocumentoCliente.CUI) {
    if (!CUI.test(limpio)) throw error('El DPI debe tener 13 dígitos.');
    return limpio;
  }

  if (!EXTRANJERO.test(limpio)) {
    throw error('El documento extranjero admite de 3 a 30 letras y números.');
  }
  return limpio;
}
