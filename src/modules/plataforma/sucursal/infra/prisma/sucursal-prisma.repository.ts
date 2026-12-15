import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { SucursalEntity } from '../../domain/entities/sucursal.entity';
import {
  SucursalCodigoDuplicadoError,
  SucursalEstablecimientoDuplicadoError,
  SucursalModificadaError,
} from '../../domain/errors/sucursal.errors';
import { SucursalRepositoryPort } from '../../domain/ports/sucursal-repository.port';
import { SucursalPrismaMapper } from './sucursal-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    const campos = String(error.meta?.target ?? '');
    return campos.includes('codigoEstablecimientoSat')
      ? new SucursalEstablecimientoDuplicadoError()
      : new SucursalCodigoDuplicadoError();
  }
  return error;
}

@Injectable()
export class SucursalPrismaRepository implements SucursalRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async findById(id: number): Promise<SucursalEntity | null> {
    const r = await this.db.sucursal.findUnique({ where: { id } });
    return r ? SucursalPrismaMapper.toDomain(r) : null;
  }

  async create(entity: SucursalEntity): Promise<SucursalEntity> {
    try {
      const r = await this.db.sucursal.create({
        data: SucursalPrismaMapper.toCreatePersistence(entity),
      });
      return SucursalPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(entity: SucursalEntity, leidaEn: Date): Promise<SucursalEntity> {
    try {
      const { count } = await this.db.sucursal.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: SucursalPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new SucursalModificadaError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }

  contarActivas(): Promise<number> {
    return this.db.sucursal.count({ where: { activa: true } });
  }

  async municipioEnDepartamento(
    departamentoId: number,
    municipioId: number,
  ): Promise<boolean> {
    const n = await this.db.municipio.count({
      where: { id: municipioId, departamentoId },
    });
    return n === 1;
  }
}
