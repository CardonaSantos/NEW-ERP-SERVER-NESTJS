import { ClienteDireccionEntity } from '../entities/cliente-direccion.entity';
import { ClienteDireccionInvalidoError } from '../errors/cliente-direccion.errors';

const MAXIMO = 50;

/** Reglas de la lista completa de direcciones de el cliente. */
export function validarClienteDireccionColeccion(
  items: ClienteDireccionEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new ClienteDireccionInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' direcciones por cliente.',
    );
  }
  if (items.filter((i) => i.toPrimitives().esPrincipal).length > 1) {
    throw new ClienteDireccionInvalidoError(
      'Solo una dirección puede ser la principal.',
    );
  }
}
