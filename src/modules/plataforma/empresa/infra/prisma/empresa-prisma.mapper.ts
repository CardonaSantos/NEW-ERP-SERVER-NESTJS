import {
  AmbienteFel as AmbienteFelPrisma,
  Empresa,
  Prisma,
} from '@prisma/client';

import { EmpresaEntity } from '../../domain/entities/empresa.entity';
import { AmbienteFel } from '../../domain/enums/ambiente-fel.enum';

const AMBIENTE_A_DOMINIO: Record<AmbienteFelPrisma, AmbienteFel> = {
  PRUEBAS: AmbienteFel.PRUEBAS,
  PRODUCCION: AmbienteFel.PRODUCCION,
};

const AMBIENTE_A_PRISMA: Record<AmbienteFel, AmbienteFelPrisma> = {
  [AmbienteFel.PRUEBAS]: AmbienteFelPrisma.PRUEBAS,
  [AmbienteFel.PRODUCCION]: AmbienteFelPrisma.PRODUCCION,
};

export class EmpresaPrismaMapper {
  static toDomain(r: Empresa): EmpresaEntity {
    return EmpresaEntity.hydrate({
      id: r.id,
      razonSocial: r.razonSocial,
      nombreComercial: r.nombreComercial,
      nit: r.nit,
      afiliacionIvaCodigo: r.afiliacionIvaCodigo,
      regimenIsrCodigo: r.regimenIsrCodigo,
      felCertificadorCodigo: r.felCertificadorCodigo,
      felAmbiente: AMBIENTE_A_DOMINIO[r.felAmbiente],
      direccionFiscal: r.direccionFiscal,
      telefono: r.telefono,
      correo: r.correo,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toUpdatePersistence(
    entity: EmpresaEntity,
  ): Prisma.EmpresaUncheckedUpdateManyInput {
    const p = entity.toPrimitives();

    return {
      razonSocial: p.razonSocial,
      nombreComercial: p.nombreComercial,
      nit: p.nit,
      afiliacionIvaCodigo: p.afiliacionIvaCodigo,
      regimenIsrCodigo: p.regimenIsrCodigo,
      felCertificadorCodigo: p.felCertificadorCodigo,
      felAmbiente: AMBIENTE_A_PRISMA[p.felAmbiente],
      direccionFiscal: p.direccionFiscal,
      telefono: p.telefono,
      correo: p.correo,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
