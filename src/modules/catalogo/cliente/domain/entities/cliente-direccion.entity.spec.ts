import { ClienteDireccionInvalidoError } from '../errors/cliente-direccion.errors';
import { ClienteDireccionEntity } from './cliente-direccion.entity';

const base = {
  direccion: ' 4a calle   10-20 zona 1 ',
  latitud: 14.6407,
  longitud: -90.5133,
};
const nuevo = () => ClienteDireccionEntity.create(base);

describe('ClienteDireccionEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.direccion).toBe('4a calle 10-20 zona 1');
    expect(p.latitud).toBe(14.6407);
    expect(p.longitud).toBe(-90.5133);
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = ClienteDireccionEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() =>
      ClienteDireccionEntity.create({ ...base, latitud: 95 }),
    ).toThrow(ClienteDireccionInvalidoError);
  });

  it('latitud y longitud van juntas', () => {
    expect(() =>
      ClienteDireccionEntity.create({ direccion: 'Zona 1', latitud: 14.6 }),
    ).toThrow(ClienteDireccionInvalidoError);
  });
});
