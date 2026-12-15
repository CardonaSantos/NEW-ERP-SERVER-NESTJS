import { CategoriaEntity } from '../entities/categoria.entity';

export const CATEGORIA_REPOSITORY = Symbol('CATEGORIA_REPOSITORY');

export interface CategoriaRepositoryPort {
  findById(id: number): Promise<CategoriaEntity | null>;

  /** Cuántas categorías hijas directas siguen activas. */
  contarHijasActivas(id: number): Promise<number>;

  /** CONFLICTO si el nombre o slug ya existe. */
  create(entity: CategoriaEntity): Promise<CategoriaEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: CategoriaEntity, leidaEn: Date): Promise<CategoriaEntity>;
}
