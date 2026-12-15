import { puede, construirHabilidad } from 'src/common/autorizacion/habilidad';
import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';
import { PrismaService } from 'src/prisma/prisma.service';

import { SesionEntity } from '../../domain/entities/sesion.entity';
import { MetodoAutenticacion } from '../../domain/enums/metodo-autenticacion.enum';
import { MotivoRevocacion } from '../../domain/enums/motivo-revocacion.enum';
import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';
import { FuenteAutorizacionPrismaAdapter } from './fuente-autorizacion-prisma.adapter';
import { SesionPrismaRepository } from './sesion-prisma.repository';

/*
 * Contra Postgres con migraciones y semilla aplicadas (`npm run test:int`).
 * Cada prueba corre dentro de una transacción que se deshace al final.
 */

class Deshacer extends Error {}

const prisma = new PrismaService();
const transaccional = new PrismaTransaccional(prisma);
const fuente = new FuenteAutorizacionPrismaAdapter(transaccional);
const sesiones = new SesionPrismaRepository(transaccional);
const AHORA = new Date();

async function enTransaccion(prueba: () => Promise<void>): Promise<void> {
  await transaccional
    .ejecutar(async () => {
      await prueba();
      throw new Deshacer();
    })
    .catch((e) => {
      if (!(e instanceof Deshacer)) throw e;
    });
}

const db = () => transaccional.cliente;
const sufijo = () => `${Date.now()}${Math.floor(Math.random() * 1000)}`;

async function sucursal(nombre: string) {
  const municipio = await db().municipio.findFirstOrThrow();
  const s = sufijo();
  return db().sucursal.create({
    data: {
      codigo: `${nombre}-${s}`,
      nombre,
      codigoEstablecimientoSat: 1000 + Math.floor(Math.random() * 1_000_000),
      direccion: 'Prueba',
      departamentoId: municipio.departamentoId,
      municipioId: municipio.id,
    },
  });
}

async function rol(nombre: string, claves: string[]) {
  const permisos = await db().permiso.findMany({
    where: { clave: { in: claves } },
  });
  return db().rol.create({
    data: {
      nombre: `${nombre} ${sufijo()}`,
      permisos: { create: permisos.map((p) => ({ permisoId: p.id })) },
    },
  });
}

async function usuario(asignaciones: { sucursalId: number; rolId: number }[]) {
  return db().usuario.create({
    data: {
      correo: `int-${sufijo()}@prueba.test`,
      nombre: 'Prueba',
      contrasenaActualizadaEn: new Date(AHORA.getTime() - 3_600_000),
      sucursales: { create: asignaciones },
    },
  });
}

async function nuevaSesion(usuarioId: number, sucursalActivaId: number | null) {
  return sesiones.create(
    SesionEntity.iniciar(
      {
        usuarioId,
        plataforma: PlataformaSesion.WEB,
        sucursalActivaId,
        instalacionId: null,
        metodos: [MetodoAutenticacion.CONTRASENA],
        ip: null,
        userAgent: null,
      },
      AHORA,
    ),
    {
      hash: `hash-${sufijo()}`,
      expiraEn: new Date(AHORA.getTime() + 86_400_000),
    },
  );
}

afterAll(() => prisma.$disconnect());

