import { ClienteDocumentoEntity } from '../entities/cliente-documento.entity';
import {
  ClienteDocumentoInvalidoError,
  ClienteDocumentoDuplicadoError,
} from '../errors/cliente-documento.errors';

const MAXIMO = 10;

/** Reglas de la lista completa de documentos de el cliente. */
export function validarClienteDocumentoColeccion(
  items: ClienteDocumentoEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new ClienteDocumentoInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' documentos por cliente.',
    );
  }
  if (items.filter((i) => i.toPrimitives().esFiscal).length > 1) {
    throw new ClienteDocumentoInvalidoError(
      'Solo un documento puede ser la principal.',
    );
  }
  const vistos = new Set<string>();
  for (const item of items) {
    const p = item.toPrimitives();
    const clave = String(p.tipo) + '|' + String(p.numero);
    if (vistos.has(clave)) throw new ClienteDocumentoDuplicadoError();
    vistos.add(clave);
  }
}
