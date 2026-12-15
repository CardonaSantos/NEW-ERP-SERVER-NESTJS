import { Injectable } from '@nestjs/common';

import { moduloActivoEn } from 'src/common/modulos/modulo-activo.where';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { AutenticacionQueryPort } from '../../application/queries/autenticacion-query.port';
import {
  CuentaSesion,
  MiContexto,
  SesionListadoItem,
  SucursalAsignada,
} from '../../application/queries/autenticacion.read-model';

const ID_EMPRESA = 1;

@Injectable()
export class AutenticacionPrismaQuery implements AutenticacionQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async cuenta(usuarioId: number): Promise<CuentaSesion | null> {
    const u = await this.db.usuario.findUnique({
      where: { id: usuarioId },
      select: {
        activo: true,
        eliminadoEn: true,
        contrasenaActualizadaEn: true,
        debeCambiarContrasena: true,
        perfil: { select: { sucursalPredeterminadaId: true } },
      },
    });
    if (!u) return null;

    return {
      activo: u.activo,
      eliminado: u.eliminadoEn !== null,
      contrasenaActualizadaEn: u.contrasenaActualizadaEn,
      debeCambiarContrasena: u.debeCambiarContrasena,
      sucursalPredeterminadaId: u.perfil?.sucursalPredeterminadaId ?? null,
    };
  }

  async sucursalesAsignadas(usuarioId: number): Promise<SucursalAsignada[]> {
    const filas = await this.db.usuarioSucursal.findMany({
      where: { usuarioId, sucursal: { activa: true } },
      orderBy: { sucursal: { nombre: 'asc' } },
      select: {
        sucursal: { select: { id: true, codigo: true, nombre: true } },
        rol: { select: { id: true, nombre: true } },
      },
    });
    return filas.map((f) => ({ ...f.sucursal, rol: f.rol }));
  }

  async versionPermisos(): Promise<number> {
    const e = await this.db.empresa.findUnique({
      where: { id: ID_EMPRESA },
      select: { versionPermisos: true },
    });
    return e?.versionPermisos ?? 0;
  }

  async miContexto(usuarioId: number, ahora: Date): Promise<MiContexto | null> {
    const [usuario, empresa, sucursales, modulos] = await Promise.all([
      this.db.usuario.findFirst({
        where: { id: usuarioId, eliminadoEn: null },
        select: {
          id: true,
          correo: true,
          nombre: true,
          debeCambiarContrasena: true,
          perfil: { select: { nombres: true, apellidos: true, puesto: true } },
        },
      }),
      this.db.empresa.findUnique({
        where: { id: ID_EMPRESA },
        select: {
          nombreComercial: true,
          razonSocial: true,
          nit: true,
          versionPermisos: true,
        },
      }),
      this.sucursalesAsignadas(usuarioId),
      this.db.modulo.findMany({
        where: moduloActivoEn(ahora),
        orderBy: [{ orden: 'asc' }, { clave: 'asc' }],
        select: { clave: true, nombre: true },
      }),
    ]);
    if (!usuario) return null;

    return {
      usuario: {
        id: usuario.id,
        correo: usuario.correo,
        nombre: usuario.nombre,
        nombres: usuario.perfil?.nombres ?? usuario.nombre,
        apellidos: usuario.perfil?.apellidos ?? null,
        puesto: usuario.perfil?.puesto ?? null,
        debeCambiarContrasena: usuario.debeCambiarContrasena,
      },
      empresa: empresa
        ? {
            nombreComercial: empresa.nombreComercial,
            razonSocial: empresa.razonSocial,
            nit: empresa.nit,
          }
        : null,
      sucursales,
      modulos,
      versionPermisos: empresa?.versionPermisos ?? 0,
    };
  }

  async sesionesVigentes(
    usuarioId: number,
    ahora: Date,
  ): Promise<SesionListadoItem[]> {
    const filas = await this.db.sesionUsuario.findMany({
      where: {
        usuarioId,
        revocadaEn: null,
        expiraAbsolutaEn: { gt: ahora },
        expiraInactividadEn: { gt: ahora },
      },
      orderBy: { ultimaActividadEn: 'desc' },
      select: {
        id: true,
        plataforma: true,
        ip: true,
        userAgent: true,
        creadaEn: true,
        ultimaActividadEn: true,
        expiraAbsolutaEn: true,
        sucursalActiva: { select: { id: true, nombre: true } },
      },
    });
    return filas;
  }
}
