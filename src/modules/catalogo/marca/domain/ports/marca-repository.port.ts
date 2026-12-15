import { MarcaEntity } from '../entities/marca.entity';

export const MARCA_REPOSITORY = Symbol('MARCA_REPOSITORY');

export interface MarcaRepositoryPort {
  findById(id: number): Promise<MarcaEntity | null>;

  /** CONFLICTO si el nombre ya existe. */
  create(entity: MarcaEntity): Promise<MarcaEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: MarcaEntity, leidaEn: Date): Promise<MarcaEntity>;
}
