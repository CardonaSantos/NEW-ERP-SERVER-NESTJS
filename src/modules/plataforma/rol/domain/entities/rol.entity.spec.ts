import {
  RolConUsuariosError,
  RolInvalidoError,
  RolSistemaProtegidoError,
} from '../errors/rol.errors';
import { RolEntity } from './rol.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-15T13:00:00Z');
const BASE = ['plataforma.rol.gestionar', 'plataforma.usuario.gestionar'];

const sistema = () =>
  RolEntity.hydrate({
    id: 1,
    nombre: 'Administrador',
    descripcion: null,
    plantillaClave: 'administrador',
    esSistema: true,
    activo: true,
    permisos: BASE,
    creadoEn: ahora,
    actualizadoEn: ahora,
  });

describe('RolEntity', () => {
  it('nace con permisos sin repetir y ordenados', () => {
    const rol = RolEntity.create(
      { nombre: '  Cajero ', permisos: ['b.x.y', 'a.x.y', 'b.x.y'] },
      ahora,
    );

    expect(rol.nombre).toBe('Cajero');
    expect(rol.permisos).toEqual(['a.x.y', 'b.x.y']);
    expect(rol.toPrimitives().esSistema).toBe(false);
  });

  it('rechaza un nombre vacío', () => {
    expect(() =>
      RolEntity.create({ nombre: ' ', permisos: [] }, ahora),
    ).toThrow(RolInvalidoError);
  });

  it('cambiarPermisos informa lo agregado y lo quitado', () => {
    const rol = RolEntity.hydrate({
      ...RolEntity.create(
        { nombre: 'Cajero', permisos: ['a.x.y'] },
        ahora,
      ).toPrimitives(),
      id: 2,
    });

    expect(rol.cambiarPermisos(['b.x.y'], BASE, despues)).toEqual({
      agregados: ['b.x.y'],
      quitados: ['a.x.y'],
    });
    expect(rol.actualizadoEn).toEqual(despues);
  });

  it('el rol de sistema no pierde permisos base, no se renombra ni se borra', () => {
    const rol = sistema();

    expect(() =>
      rol.cambiarPermisos(['plataforma.rol.gestionar'], BASE, despues),
    ).toThrow(RolSistemaProtegidoError);
    expect(
      rol.cambiarPermisos([...BASE, 'caja.sesion.abrir'], BASE, despues)
        .agregados,
    ).toEqual(['caja.sesion.abrir']);
    expect(() => rol.actualizar({ nombre: 'Jefe' }, despues)).toThrow(
      RolSistemaProtegidoError,
    );
    expect(rol.actualizar({ descripcion: 'Todo' }, despues)).toEqual([
      'descripcion',
    ]);
    expect(() => rol.asegurarEliminable(false)).toThrow(
      RolSistemaProtegidoError,
    );
  });

  it('un rol con usuarios no se borra', () => {
    const rol = RolEntity.hydrate({
      ...RolEntity.create(
        { nombre: 'Cajero', permisos: [] },
        ahora,
      ).toPrimitives(),
      id: 3,
    });

    expect(() => rol.asegurarEliminable(true)).toThrow(RolConUsuariosError);
    expect(() => rol.asegurarEliminable(false)).not.toThrow();
  });
});
