import { MetodoAutenticacion } from '../enums/metodo-autenticacion.enum';
import { MotivoRevocacion } from '../enums/motivo-revocacion.enum';
import { PlataformaSesion } from '../enums/plataforma-sesion.enum';
import { SesionEntity } from './sesion.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const H = 60 * 60 * 1000;
const cuenta = {
  activo: true,
  eliminado: false,
  contrasenaActualizadaEn: null,
};

const iniciar = (plataforma = PlataformaSesion.WEB) =>
  SesionEntity.iniciar(
    {
      usuarioId: 3,
      plataforma,
      sucursalActivaId: 1,
      instalacionId: null,
      metodos: [MetodoAutenticacion.CONTRASENA],
      ip: '10.0.0.1',
      userAgent: 'prueba',
    },
    ahora,
  );

describe('SesionEntity', () => {
  it('WEB: 12 h de inactividad y 7 días de tope', () => {
    const p = iniciar().toPrimitives();

    expect(p.expiraInactividadEn.getTime() - ahora.getTime()).toBe(12 * H);
    expect(p.expiraAbsolutaEn.getTime() - ahora.getTime()).toBe(7 * 24 * H);
    expect(p.autenticadaEn).toEqual(ahora);
  });

  it('la actividad extiende la inactividad sin pasar el tope absoluto', () => {
    const s = iniciar();
    const casiAlFinal = new Date(ahora.getTime() + 7 * 24 * H - H);

    s.registrarActividad(casiAlFinal, null, null);
    const p = s.toPrimitives();

    expect(p.expiraInactividadEn).toEqual(p.expiraAbsolutaEn);
    expect(s.vencimientoRefresh(casiAlFinal)).toEqual(p.expiraAbsolutaEn);
    expect(p.ip).toBe('10.0.0.1');
  });

  it('revocar es idempotente y deja la sesión inválida', () => {
    const s = iniciar();

    expect(s.revocar(MotivoRevocacion.LOGOUT, ahora)).toBe(true);
    expect(s.revocar(MotivoRevocacion.LOGOUT, ahora)).toBe(false);
    expect(s.motivoInvalidez(cuenta, ahora)).toBe('SESION_REVOCADA');
  });

  it('reautenticar la mantiene válida tras cambiar la contraseña', () => {
    const s = iniciar();
    const cambio = new Date(ahora.getTime() + H);
    const despues = { ...cuenta, contrasenaActualizadaEn: cambio };

    expect(s.motivoInvalidez(despues, cambio)).toBe('CONTRASENA_CAMBIADA');
    s.reautenticar(cambio);
    expect(s.motivoInvalidez(despues, cambio)).toBeNull();
  });
});
