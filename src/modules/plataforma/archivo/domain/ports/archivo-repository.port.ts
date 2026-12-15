import { ArchivoEntity } from '../entities/archivo.entity';
import {
  ArchivoConVariantes,
  VarianteArchivoProps,
} from '../props/archivo.props';

export const ARCHIVO_REPOSITORY = Symbol('ARCHIVO_REPOSITORY');

export interface ArchivoRepositoryPort {
  create(
    entity: ArchivoEntity,
    variantes: VarianteArchivoProps[],
  ): Promise<void>;

  /** Solo los no eliminados. */
  findById(id: string): Promise<ArchivoConVariantes | null>;

  /** Solo los no eliminados; los que no existan simplemente no vienen. */
  findManyByIds(ids: string[]): Promise<ArchivoConVariantes[]>;

  marcarEliminado(entity: ArchivoEntity): Promise<void>;

  /** Cuántos registros (producto, categoría, cliente, proveedor, perfil, empresa) usan el archivo. */
  contarUsos(id: string): Promise<number>;
}
