import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ProveedorEntity } from '../../domain/entities/proveedor.entity';
import {
  ProveedorNitDuplicadoError,
  ProveedorReferenciaInvalidaError,
  ProveedorModificadoError,
} from '../../domain/errors/proveedor.errors';
import { ProveedorRepositoryPort } from '../../domain/ports/proveedor-repository.port';
import { ProveedorPrismaMapper } from './proveedor-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    return new ProveedorNitDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new ProveedorReferenciaInvalidaError();
  }
  return error;
}

@Injectable()
export class ProveedorPrismaRepository implements ProveedorRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<ProveedorEntity | null> {
    const r = await this.db.proveedor.findUnique({ where: { id } });
    return r ? ProveedorPrismaMapper.toDomain(r) : null;
  }

  async create(entity: ProveedorEntity): Promise<ProveedorEntity> {
    try {
      const r = await this.db.proveedor.create({
        data: ProveedorPrismaMapper.toCreatePersistence(entity),
      });
      return ProveedorPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(
    entity: ProveedorEntity,
    leidaEn: Date,
  ): Promise<ProveedorEntity> {
    try {
      const { count } = await this.db.proveedor.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: ProveedorPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new ProveedorModificadoError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
