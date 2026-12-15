import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { CategoriaEntity } from '../../domain/entities/categoria.entity';
import {
  CategoriaNombreDuplicadoError,
  CategoriaSlugDuplicadoError,
  CategoriaReferenciaInvalidaError,
  CategoriaModificadaError,
} from '../../domain/errors/categoria.errors';
import { CategoriaRepositoryPort } from '../../domain/ports/categoria-repository.port';
import { CategoriaPrismaMapper } from './categoria-prisma.mapper';

/** Traduce el P2002 al duplicado que corresponde (estándar §8.1). */
function traducirDuplicado(error: unknown): unknown {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2002'
  ) {
    const campos = String(error.meta?.target ?? '');
    if (campos.includes('slug')) return new CategoriaSlugDuplicadoError();
    return new CategoriaNombreDuplicadoError();
  }
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === 'P2003'
  ) {
    return new CategoriaReferenciaInvalidaError();
  }
  return error;
}

@Injectable()
export class CategoriaPrismaRepository implements CategoriaRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async imagenArchivoIdDe(id: number): Promise<string | null> {
    const r = await this.db.categoria.findUnique({
      where: { id },
      select: { imagenArchivoId: true },
    });
    return r?.imagenArchivoId ?? null;
  }

  async fijarImagen(id: number, archivoId: string | null): Promise<void> {
    await this.db.categoria.update({
      where: { id },
      data: { imagenArchivoId: archivoId },
    });
  }

  async findById(id: number): Promise<CategoriaEntity | null> {
    const r = await this.db.categoria.findUnique({ where: { id } });
    return r ? CategoriaPrismaMapper.toDomain(r) : null;
  }

  contarHijasActivas(id: number): Promise<number> {
    return this.db.categoria.count({ where: { padreId: id, activa: true } });
  }

  async create(entity: CategoriaEntity): Promise<CategoriaEntity> {
    try {
      const r = await this.db.categoria.create({
        data: CategoriaPrismaMapper.toCreatePersistence(entity),
      });
      return CategoriaPrismaMapper.toDomain(r);
    } catch (error) {
      throw traducirDuplicado(error);
    }
  }

  async update(
    entity: CategoriaEntity,
    leidaEn: Date,
  ): Promise<CategoriaEntity> {
    try {
      const { count } = await this.db.categoria.updateMany({
        where: { id: entity.id!, actualizadoEn: leidaEn },
        data: CategoriaPrismaMapper.toUpdatePersistence(entity),
      });
      if (count !== 1) throw new CategoriaModificadaError();
    } catch (error) {
      throw traducirDuplicado(error);
    }
    return (await this.findById(entity.id!))!;
  }
}
