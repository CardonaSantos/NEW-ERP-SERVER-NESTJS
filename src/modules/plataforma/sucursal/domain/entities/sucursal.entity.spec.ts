import { SucursalInvalidaError } from '../errors/sucursal.errors';
import { SucursalEntity } from './sucursal.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const despues = new Date('2026-12-16T12:00:00Z');

const nueva = () =>
  SucursalEntity.create(
    {
      codigo: ' xela-01 ',
      nombre: ' Quetzaltenango  centro ',
      codigoEstablecimientoSat: 2,
      direccion: '4a calle 10-20 zona 1',
      departamentoId: 9,
      municipioId: 120,
    },
    ahora,
  );

const hidratada = () =>
  SucursalEntity.hydrate({ ...nueva().toPrimitives(), id: 5 });

describe('SucursalEntity', () => {
  it('nace activa, normaliza el código y pone el código postal por defecto', () => {
    const p = nueva().toPrimitives();

    expect(p.codigo).toBe('XELA-01');
    expect(p.nombre).toBe('Quetzaltenango centro');
    expect(p.codigoPostal).toBe('01001');
    expect(p.activa).toBe(true);
  });

  it('rechaza código, establecimiento y código postal inválidos', () => {
    const base = nueva().toPrimitives();
    const crear = (cambio: object) => () =>
      SucursalEntity.create({ ...base, ...cambio }, ahora);

    expect(crear({ codigo: 'con espacio' })).toThrow(SucursalInvalidaError);
    expect(crear({ codigoEstablecimientoSat: 0 })).toThrow(
      SucursalInvalidaError,
    );
    expect(crear({ codigoPostal: '123' })).toThrow(SucursalInvalidaError);
    expect(crear({ direccion: '  ' })).toThrow(SucursalInvalidaError);
  });

  it('actualizar devuelve solo lo que cambió', () => {
    const s = hidratada();

    expect(s.actualizar({ nombre: 'Quetzaltenango centro' }, despues)).toEqual(
      [],
    );
    expect(
      s.actualizar({ nombre: 'Xela', telefono: '7765-0000' }, despues),
    ).toEqual(['nombre', 'telefono']);
    expect(s.actualizadoEn).toEqual(despues);
  });

  it('desactivar y activar son idempotentes', () => {
    const s = hidratada();

    expect(s.desactivar(despues)).toBe(true);
    expect(s.desactivar(despues)).toBe(false);
    expect(s.toPrimitives().desactivadaEn).toEqual(despues);
    expect(s.activar(despues)).toBe(true);
    expect(s.toPrimitives().desactivadaEn).toBeNull();
  });
});
