import { AtributoValorEntity } from '../entities/atributo-valor.entity';

export const ATRIBUTO_VALOR_REPOSITORY = Symbol('ATRIBUTO_VALOR_REPOSITORY');

export interface AtributoValorRepositoryPort {
  /** Hace que la lista de valores de el atributo quede igual a `items`. */
  existePadre(atributoId: number): Promise<boolean>;

  /**
   * Con id actualiza, sin id crea y lo que falta se elimina. `NO_PERTENECE` si
   * un id no es de el atributo; `EN_USO` si algo que se quita ya se usa.
   */
  sincronizar(atributoId: number, items: AtributoValorEntity[]): Promise<void>;
}
