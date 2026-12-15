import { ClienteContactoEntity } from '../entities/cliente-contacto.entity';
import { ClienteContactoInvalidoError } from '../errors/cliente-contacto.errors';

const MAXIMO = 50;

/** Reglas de la lista completa de contactos de el cliente. */
export function validarClienteContactoColeccion(
  items: ClienteContactoEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new ClienteContactoInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' contactos por cliente.',
    );
  }
  if (items.filter((i) => i.toPrimitives().esPrincipal).length > 1) {
    throw new ClienteContactoInvalidoError(
      'Solo un contacto puede ser la principal.',
    );
  }
}
