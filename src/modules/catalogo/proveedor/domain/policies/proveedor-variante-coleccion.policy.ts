import { textoOpcional } from 'src/common/hexagonal/texto';

import { ProveedorVarianteInvalidaError } from '../errors/proveedor.errors';

const error = (mensaje: string) => new ProveedorVarianteInvalidaError(mensaje);

export type VarianteDelProveedorEntrada = {
  varianteId: number;
  codigoProveedor?: string | null;
  esPrincipal?: boolean;
};

export type VarianteDelProveedor = {
  varianteId: number;
  codigoProveedor: string | null;
  esPrincipal: boolean;
};

/** Variantes que surte el proveedor: sin repetir, con el código con que él las llama. */
export function normalizarVariantesDelProveedor(
  items: VarianteDelProveedorEntrada[],
): VarianteDelProveedor[] {
  if (items.length > 500) throw error('Máximo 500 variantes por proveedor.');
  const vistas = new Set<number>();
  return items.map((i) => {
    if (!Number.isInteger(i.varianteId) || i.varianteId < 1) {
      throw error('La variante no es válida.');
    }
    if (vistas.has(i.varianteId)) throw error('Hay variantes repetidas.');
    vistas.add(i.varianteId);
    return {
      varianteId: i.varianteId,
      codigoProveedor: textoOpcional(
        i.codigoProveedor,
        'El código del proveedor',
        60,
        error,
      ),
      esPrincipal: i.esPrincipal ?? false,
    };
  });
}
