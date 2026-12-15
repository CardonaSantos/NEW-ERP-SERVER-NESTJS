import { ProveedorEntity } from '../entities/proveedor.entity';

export const PROVEEDOR_REPOSITORY = Symbol('PROVEEDOR_REPOSITORY');

export interface ProveedorRepositoryPort {
  findById(id: number): Promise<ProveedorEntity | null>;

  /** CONFLICTO si el NIT ya existe. */
  create(entity: ProveedorEntity): Promise<ProveedorEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: ProveedorEntity, leidaEn: Date): Promise<ProveedorEntity>;
}
