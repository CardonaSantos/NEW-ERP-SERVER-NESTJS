import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';

import { RelojFijo } from '../reloj/reloj-fijo';
import { Public, Requiere, SoloAutenticado } from './acceso.decorators';
import { AutenticacionGuard } from './autenticacion.guard';
import {
  CambioContrasenaRequeridoError,
  LicenciaSuspendidaError,
  ModuloNoContratadoError,
  NoAutenticadoError,
  ProhibidoError,
  SucursalRequeridaError,
} from './autorizacion.errors';
import {
  FuenteAutorizacionPort,
  SesionAutorizada,
} from './fuente-autorizacion.port';
import { PermisoEfectivo } from './habilidad';
import { LicenciaGuard } from './licencia.guard';
import { PeticionAutorizada } from './peticion-autorizada';
import { PermisoGuard } from './permiso.guard';
import { ResolutorAutorizacion } from './resolutor-autorizacion';

/* Una prueba por paso de la cadena (estándar §6.1, §13). */

class Rutas {
  @Public() publica() {}
  @SoloAutenticado() perfil() {}
  @SoloAutenticado({ conContrasenaTemporal: true }) cambiarContrasena() {}
  @Requiere('plataforma.usuario.ver') usuarios() {}
  @Requiere('plataforma.dispositivo.gestionar') dispositivos() {}
  @Requiere('ventas.venta.crear') vender() {}
  sinMarca() {}
}

class FuenteFake implements FuenteAutorizacionPort {
  sesion: SesionAutorizada | null = {
    usuarioId: 7,
    sesionId: 'sesion-1',
    sucursalActivaId: 1,
    debeCambiarContrasena: false,
    versionPermisos: 1,
    licenciaSuspendida: false,
  };
  permisos: PermisoEfectivo[] = [];
  modulos = ['plataforma'];

  async sesionVigente(sesionId: string, usuarioId: number) {
    return this.sesion &&
      this.sesion.sesionId === sesionId &&
      this.sesion.usuarioId === usuarioId
      ? { ...this.sesion }
      : null;
  }
  async permisosEfectivos() {
    return this.permisos;
  }
  async modulosActivos() {
    return this.modulos;
  }
}

const SECRETO = 'x'.repeat(32);

function contexto(
  ruta: keyof Rutas,
  peticion: Partial<PeticionAutorizada>,
): ExecutionContext {
  return {
    getType: () => 'http',
    getHandler: () => Rutas.prototype[ruta],
    getClass: () => Rutas,
    switchToHttp: () => ({ getRequest: () => peticion }),
  } as unknown as ExecutionContext;
}

