import {
  TipoPersona as TipoPersonaPrisma,
  Prisma,
  Cliente,
} from '@prisma/client';

import { TipoPersona } from '../../domain/enums/tipo-persona.enum';
import { ClienteEntity } from '../../domain/entities/cliente.entity';

export const TIPOPERSONA_DOMINIO: Record<TipoPersonaPrisma, TipoPersona> = {
  INDIVIDUAL: TipoPersona.INDIVIDUAL,
  JURIDICA: TipoPersona.JURIDICA,
};

export class ClientePrismaMapper {
  static toDomain(r: Cliente): ClienteEntity {
    return ClienteEntity.hydrate({
      id: r.id,
      tipoPersona: TIPOPERSONA_DOMINIO[r.tipoPersona],
      nombre: r.nombre,
      nombreComercial: r.nombreComercial,
      correo: r.correo,
      telefono: r.telefono,
      grupoClienteId: r.grupoClienteId,
      esAgenteRetenedor: r.esAgenteRetenedor,
      notas: r.notas,
      activo: r.activo,
      desactivadoEn: r.desactivadoEn,
      creadoPorId: r.creadoPorId,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: ClienteEntity,
  ): Prisma.ClienteUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      tipoPersona: p.tipoPersona as TipoPersonaPrisma,
      nombre: p.nombre,
      nombreComercial: p.nombreComercial,
      correo: p.correo,
      telefono: p.telefono,
      grupoClienteId: p.grupoClienteId,
      esAgenteRetenedor: p.esAgenteRetenedor,
      notas: p.notas,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      creadoPorId: p.creadoPorId,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: ClienteEntity,
  ): Prisma.ClienteUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      tipoPersona: p.tipoPersona as TipoPersonaPrisma,
      nombre: p.nombre,
      nombreComercial: p.nombreComercial,
      correo: p.correo,
      telefono: p.telefono,
      grupoClienteId: p.grupoClienteId,
      esAgenteRetenedor: p.esAgenteRetenedor,
      notas: p.notas,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
