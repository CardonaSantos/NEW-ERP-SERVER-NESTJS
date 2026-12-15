import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  aDesplazamiento,
  crearResultadoPaginado,
  ResultadoPaginado,
} from 'src/common/hexagonal/paginacion';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  AuditoriaFiltros,
  AuditoriaListadoItem,
} from '../../application/queries/auditoria-listado.read-model';
import { AuditoriaQueryPort } from '../../application/queries/auditoria-query.port';

@Injectable()
export class AuditoriaPrismaQuery implements AuditoriaQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findMany(
    filtros: AuditoriaFiltros,
  ): Promise<ResultadoPaginado<AuditoriaListadoItem>> {
    const where = this.construirWhere(filtros);

    const [registros, total] = await this.transaccional.ejecutar(async () => {
      const db = this.transaccional.cliente;
      return Promise.all([
        db.auditoriaSeguridad.findMany({
          where,
          orderBy: [{ creadoEn: filtros.sortDir }, { id: filtros.sortDir }],
          ...aDesplazamiento(filtros),
          select: {
            id: true,
            accion: true,
            entidad: true,
            entidadId: true,
            ip: true,
            creadoEn: true,
            actorUsuario: { select: { id: true, nombre: true } },
            sucursal: { select: { id: true, nombre: true } },
            cambios: {
              orderBy: { id: 'asc' },
              select: { campo: true, valorAnterior: true, valorNuevo: true },
            },
          },
        }),
        db.auditoriaSeguridad.count({ where }),
      ]);
    });

    return crearResultadoPaginado(
      registros.map((r) => ({
        id: r.id.toString(),
        accion: r.accion,
        entidad: r.entidad,
        entidadId: r.entidadId,
        actor: r.actorUsuario,
        sucursal: r.sucursal,
        ip: r.ip,
        creadoEn: r.creadoEn,
        cambios: r.cambios.map((c) => ({
          campo: c.campo,
          anterior: c.valorAnterior,
          nuevo: c.valorNuevo,
        })),
      })),
      total,
      filtros,
    );
  }

  private construirWhere(
    f: AuditoriaFiltros,
  ): Prisma.AuditoriaSeguridadWhereInput {
    return {
      ...(f.desde || f.hasta
        ? {
            creadoEn: {
              ...(f.desde ? { gte: f.desde } : {}),
              ...(f.hasta ? { lte: f.hasta } : {}),
            },
          }
        : {}),
      ...(f.sucursalId !== null ? { sucursalId: f.sucursalId } : {}),
      ...(f.actorUsuarioId !== null
        ? { actorUsuarioId: f.actorUsuarioId }
        : {}),
      ...(f.entidad !== null ? { entidad: f.entidad } : {}),
      ...(f.entidadId !== null ? { entidadId: f.entidadId } : {}),
      ...(f.accion !== null ? { accion: f.accion } : {}),
    };
  }
}
