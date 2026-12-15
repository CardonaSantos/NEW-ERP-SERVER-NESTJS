import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { UnidadEntity } from '../../domain/entities/unidad.entity';
import {
  UnidadCodigoDuplicadoError,
  UnidadModificadaError,
} from '../../domain/errors/unidad.errors';
import { UnidadRepositoryPort } from '../../domain/ports/unidad-repository.port';
import { UnidadPrismaMapper } from './unidad-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new UnidadCodigoDuplicadoError();
  }
  return error;
}

@Injectable()
export class UnidadPrismaRepository implements UnidadRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<UnidadEntity | null> {
    const r = await this.db.unidadMedida.findUnique({ where: { id } });
    return r ? UnidadPrismaMapper.toDomain(r) : null;
  }

  async create(entity: UnidadEntity): Promise<UnidadEntity> {
    try {
      const r = await this.db.unidadMedida.create({
        data: UnidadPrismaMapper.toCreatePersistence(entity),
      });
      return UnidadPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: UnidadEntity, leidaEn: Date): Promise<UnidadEntity> {
    try {
      const { count } = await this.db.unidadMedida.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: UnidadPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new UnidadModificadaError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
