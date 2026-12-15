import { EmpresaEntity } from '../entities/empresa.entity';

export const EMPRESA_REPOSITORY = Symbol('EMPRESA_REPOSITORY');

export interface EmpresaRepositoryPort {
  /** null si la instalación aún no tiene empresa. */
  obtener(): Promise<EmpresaEntity | null>;

  /** CONFLICTO si otra escritura la cambió antes. */
  update(entity: EmpresaEntity, leidaEn: Date): Promise<EmpresaEntity>;

  /** Qué códigos existen y están activos en los catálogos fiscales. */
  catalogosValidos(codigos: {
    afiliacionIva: string;
    regimenIsr: string;
    certificadorFel: string | null;
  }): Promise<{
    afiliacionIva: boolean;
    regimenIsr: boolean;
    certificadorFel: boolean;
  }>;

  incrementarVersionPermisos(): Promise<void>;

  limitesLicencia(): Promise<{
    limiteSucursales: number | null;
    limiteUsuarios: number | null;
  } | null>;
}
