import { Injectable } from '@nestjs/common';

import {
  FuenteAutorizacionPort,
  SesionAutorizada,
} from 'src/common/autorizacion/fuente-autorizacion.port';
import { PermisoEfectivo } from 'src/common/autorizacion/habilidad';
import { moduloActivoEn } from 'src/common/modulos/modulo-activo.where';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { motivoSesionInvalida } from '../../domain/policies/sesion-vigente.policy';

const ID_EMPRESA = 1;

/**
 * Lo que lee la cadena de guards en cada petición. Usa la misma regla de
 * vigencia que el refresh (`motivoSesionInvalida`).
 */
@Injectable()
export class FuenteAutorizacionPrismaAdapter implements FuenteAutorizacionPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get prisma() {
    return this.transaccional.cliente;
  }

  async sesionVigente(
    sesionId: string,
    usuarioId: number,
    ahora: Date,
  ): Promise<SesionAutorizada | null> {
    const [sesion, empresa] = await Promise.all([
      this.prisma.sesionUsuario.findUnique({
        where: { id: sesionId },
        select: {
          usuarioId: true,
          revocadaEn: true,
          expiraInactividadEn: true,
          expiraAbsolutaEn: true,
          autenticadaEn: true,
          sucursalActivaId: true,
          usuario: {
            select: {
              activo: true,
              eliminadoEn: true,
              contrasenaActualizadaEn: true,
              debeCambiarContrasena: true,
            },
          },
          // La sucursal activa vale solo si sigue activa y asignada.
          sucursalActiva: {
            select: {
              activa: true,
              usuarios: { where: { usuarioId }, select: { rolId: true } },
            },
          },
        },
      }),
      this.prisma.empresa.findUnique({
        where: { id: ID_EMPRESA },
        select: { versionPermisos: true, estadoLicencia: true },
      }),
    ]);

    if (!sesion || sesion.usuarioId !== usuarioId) return null;

    const motivo = motivoSesionInvalida(
      sesion,
      {
        activo: sesion.usuario.activo,
        eliminado: sesion.usuario.eliminadoEn !== null,
        contrasenaActualizadaEn: sesion.usuario.contrasenaActualizadaEn,
      },
      ahora,
    );
    if (motivo) return null;

    const sucursalVigente =
      sesion.sucursalActiva?.activa === true &&
      sesion.sucursalActiva.usuarios.length > 0;

    return {
      usuarioId,
      sesionId,
      sucursalActivaId: sucursalVigente ? sesion.sucursalActivaId : null,
      debeCambiarContrasena: sesion.usuario.debeCambiarContrasena,
      versionPermisos: empresa?.versionPermisos ?? 0,
      licenciaSuspendida: empresa?.estadoLicencia === 'SUSPENDIDA',
    };
  }

  async permisosEfectivos(
    usuarioId: number,
    ahora: Date,
  ): Promise<PermisoEfectivo[]> {
    const asignaciones = await this.prisma.usuarioSucursal.findMany({
      where: { usuarioId, sucursal: { activa: true }, rol: { activo: true } },
      select: {
        sucursalId: true,
        rol: {
          select: {
            permisos: {
              where: {
                permiso: { retiradoEn: null, modulo: moduloActivoEn(ahora) },
              },
              select: {
                permiso: {
                  select: {
                    clave: true,
                    porSucursal: true,
                    requiereAutorizacion: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    return asignaciones.flatMap((a) =>
      a.rol.permisos.map(({ permiso }) => ({
        ...permiso,
        sucursalId: a.sucursalId,
      })),
    );
  }

  async modulosActivos(ahora: Date): Promise<string[]> {
    const modulos = await this.prisma.modulo.findMany({
      where: moduloActivoEn(ahora),
      select: { clave: true },
    });
    return modulos.map((m) => m.clave);
  }
}
