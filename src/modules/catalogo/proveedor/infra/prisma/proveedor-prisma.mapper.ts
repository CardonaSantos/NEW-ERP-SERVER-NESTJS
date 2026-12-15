import { Prisma, Proveedor } from '@prisma/client';

import { ProveedorEntity } from '../../domain/entities/proveedor.entity';

export class ProveedorPrismaMapper {
  static toDomain(r: Proveedor): ProveedorEntity {
    return ProveedorEntity.hydrate({
      id: r.id,
      nit: r.nit,
      razonSocial: r.razonSocial,
      nombreComercial: r.nombreComercial,
      esExtranjero: r.esExtranjero,
      pais: r.pais,
      idTributarioExterno: r.idTributarioExterno,
      afiliacionIvaCodigo: r.afiliacionIvaCodigo,
      regimenIsrCodigo: r.regimenIsrCodigo,
      correo: r.correo,
      telefono: r.telefono,
      direccion: r.direccion,
      activo: r.activo,
      desactivadoEn: r.desactivadoEn,
      creadoPorId: r.creadoPorId,
      creadoEn: r.creadoEn,
      actualizadoEn: r.actualizadoEn,
    });
  }

  static toCreatePersistence(
    entity: ProveedorEntity,
  ): Prisma.ProveedorUncheckedCreateInput {
    const p = entity.toPrimitives();
    return {
      nit: p.nit,
      razonSocial: p.razonSocial,
      nombreComercial: p.nombreComercial,
      esExtranjero: p.esExtranjero,
      pais: p.pais,
      idTributarioExterno: p.idTributarioExterno,
      afiliacionIvaCodigo: p.afiliacionIvaCodigo,
      regimenIsrCodigo: p.regimenIsrCodigo,
      correo: p.correo,
      telefono: p.telefono,
      direccion: p.direccion,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      creadoPorId: p.creadoPorId,
      creadoEn: p.creadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }

  static toUpdatePersistence(
    entity: ProveedorEntity,
  ): Prisma.ProveedorUncheckedUpdateManyInput {
    const p = entity.toPrimitives();
    return {
      nit: p.nit,
      razonSocial: p.razonSocial,
      nombreComercial: p.nombreComercial,
      esExtranjero: p.esExtranjero,
      pais: p.pais,
      idTributarioExterno: p.idTributarioExterno,
      afiliacionIvaCodigo: p.afiliacionIvaCodigo,
      regimenIsrCodigo: p.regimenIsrCodigo,
      correo: p.correo,
      telefono: p.telefono,
      direccion: p.direccion,
      activo: p.activo,
      desactivadoEn: p.desactivadoEn,
      actualizadoEn: p.actualizadoEn,
    };
  }
}
