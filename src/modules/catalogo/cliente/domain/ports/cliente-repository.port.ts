import { ClienteEntity } from '../entities/cliente.entity';

export const CLIENTE_REPOSITORY = Symbol('CLIENTE_REPOSITORY');

export interface ClienteRepositoryPort {
  findById(id: number): Promise<ClienteEntity | null>;

  /** CONFLICTO si el  ya existe. */
  create(entity: ClienteEntity): Promise<ClienteEntity>;

  /** CONFLICTO si otra escritura la cambió después de `leidaEn`. */
  update(entity: ClienteEntity, leidaEn: Date): Promise<ClienteEntity>;
}
