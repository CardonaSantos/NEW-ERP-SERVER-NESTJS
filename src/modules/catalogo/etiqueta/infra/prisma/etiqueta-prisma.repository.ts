import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { EtiquetaEntity } from '../../domain/entities/etiqueta.entity';
import {
  EtiquetaNombreDuplicadoError,
  EtiquetaModificadaError,
} from '../../domain/errors/etiqueta.errors';
import { EtiquetaRepositoryPort } from '../../domain/ports/etiqueta-repository.port';
import { EtiquetaPrismaMapper } from './etiqueta-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new EtiquetaNombreDuplicadoError();
  }
  return error;
}

@Injectable()
export class EtiquetaPrismaRepository implements EtiquetaRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<EtiquetaEntity | null> {
    const r = await this.db.etiqueta.findUnique({ where: { id } });
    return r ? EtiquetaPrismaMapper.toDomain(r) : null;
  }

  async create(entity: EtiquetaEntity): Promise<EtiquetaEntity> {
    try {
      const r = await this.db.etiqueta.create({
        data: EtiquetaPrismaMapper.toCreatePersistence(entity),
      });
      return EtiquetaPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: EtiquetaEntity, leidaEn: Date): Promise<EtiquetaEntity> {
    try {
      const { count } = await this.db.etiqueta.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: EtiquetaPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new EtiquetaModificadaError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }

  contarUsos(id: number): Promise<number> {
    return this.db.productoEtiqueta.count({ where: { etiquetaId: id } });
  }

  async eliminar(id: number): Promise<void> {
    await this.db.etiqueta.delete({ where: { id } });
  }
}
