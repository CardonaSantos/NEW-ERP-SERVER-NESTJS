import { motivoSesionInvalida, sucursalInicial } from './sesion-vigente.policy';

const t = (iso: string) => new Date(iso);

const sesion = {
  revocadaEn: null,
  expiraInactividadEn: t('2026-12-16T00:00:00Z'),
  expiraAbsolutaEn: t('2026-12-20T00:00:00Z'),
  autenticadaEn: t('2026-12-15T10:00:00Z'),
};
const cuenta = {
  activo: true,
  eliminado: false,
  contrasenaActualizadaEn: t('2026-12-01T00:00:00Z'),
};
const ahora = t('2026-12-15T12:00:00Z');

describe('motivoSesionInvalida', () => {
  it('una sesión vigente de una cuenta activa vale', () => {
    expect(motivoSesionInvalida(sesion, cuenta, ahora)).toBeNull();
  });

  it('revocada, vencida o de un usuario inactivo no vale', () => {
    expect(
      motivoSesionInvalida({ ...sesion, revocadaEn: ahora }, cuenta, ahora),
    ).toBe('SESION_REVOCADA');
    expect(
      motivoSesionInvalida(sesion, cuenta, t('2026-12-16T00:00:00Z')),
    ).toBe('SESION_EXPIRADA_INACTIVIDAD');
    expect(
      motivoSesionInvalida(
        { ...sesion, expiraAbsolutaEn: ahora },
        cuenta,
        ahora,
      ),
    ).toBe('SESION_EXPIRADA_ABSOLUTA');
    expect(
      motivoSesionInvalida(sesion, { ...cuenta, activo: false }, ahora),
    ).toBe('USUARIO_INACTIVO');
  });

  it('una sesión autenticada antes del cambio de contraseña no vale', () => {
    expect(
      motivoSesionInvalida(
        sesion,
        { ...cuenta, contrasenaActualizadaEn: t('2026-12-15T11:00:00Z') },
        ahora,
      ),
    ).toBe('CONTRASENA_CAMBIADA');
    expect(
      motivoSesionInvalida(
        sesion,
        { ...cuenta, contrasenaActualizadaEn: sesion.autenticadaEn },
        ahora,
      ),
    ).toBeNull();
  });
});

describe('sucursalInicial', () => {
  it('con una sola sucursal la deja activa', () => {
    expect(sucursalInicial([4], null)).toBe(4);
  });

  it('con varias usa la predeterminada si sigue asignada', () => {
    expect(sucursalInicial([4, 5], 5)).toBe(5);
    expect(sucursalInicial([4, 5], 9)).toBeNull();
    expect(sucursalInicial([], null)).toBeNull();
  });
});
