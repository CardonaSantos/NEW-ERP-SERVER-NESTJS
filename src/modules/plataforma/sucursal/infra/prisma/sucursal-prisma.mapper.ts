import { Prisma, Sucursal } from '@prisma/client';

import { SucursalEntity } from '../../domain/entities/sucursal.entity';

export class SucursalPrismaMapper {
  static toDomain(r: Sucursal): SucursalEntity {
    return SucursalEntity.hydrate({
      id: r.id,
      codigo: r.codigo,
      nombre: r.nombre,
      codigoEstablecimientoSat: r.codigoEstablecimientoSat,
      nombreComercial: r.nombreComercial,
      direccion: r.direccion,
      departamentoId: r.departamentoId,
      municipioId: r.municipioId,
      codigoPostal: r.codigoPostal,
      telefono: r.telefono,
      activa: r.activa,
      desactivadaEn: r.desactivadaEn,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: SucursalEntity,
  ): Prisma.SucursalUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      codigo: p.codigo,
      nombre: p.nombre,
      codigoEstablecimientoSat: p.codigoEstablecimientoSat,
      nombreComercial: p.nombreComercial,
      direccion: p.direccion,
      departamentoId: p.departamentoId,
      municipioId: p.municipioId,
      codigoPostal: p.codigoPostal,
      telefono: p.telefono,
      activa: p.activa,
      desactivadaEn: p.desactivadaEn,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: SucursalEntity,
  ): Prisma.SucursalUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      codigo: p.codigo,
      nombre: p.nombre,
      codigoEstablecimientoSat: p.codigoEstablecimientoSat,
      nombreComercial: p.nombreComercial,
      direccion: p.direccion,
      departamentoId: p.departamentoId,
      municipioId: p.municipioId,
      codigoPostal: p.codigoPostal,
      telefono: p.telefono,
      activa: p.activa,
      desactivadaEn: p.desactivadaEn,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
