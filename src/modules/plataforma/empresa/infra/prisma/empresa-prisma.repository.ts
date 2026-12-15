import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { EmpresaEntity } from '../../domain/entities/empresa.entity';
import { EmpresaModificadaError } from '../../domain/errors/empresa.errors';
import { EmpresaRepositoryPort } from '../../domain/ports/empresa-repository.port';
import { EmpresaPrismaMapper } from './empresa-prisma.mapper';

/** Una empresa por base de datos: la fila id = 1 (CHECK en la BD). */
const ID_EMPRESA = 1;

@Injectable()
export class EmpresaPrismaRepository implements EmpresaRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async obtener(): Promise<EmpresaEntity | null> {
    const r = await this.db.empresa.findUnique({ where: { id: ID_EMPRESA } });
    return r ? EmpresaPrismaMapper.toDomain(r) : null;
  }

  async update(entity: EmpresaEntity, leidaEn: Date): Promise<EmpresaEntity> {
    const { count } = await this.db.empresa.updateMany({
      where: { id: ID_EMPRESA, actualizadoEn: leidaEn },
      data: EmpresaPrismaMapper.toUpdatePersistence(entity),
    });
    if (count !== 1) throw new EmpresaModificadaError();

    return (await this.obtener())!;
  }

  async catalogosValidos(codigos: {
    afiliacionIva: string;
    regimenIsr: string;
    certificadorFel: string | null;
  }) {
    const [afiliacion, regimen, certificador] = await Promise.all([
      this.db.afiliacionIva.count({
        where: { codigo: codigos.afiliacionIva, activa: true },
      }),
      this.db.regimenIsr.count({
        where: { codigo: codigos.regimenIsr, activo: true },
      }),
      codigos.certificadorFel === null
        ? Promise.resolve(1)
        : this.db.certificadorFel.count({
            where: { codigo: codigos.certificadorFel, activo: true },
          }),
    ]);

    return {
      afiliacionIva: afiliacion === 1,
      regimenIsr: regimen === 1,
      certificadorFel: certificador === 1,
    };
  }

  async incrementarVersionPermisos(): Promise<void> {
    await this.db.empresa.updateMany({
      where: { id: ID_EMPRESA },
      data: { versionPermisos: { increment: 1 } },
    });
  }

  limitesLicencia() {
    return this.db.empresa.findUnique({
      where: { id: ID_EMPRESA },
      select: { limiteSucursales: true, limiteUsuarios: true },
    });
  }
}
