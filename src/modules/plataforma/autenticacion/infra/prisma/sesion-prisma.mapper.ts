import {
  MetodoAutenticacion as MetodoPrisma,
  PlataformaSesion as PlataformaPrisma,
  SesionUsuario,
} from '@prisma/client';

import { SesionEntity } from '../../domain/entities/sesion.entity';
import { MetodoAutenticacion } from '../../domain/enums/metodo-autenticacion.enum';
import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';

const PLATAFORMA: Record<PlataformaPrisma, PlataformaSesion> = {
  WEB: PlataformaSesion.WEB,
  ANDROID: PlataformaSesion.ANDROID,
  POS: PlataformaSesion.POS,
};

const METODO: Record<MetodoPrisma, MetodoAutenticacion> = {
  CONTRASENA: MetodoAutenticacion.CONTRASENA,
  PIN: MetodoAutenticacion.PIN,
  TOTP: MetodoAutenticacion.TOTP,
  CODIGO_RECUPERACION: MetodoAutenticacion.CODIGO_RECUPERACION,
};

export class SesionPrismaMapper {
  static toDomain(r: SesionUsuario): SesionEntity {
    return SesionEntity.hydrate({
      id: r.id,
      usuarioId: r.usuarioId,
      plataforma: PLATAFORMA[r.plataforma],
      sucursalActivaId: r.sucursalActivaId,
      instalacionId: r.instalacionId,
      metodos: r.metodosAutenticacion.map((m) => METODO[m]),
      autenticadaEn: r.autenticadaEn,
      ip: r.ip,
      userAgent: r.userAgent,
      creadaEn: r.creadaEn,
      ultimaActividadEn: r.ultimaActividadEn,
      expiraInactividadEn: r.expiraInactividadEn,
      expiraAbsolutaEn: r.expiraAbsolutaEn,
      revocadaEn: r.revocadaEn,
      motivoRevocacion: r.motivoRevocacion,
    });
  }

  static toCreatePersistence(entity: SesionEntity) {
    const p = entity.toPrimitives();
    return {
      usuarioId: p.usuarioId,
      plataforma: p.plataforma as PlataformaPrisma,
      sucursalActivaId: p.sucursalActivaId,
      instalacionId: p.instalacionId,
      metodosAutenticacion: p.metodos as MetodoPrisma[],
      autenticadaEn: p.autenticadaEn,
      ip: p.ip,
      userAgent: p.userAgent,
      creadaEn: p.creadaEn,
      ultimaActividadEn: p.ultimaActividadEn,
      expiraInactividadEn: p.expiraInactividadEn,
      expiraAbsolutaEn: p.expiraAbsolutaEn,
    };
  }

  static toUpdatePersistence(entity: SesionEntity) {
    const p = entity.toPrimitives();
    return {
      sucursalActivaId: p.sucursalActivaId,
      autenticadaEn: p.autenticadaEn,
      ip: p.ip,
      userAgent: p.userAgent,
      ultimaActividadEn: p.ultimaActividadEn,
      expiraInactividadEn: p.expiraInactividadEn,
    };
  }
}
