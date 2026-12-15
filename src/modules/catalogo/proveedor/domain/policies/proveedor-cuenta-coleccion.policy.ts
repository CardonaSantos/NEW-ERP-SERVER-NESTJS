import { ProveedorCuentaEntity } from '../entities/proveedor-cuenta.entity';
import {
  ProveedorCuentaInvalidoError,
  ProveedorCuentaDuplicadoError,
} from '../errors/proveedor-cuenta.errors';

const MAXIMO = 20;

/** Reglas de la lista completa de cuentas de el proveedor. */
export function validarProveedorCuentaColeccion(
  items: ProveedorCuentaEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new ProveedorCuentaInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' cuentas por proveedor.',
    );
  }
  if (items.filter((i) => i.toPrimitives().esPrincipal).length > 1) {
    throw new ProveedorCuentaInvalidoError(
      'Solo una cuenta puede ser la principal.',
    );
  }
  const vistos = new Set<string>();
  for (const item of items) {
    const p = item.toPrimitives();
    const clave = String(p.banco) + '|' + String(p.numero);
    if (vistos.has(clave)) throw new ProveedorCuentaDuplicadoError();
    vistos.add(clave);
  }
}
