import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { SesionEntity } from '../../domain/entities/sesion.entity';
import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import {
  RefreshGuardado,
  SesionRepositoryPort,
} from '../../domain/ports/sesion-repository.port';
import { SesionPrismaMapper } from './sesion-prisma.mapper';

@Injectable()
export class SesionPrismaRepository implements SesionRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async create(
    sesion: SesionEntity,
    refresh: { hash: string; expiraEn: Date },
  ): Promise<SesionEntity> {
    const r = await this.db.sesionUsuario.create({
      data: {
        ...SesionPrismaMapper.toCreatePersistence(sesion),
        refreshTokens: {
          create: { tokenHash: refresh.hash, expiraEn: refresh.expiraEn },
        },
      },
    });
    return SesionPrismaMapper.toDomain(r);
  }

  async findById(id: string): Promise<SesionEntity | null> {
    const r = await this.db.sesionUsuario.findUnique({ where: { id } });
    return r ? SesionPrismaMapper.toDomain(r) : null;
  }

  async findPorRefresh(
    hash: string,
  ): Promise<{ sesion: SesionEntity; refresh: RefreshGuardado } | null> {
    const r = await this.db.refreshToken.findUnique({
      where: { tokenHash: hash },
      include: { sesion: true },
    });
    if (!r) return null;

    return {
      sesion: SesionPrismaMapper.toDomain(r.sesion),
      refresh: {
        id: r.id,
        expiraEn: r.expiraEn,
        usadoEn: r.usadoEn,
        revocadoEn: r.revocadoEn,
      },
    };
  }

  async rotarRefresh(
    refreshId: number,
    sesion: SesionEntity,
    nuevo: { hash: string; expiraEn: Date },
    ahora: Date,
  ): Promise<boolean> {
    // Solo una petición gana el canje aunque lleguen dos a la vez.
    const marcado = await this.db.refreshToken.updateMany({
      where: { id: refreshId, usadoEn: null, revocadoEn: null },
      data: { usadoEn: ahora },
    });
    if (marcado.count !== 1) return false;

    const creado = await this.db.refreshToken.create({
      data: {
        sesionId: sesion.id!,
        tokenHash: nuevo.hash,
        expiraEn: nuevo.expiraEn,
      },
      select: { id: true },
    });
    await this.db.refreshToken.update({
      where: { id: refreshId },
      data: { reemplazadoPorId: creado.id },
    });
    await this.update(sesion);

    return true;
  }

  async update(sesion: SesionEntity): Promise<void> {
    await this.db.sesionUsuario.update({
      where: { id: sesion.id! },
      data: SesionPrismaMapper.toUpdatePersistence(sesion),
    });
  }

  async revocar(
    ids: string[],
    motivo: MotivoRevocacion,
    ahora: Date,
  ): Promise<number> {
    if (ids.length === 0) return 0;

    return this.transaccional.ejecutar(async () => {
      const { count } = await this.db.sesionUsuario.updateMany({
        where: { id: { in: ids }, revocadaEn: null },
        data: { revocadaEn: ahora, motivoRevocacion: motivo },
      });
      await this.db.refreshToken.updateMany({
        where: { sesionId: { in: ids }, revocadoEn: null },
        data: { revocadoEn: ahora },
      });
      return count;
    });
  }

  async idsSinRevocar(
    usuarioId: number,
    exceptoId?: string,
  ): Promise<string[]> {
    const filas = await this.db.sesionUsuario.findMany({
      where: {
        usuarioId,
        revocadaEn: null,
        ...(exceptoId ? { id: { not: exceptoId } } : {}),
      },
      select: { id: true },
    });
    return filas.map((f) => f.id);
  }
}
