import { SucursalEntity } from '../entities/sucursal.entity';

export const SUCURSAL_REPOSITORY = Symbol('SUCURSAL_REPOSITORY');

export interface SucursalRepositoryPort {
  findById(id: number): Promise<SucursalEntity | null>;

  /** CONFLICTO si el código o el establecimiento SAT ya existen. */
  create(entity: SucursalEntity): Promise<SucursalEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: SucursalEntity, leidaEn: Date): Promise<SucursalEntity>;

  contarActivas(): Promise<number>;

  municipioEnDepartamento(
    departamentoId: number,
    municipioId: number,
  ): Promise<boolean>;
}
