import { ProveedorContactoEntity } from '../entities/proveedor-contacto.entity';
import { ProveedorContactoInvalidoError } from '../errors/proveedor-contacto.errors';

const MAXIMO = 50;

/** Reglas de la lista completa de contactos de el proveedor. */
export function validarProveedorContactoColeccion(
  items: ProveedorContactoEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new ProveedorContactoInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' contactos por proveedor.',
    );
  }
  if (items.filter((i) => i.toPrimitives().esPrincipal).length > 1) {
    throw new ProveedorContactoInvalidoError(
      'Solo un contacto puede ser la principal.',
    );
  }
}
