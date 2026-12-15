import { ProductoVarianteEntity } from '../entities/producto-variante.entity';

export const PRODUCTO_VARIANTE_REPOSITORY = Symbol(
  'PRODUCTO_VARIANTE_REPOSITORY',
);

export interface ProductoVarianteRepositoryPort {
  findById(id: number): Promise<ProductoVarianteEntity | null>;

  /**
   * Crea la variante con sus códigos.
   * CONFLICTO si el SKU o un código ya existe; INVALIDO si el producto o una
   * unidad no existe.
   */
  create(entity: ProductoVarianteEntity): Promise<ProductoVarianteEntity>;

  /**
   * Guarda los cambios y reemplaza el conjunto de códigos.
   * CONFLICTO si otra escritura la cambió después de `leidaEn`.
   */
  update(
    entity: ProductoVarianteEntity,
    leidaEn: Date,
  ): Promise<ProductoVarianteEntity>;
}
