import { EtiquetaEntity } from '../entities/etiqueta.entity';

export const ETIQUETA_REPOSITORY = Symbol('ETIQUETA_REPOSITORY');

export interface EtiquetaRepositoryPort {
  findById(id: number): Promise<EtiquetaEntity | null>;

  /** CONFLICTO si el nombre ya existe. */
  create(entity: EtiquetaEntity): Promise<EtiquetaEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: EtiquetaEntity, leidaEn: Date): Promise<EtiquetaEntity>;

  contarUsos(id: number): Promise<number>;

  eliminar(id: number): Promise<void>;
}
