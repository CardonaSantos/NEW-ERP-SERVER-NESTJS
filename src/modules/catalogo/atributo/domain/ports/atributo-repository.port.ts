import { AtributoEntity } from '../entities/atributo.entity';

export const ATRIBUTO_REPOSITORY = Symbol('ATRIBUTO_REPOSITORY');

export interface AtributoRepositoryPort {
  findById(id: number): Promise<AtributoEntity | null>;

  /** CONFLICTO si el nombre ya existe. */
  create(entity: AtributoEntity): Promise<AtributoEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: AtributoEntity, leidaEn: Date): Promise<AtributoEntity>;
}
