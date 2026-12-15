import {
  AsignacionInvalidaError,
  UsuarioInvalidoError,
} from '../errors/usuario.errors';
import { UsuarioEntity } from './usuario.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-15T13:00:00Z');

const nuevo = (asignaciones = [{ sucursalId: 1, rolId: 2 }]) =>
  UsuarioEntity.create(
    {
      correo: ' Ana@Empresa.GT ',
      nombre: 'Ana López',
      nombres: 'Ana',
      apellidos: 'López',
      contrasenaTemporalHash: '$scrypt$hash',
      asignaciones,
      creadoPorId: 9,
    },
    ahora,
  );

const guardado = () =>
  UsuarioEntity.hydrate({ ...nuevo().toPrimitives(), id: 7 });

describe('UsuarioEntity', () => {
  it('nace activo, con contraseña temporal y el correo normalizado', () => {
    const p = nuevo().toPrimitives();

    expect(p.correo).toBe('ana@empresa.gt');
    expect(p.debeCambiarContrasena).toBe(true);
    expect(p.contrasenaActualizadaEn).toEqual(ahora);
    expect(p.asignaciones).toEqual([
      { sucursalId: 1, rolId: 2, asignadoPorId: 9, asignadoEn: ahora },
    ]);
  });

  it('exige al menos una sucursal y un solo rol por sucursal', () => {
    expect(() => nuevo([])).toThrow(AsignacionInvalidaError);
    expect(() =>
      nuevo([
        { sucursalId: 1, rolId: 2 },
        { sucursalId: 1, rolId: 3 },
      ]),
    ).toThrow(AsignacionInvalidaError);
  });

  it('cambiar la contraseña propia apaga la marca temporal; restablecerla la enciende', () => {
    const u = guardado();

    u.cambiarContrasenaPropia('$scrypt$nuevo', despues);
    expect(u.debeCambiarContrasena).toBe(false);
    expect(u.toPrimitives().contrasenaActualizadaEn).toEqual(despues);

    u.restablecerContrasena('$scrypt$temporal', despues);
    expect(u.debeCambiarContrasena).toBe(true);
    expect(() => u.restablecerContrasena('', despues)).toThrow(
      UsuarioInvalidoError,
    );
  });

  it('reemplazarAsignaciones conserva las que no cambian e informa la diferencia', () => {
    const u = guardado();

    const r = u.reemplazarAsignaciones(
      [
        { sucursalId: 1, rolId: 2 },
        { sucursalId: 4, rolId: 5 },
      ],
      3,
      despues,
    );

    expect(r).toEqual({
      agregadas: [{ sucursalId: 4, rolId: 5 }],
      quitadas: [],
    });
    const [primera, segunda] = u.toPrimitives().asignaciones;
    expect(primera).toEqual({
      sucursalId: 1,
      rolId: 2,
      asignadoPorId: 9,
      asignadoEn: ahora,
    });
    expect(segunda.asignadoPorId).toBe(3);

    expect(
      u.reemplazarAsignaciones([{ sucursalId: 4, rolId: 6 }], 3, despues),
    ).toEqual({
      agregadas: [{ sucursalId: 4, rolId: 6 }],
      quitadas: [
        { sucursalId: 1, rolId: 2 },
        { sucursalId: 4, rolId: 5 },
      ],
    });
  });

  it('desactivar impide entrar y es idempotente', () => {
    const u = guardado();

    expect(u.puedeEntrar).toBe(true);
    expect(u.desactivar(despues)).toBe(true);
    expect(u.desactivar(despues)).toBe(false);
    expect(u.puedeEntrar).toBe(false);
    expect(u.activar(despues)).toBe(true);
  });

  it('actualizarDatos devuelve solo lo que cambió', () => {
    const u = guardado();

    expect(
      u.actualizarDatos({ nombres: 'Ana', puesto: 'Cajera' }, despues),
    ).toEqual(['puesto']);
    expect(u.actualizarDatos({ correo: 'ANA@empresa.gt' }, despues)).toEqual(
      [],
    );
  });
});