describe('Cadena de guards', () => {
  const reflector = new Reflector();
  const jwt = new JwtService({
    secret: SECRETO,
    signOptions: { algorithm: 'HS256', expiresIn: 900 },
    verifyOptions: { algorithms: ['HS256'] },
  });
  let fuente: FuenteFake;
  let reloj: RelojFijo;
  let cadena: [AutenticacionGuard, LicenciaGuard, PermisoGuard];

  const token = (claims: object = { sub: 7, sid: 'sesion-1', pv: 1 }) =>
    jwt.signAsync(claims);

  async function pasar(ruta: keyof Rutas, cabecera?: string) {
    const peticion = {
      headers: cabecera ? { authorization: cabecera } : {},
    } as PeticionAutorizada;
    for (const guard of cadena)
      await guard.canActivate(contexto(ruta, peticion));
    return peticion;
  }

  beforeEach(() => {
    fuente = new FuenteFake();
    reloj = new RelojFijo('2026-12-15T12:00:00Z');
    const resolutor = new ResolutorAutorizacion(fuente, reloj);
    cadena = [
      new AutenticacionGuard(reflector, jwt, fuente, reloj),
      new LicenciaGuard(reflector, resolutor),
      new PermisoGuard(reflector, resolutor),
    ];
  });

  describe('paso 0: toda ruta declara su acceso', () => {
    it('niega una ruta sin @Public, @SoloAutenticado ni @Requiere', async () => {
      await expect(
        pasar('sinMarca', `Bearer ${await token()}`),
      ).rejects.toBeInstanceOf(ProhibidoError);
    });

    it('deja pasar @Public sin token', async () => {
      await expect(pasar('publica')).resolves.toBeDefined();
    });
  });

  describe('paso 1: token y sesión', () => {
    it('sin token responde no autenticado', async () => {
      await expect(pasar('perfil')).rejects.toBeInstanceOf(NoAutenticadoError);
    });

    it('rechaza un token firmado con otro secreto', async () => {
      const ajeno = await new JwtService({ secret: 'y'.repeat(32) }).signAsync(
        { sub: 7, sid: 'sesion-1' },
        { expiresIn: 900 },
      );
      await expect(pasar('perfil', `Bearer ${ajeno}`)).rejects.toBeInstanceOf(
        NoAutenticadoError,
      );
    });

    it('rechaza un token sin vencimiento', async () => {
      const sinExp = await new JwtService({ secret: SECRETO }).signAsync({
        sub: 7,
        sid: 'sesion-1',
      });
      await expect(pasar('perfil', `Bearer ${sinExp}`)).rejects.toBeInstanceOf(
        NoAutenticadoError,
      );
    });

    it('rechaza un token de una sesión revocada', async () => {
      const t = await token();
      fuente.sesion = null;
      await expect(pasar('perfil', `Bearer ${t}`)).rejects.toBeInstanceOf(
        NoAutenticadoError,
      );
    });

    it('deja la sesión en la petición', async () => {
      const peticion = await pasar('perfil', `bearer ${await token()}`);
      expect(peticion.autorizacion?.sesion.sesionId).toBe('sesion-1');
      expect(peticion.user).toEqual({ id: 7 });
      expect(peticion.autorizacion?.habilidad).toBeDefined();
    });

    it('con contraseña temporal solo entra a las rutas que lo permiten', async () => {
      fuente.sesion!.debeCambiarContrasena = true;
      const t = `Bearer ${await token()}`;
      await expect(pasar('perfil', t)).rejects.toBeInstanceOf(
        CambioContrasenaRequeridoError,
      );
      await expect(pasar('cambiarContrasena', t)).resolves.toBeDefined();
    });
  });

  describe('paso 2: licencia y módulo', () => {
    beforeEach(() => {
      fuente.permisos = [
        {
          clave: 'plataforma.usuario.ver',
          porSucursal: false,
          requiereAutorizacion: false,
          sucursalId: 1,
        },
        {
          clave: 'ventas.venta.crear',
          porSucursal: true,
          requiereAutorizacion: false,
          sucursalId: 1,
        },
      ];
    });

    it('licencia suspendida bloquea las rutas con permiso', async () => {
      fuente.sesion!.licenciaSuspendida = true;
      const t = `Bearer ${await token()}`;
      await expect(pasar('usuarios', t)).rejects.toBeInstanceOf(
        LicenciaSuspendidaError,
      );
      // pero no /auth/me ni el cambio de contraseña
      await expect(pasar('perfil', t)).resolves.toBeDefined();
    });

    it('un módulo no contratado responde 403 aunque el rol tenga el permiso', async () => {
      await expect(
        pasar('vender', `Bearer ${await token()}`),
      ).rejects.toBeInstanceOf(ModuloNoContratadoError);
    });
  });

  describe('pasos 3 y 4: permiso y sucursal', () => {
    it('sin el permiso responde prohibido', async () => {
      await expect(
        pasar('usuarios', `Bearer ${await token()}`),
      ).rejects.toBeInstanceOf(ProhibidoError);
    });

    it('un permiso global vale en cualquier sucursal', async () => {
      fuente.permisos = [
        {
          clave: 'plataforma.usuario.ver',
          porSucursal: false,
          requiereAutorizacion: false,
          sucursalId: 2,
        },
      ];
      await expect(
        pasar('usuarios', `Bearer ${await token()}`),
      ).resolves.toBeDefined();
    });

    it('un permiso por sucursal solo vale en la sucursal donde lo da el rol', async () => {
      fuente.permisos = [
        {
          clave: 'plataforma.dispositivo.gestionar',
          porSucursal: true,
          requiereAutorizacion: false,
          sucursalId: 2,
        },
      ];
      await expect(
        pasar('dispositivos', `Bearer ${await token()}`),
      ).rejects.toBeInstanceOf(ProhibidoError);

      fuente.sesion!.sucursalActivaId = 2;
      fuente.sesion!.versionPermisos = 2;
      await expect(
        pasar('dispositivos', `Bearer ${await token()}`),
      ).resolves.toBeDefined();
    });

    it('un permiso por sucursal sin sucursal activa pide elegirla', async () => {
      fuente.permisos = [
        {
          clave: 'plataforma.dispositivo.gestionar',
          porSucursal: true,
          requiereAutorizacion: false,
          sucursalId: 1,
        },
      ];
      fuente.sesion!.sucursalActivaId = null;
      await expect(
        pasar('dispositivos', `Bearer ${await token()}`),
      ).rejects.toBeInstanceOf(SucursalRequeridaError);
    });

    it('un cambio de permisos se ve en cuanto sube versionPermisos', async () => {
      const t = `Bearer ${await token()}`;
      await expect(pasar('usuarios', t)).rejects.toBeInstanceOf(ProhibidoError);

      fuente.permisos = [
        {
          clave: 'plataforma.usuario.ver',
          porSucursal: false,
          requiereAutorizacion: false,
          sucursalId: 1,
        },
      ];
      // misma versión: sigue la caché
      await expect(pasar('usuarios', t)).rejects.toBeInstanceOf(ProhibidoError);

      fuente.sesion!.versionPermisos = 2;
      await expect(pasar('usuarios', t)).resolves.toBeDefined();
    });
  });
});
