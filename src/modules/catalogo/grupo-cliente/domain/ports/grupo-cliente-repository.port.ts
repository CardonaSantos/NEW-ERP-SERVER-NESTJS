import { GrupoClienteEntity } from '../entities/grupo-cliente.entity';

export const GRUPO_CLIENTE_REPOSITORY = Symbol('GRUPO_CLIENTE_REPOSITORY');

export interface GrupoClienteRepositoryPort {
  findById(id: number): Promise<GrupoClienteEntity | null>;

  /** CONFLICTO si el nombre ya existe. */
  create(entity: GrupoClienteEntity): Promise<GrupoClienteEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(
    entity: GrupoClienteEntity,
    leidaEn: Date,
  ): Promise<GrupoClienteEntity>;
}
