import { AtributoValorEntity } from '../entities/atributo-valor.entity';
import {
  AtributoValorInvalidoError,
  AtributoValorDuplicadoError,
} from '../errors/atributo-valor.errors';

const MAXIMO = 100;

/** Reglas de la lista completa de valores de el atributo. */
export function validarAtributoValorColeccion(
  items: AtributoValorEntity[],
): void {
  if (items.length > MAXIMO) {
    throw new AtributoValorInvalidoError(
      'Se admiten hasta ' + MAXIMO + ' valores por atributo.',
    );
  }
  const vistos = new Set<string>();
  for (const item of items) {
    const p = item.toPrimitives();
    const clave = String(p.valor);
    if (vistos.has(clave)) throw new AtributoValorDuplicadoError();
    vistos.add(clave);
  }
}
