import { ProductoEntity } from '../entities/producto.entity';

export const PRODUCTO_REPOSITORY = Symbol('PRODUCTO_REPOSITORY');

export interface ProductoRepositoryPort {
  findById(id: number): Promise<ProductoEntity | null>;

  /** CONFLICTO si el slug ya existe. */
  create(entity: ProductoEntity): Promise<ProductoEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: ProductoEntity, leidaEn: Date): Promise<ProductoEntity>;
}
