import { RelojFijo } from 'src/common/reloj/reloj-fijo';
import { UnidadDeTrabajoEnMemoria } from 'src/common/transaccion/unidad-de-trabajo-en-memoria';

import { PlataformaSesion } from '../../domain/enums/plataforma-sesion.enum';
import {
  CredencialesInvalidasError,
  RefreshInvalidoError,
} from '../../domain/errors/autenticacion.errors';
import {
  AutenticacionQueryFake,
  IntentosFake,
  SesionRepositoryFake,
  TokensFake,
  UsuarioFacadeFake,
} from '../../test/fakes/autenticacion.fakes';
import { EmisionTokensService } from '../services/emision-tokens.service';
import { IniciarSesionUseCase } from './iniciar-sesion.use-case';
import { RefrescarSesionUseCase } from './refrescar-sesion.use-case';

describe('Sesiones: login y refresh', () => {
  let reloj: RelojFijo;
  let repo: SesionRepositoryFake;
  let tokens: TokensFake;
  let intentos: IntentosFake;
  let consultas: AutenticacionQueryFake;
  let usuarios: UsuarioFacadeFake;
  let login: IniciarSesionUseCase;
  let refrescar: RefrescarSesionUseCase;

  const cliente = { ip: '10.0.0.1', userAgent: 'jest' };

  beforeEach(() => {
    reloj = new RelojFijo('2026-12-15T12:00:00Z');
    repo = new SesionRepositoryFake();
    tokens = new TokensFake();
    intentos = new IntentosFake();
    consultas = new AutenticacionQueryFake();
    usuarios = new UsuarioFacadeFake();
    consultas.cuentas.set(7, {
      activo: true,
      eliminado: false,
      contrasenaActualizadaEn: new Date('2026-12-01T00:00:00Z'),
      debeCambiarContrasena: false,
      sucursalPredeterminadaId: null,
    });
    consultas.asignadas.set(7, [
      {
        id: 3,
        codigo: 'NORTE',
        nombre: 'Norte',
        rol: { id: 2, nombre: 'Cajero' },
      },
    ]);

    const emision = new EmisionTokensService(tokens, consultas);
    login = new IniciarSesionUseCase(
      usuarios,
      repo,
      consultas,
      tokens,
      intentos,
      emision,
      reloj,
    );
    refrescar = new RefrescarSesionUseCase(
      repo,
      consultas,
      tokens,
      intentos,
      emision,
      new UnidadDeTrabajoEnMemoria(),
      reloj,
    );
  });

  const entrar = (
    plataforma:
      | PlataformaSesion.WEB
      | PlataformaSesion.ANDROID = PlataformaSesion.WEB,
  ) =>
    login.execute({
      correo: 'Cajero@Prueba.test',
      contrasena: 'secreta-123',
      plataforma,
      instalacionId: null,
      ...cliente,
    });

  describe('login', () => {
    it('crea la sesión en la única sucursal asignada y firma pv y suc', async () => {
      const r = await entrar();

      expect(r.sucursalActivaId).toBe(3);
      expect(r.refreshToken).toBe('opaco-1');
      expect(tokens.firmados[0]).toMatchObject({
        sub: 7,
        sid: r.sesionId,
        suc: 3,
        pv: 1,
      });
      expect(repo.refresh[0].hash).toBe('h:opaco-1');
      expect(intentos.registrados[0]).toMatchObject({
        tipo: 'LOGIN',
        exitoso: true,
      });
    });

    it('rechazo: mismo error al cliente y el motivo solo en la bitácora, con el correo en hash', async () => {
      usuarios.respuesta = {
        aceptado: false,
        motivo: 'USUARIO_INACTIVO',
        usuarioId: 7,
      };

      await expect(entrar()).rejects.toBeInstanceOf(CredencialesInvalidasError);
      expect(repo.sesiones.size).toBe(0);
      expect(intentos.registrados[0]).toMatchObject({
        exitoso: false,
        motivo: 'USUARIO_INACTIVO',
        correoHash: 'h:cajero@prueba.test',
      });
    });

    it('con varias sucursales y sin predeterminada, la sesión empieza sin sucursal', async () => {
      consultas.asignadas.get(7)!.push({
        id: 4,
        codigo: 'SUR',
        nombre: 'Sur',
        rol: { id: 2, nombre: 'Cajero' },
      });

      expect((await entrar()).sucursalActivaId).toBeNull();
    });
  });

  describe('refresh', () => {
    it('rota: el token nuevo funciona y el viejo queda usado', async () => {
      const r1 = await entrar(PlataformaSesion.ANDROID);
      reloj.avanzar({ minutos: 20 });

      const r2 = await refrescar.execute({
        refreshToken: r1.refreshToken,
        ...cliente,
      });

      expect(r2.sesionId).toBe(r1.sesionId);
      expect(r2.refreshToken).not.toBe(r1.refreshToken);
      expect(repo.refresh[0].usadoEn).not.toBeNull();
      await expect(
        refrescar.execute({ refreshToken: r2.refreshToken, ...cliente }),
      ).resolves.toBeDefined();
    });

    it('reusar un refresh ya rotado revoca la sesión entera', async () => {
      const r1 = await entrar(PlataformaSesion.ANDROID);
      const r2 = await refrescar.execute({
        refreshToken: r1.refreshToken,
        ...cliente,
      });
      reloj.avanzar({ minutos: 1 });

      await expect(
        refrescar.execute({ refreshToken: r1.refreshToken, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);

      // El token legítimo también muere: la sesión quedó revocada.
      await expect(
        refrescar.execute({ refreshToken: r2.refreshToken, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
      expect(
        repo.sesiones.get(r1.sesionId)!.toPrimitives().motivoRevocacion,
      ).toBe('REUTILIZACION_REFRESH');
    });

    it('dos pestañas que refrescan casi a la vez no tumban la sesión (gracia de 30 s)', async () => {
      const r1 = await entrar();
      const r2 = await refrescar.execute({
        refreshToken: r1.refreshToken,
        ...cliente,
      });
      reloj.establecer(new Date(reloj.ahora().getTime() + 5_000));

      await expect(
        refrescar.execute({ refreshToken: r1.refreshToken, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
      await expect(
        refrescar.execute({ refreshToken: r2.refreshToken, ...cliente }),
      ).resolves.toBeDefined();
    });

    it('una contraseña restablecida después del login invalida el refresh', async () => {
      const r1 = await entrar();
      reloj.avanzar({ minutos: 5 });
      consultas.cuentas.get(7)!.contrasenaActualizadaEn = reloj.ahora();
      reloj.avanzar({ minutos: 1 });

      await expect(
        refrescar.execute({ refreshToken: r1.refreshToken, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
    });

    it('la sesión web vence por inactividad (12 h)', async () => {
      const r1 = await entrar();
      reloj.avanzar({ horas: 13 });

      await expect(
        refrescar.execute({ refreshToken: r1.refreshToken, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
    });

    it('un token desconocido o ausente responde lo mismo', async () => {
      await expect(
        refrescar.execute({ refreshToken: 'nada', ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
      await expect(
        refrescar.execute({ refreshToken: null, ...cliente }),
      ).rejects.toBeInstanceOf(RefreshInvalidoError);
      expect(intentos.registrados.map((i) => i.motivo)).toEqual([
        'REFRESH_DESCONOCIDO',
        'REFRESH_AUSENTE',
      ]);
    });
  });
});
