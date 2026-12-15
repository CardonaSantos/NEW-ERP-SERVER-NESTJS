import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { AuditoriaRepositoryPort } from '../../domain/ports/auditoria-repository.port';
import { EventoAuditoriaProps } from '../../domain/props/evento-auditoria.props';

@Injectable()
export class AuditoriaPrismaRepository implements AuditoriaRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async registrar(evento: EventoAuditoriaProps): Promise<void> {
    await this.transaccional.cliente.auditoriaSeguridad.create({
      data: {
        actorUsuarioId: evento.actor.usuarioId,
        accion: evento.accion,
        entidad: evento.entidad,
        entidadId: String(evento.entidadId),
        sucursalId: evento.sucursalId ?? null,
        ip: evento.actor.ip,
        userAgent: evento.actor.userAgent,
        creadoEn: evento.creadoEn,
        cambios: evento.cambios?.length
          ? {
              create: evento.cambios.map((c) => ({
                campo: c.campo,
                valorAnterior: c.anterior,
                valorNuevo: c.nuevo,
              })),
            }
          : undefined,
      },
    });
  }
}