describe('Autorización contra Postgres', () => {
  it('aislamiento por sucursal: un permiso por sucursal solo vale donde lo da el rol', () =>
    enTransaccion(async () => {
      const [norte, sur] = [await sucursal('NORTE'), await sucursal('SUR')];
      const encargado = await rol('Encargado', [
        'plataforma.dispositivo.gestionar',
        'plataforma.usuario.ver',
      ]);
      const vacio = await rol('Vacío', []);
      const u = await usuario([
        { sucursalId: norte.id, rolId: encargado.id },
        { sucursalId: sur.id, rolId: vacio.id },
      ]);

      const permisos = await fuente.permisosEfectivos(u.id, AHORA);

      const enNorte = construirHabilidad(permisos, norte.id);
      const enSur = construirHabilidad(permisos, sur.id);
      expect(puede(enNorte, 'plataforma.dispositivo.gestionar', norte.id)).toBe(
        true,
      );
      expect(puede(enSur, 'plataforma.dispositivo.gestionar', sur.id)).toBe(
        false,
      );
      // Global: vale también estando en Sur.
      expect(puede(enSur, 'plataforma.usuario.ver', sur.id)).toBe(true);
    }));

  it('un módulo dado de baja deja de dar sus permisos y sale de los activos', () =>
    enTransaccion(async () => {
      await db().modulo.create({
        data: {
          clave: 'pruebaint',
          nombre: 'Prueba',
          permisos: {
            create: {
              clave: 'pruebaint.cosa.ver',
              recurso: 'pruebaint.cosa',
              accion: 'ver',
              descripcion: 'x',
            },
          },
          activo: {
            create: { activoDesde: new Date(AHORA.getTime() - 86_400_000) },
          },
        },
      });
      const s = await sucursal('MOD');
      const r = await rol('ConModulo', ['pruebaint.cosa.ver']);
      const u = await usuario([{ sucursalId: s.id, rolId: r.id }]);

      expect(await fuente.modulosActivos(AHORA)).toContain('pruebaint');
      expect(
        (await fuente.permisosEfectivos(u.id, AHORA)).map((p) => p.clave),
      ).toContain('pruebaint.cosa.ver');

      await db().moduloActivo.update({
        where: { moduloClave: 'pruebaint' },
        data: { activoHasta: new Date(AHORA.getTime() - 1000) },
      });

      expect(await fuente.modulosActivos(AHORA)).not.toContain('pruebaint');
      expect(await fuente.permisosEfectivos(u.id, AHORA)).toEqual([]);
    }));

  it('sesionVigente: sucursal quitada, contraseña restablecida y revocación', () =>
    enTransaccion(async () => {
      const s = await sucursal('SES');
      const r = await rol('Ses', []);
      const u = await usuario([{ sucursalId: s.id, rolId: r.id }]);
      const sesion = await nuevaSesion(u.id, s.id);

      expect(
        (await fuente.sesionVigente(sesion.id!, u.id, AHORA))?.sucursalActivaId,
      ).toBe(s.id);
      expect(
        await fuente.sesionVigente(sesion.id!, u.id + 1, AHORA),
      ).toBeNull();

      // Le quitan la sucursal: la sesión sigue, sin sucursal activa.
      await db().usuarioSucursal.deleteMany({ where: { usuarioId: u.id } });
      expect(
        (await fuente.sesionVigente(sesion.id!, u.id, AHORA))?.sucursalActivaId,
      ).toBeNull();

      // Un admin restablece la contraseña: la sesión anterior deja de valer.
      await db().usuario.update({
        where: { id: u.id },
        data: { contrasenaActualizadaEn: new Date(AHORA.getTime() + 1000) },
      });
      expect(
        await fuente.sesionVigente(
          sesion.id!,
          u.id,
          new Date(AHORA.getTime() + 2000),
        ),
      ).toBeNull();

      const otra = await nuevaSesion(u.id, null);
      await sesiones.revocar([otra.id!], MotivoRevocacion.LOGOUT, AHORA);
      expect(await fuente.sesionVigente(otra.id!, u.id, AHORA)).toBeNull();
    }));

  it('rotarRefresh: solo un canje gana con el mismo refresh', () =>
    enTransaccion(async () => {
      const s = await sucursal('ROT');
      const r = await rol('Rot', []);
      const u = await usuario([{ sucursalId: s.id, rolId: r.id }]);
      const sesion = await nuevaSesion(u.id, s.id);
      const original = await db().refreshToken.findFirstOrThrow({
        where: { sesionId: sesion.id! },
      });
      const vence = new Date(AHORA.getTime() + 86_400_000);

      expect(
        await sesiones.rotarRefresh(
          original.id,
          sesion,
          { hash: `a-${sufijo()}`, expiraEn: vence },
          AHORA,
        ),
      ).toBe(true);
      expect(
        await sesiones.rotarRefresh(
          original.id,
          sesion,
          { hash: `b-${sufijo()}`, expiraEn: vence },
          AHORA,
        ),
      ).toBe(false);

      const fila = await db().refreshToken.findUniqueOrThrow({
        where: { id: original.id },
      });
      expect(fila.usadoEn).not.toBeNull();
      expect(fila.reemplazadoPorId).not.toBeNull();
    }));
});
