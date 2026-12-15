import { UnidadEntity } from '../entities/unidad.entity';

export const UNIDAD_REPOSITORY = Symbol('UNIDAD_REPOSITORY');

export interface UnidadRepositoryPort {
  findById(id: number): Promise<UnidadEntity | null>;

  /** CONFLICTO si el código ya existe. */
  create(entity: UnidadEntity): Promise<UnidadEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: UnidadEntity, leidaEn: Date): Promise<UnidadEntity>;
}
