import {
  CatalogosFiscales,
  EmpresaDetalle,
} from './empresa-detalle.read-model';

export const EMPRESA_QUERY = Symbol('EMPRESA_QUERY');

export interface EmpresaQueryPort {
  findDetail(): Promise<EmpresaDetalle | null>;

  /** Solo los códigos activos, para los selectores. */
  catalogosFiscales(): Promise<CatalogosFiscales>;
}
