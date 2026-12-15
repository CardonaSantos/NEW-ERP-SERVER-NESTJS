import { ClienteContactoInvalidoError } from '../errors/cliente-contacto.errors';
import { ClienteContactoEntity } from './cliente-contacto.entity';

const base = {
  nombre: ' Ana   Pérez ',
  correo: 'Ana@Correo.com',
  esPrincipal: undefined,
};
const nuevo = () => ClienteContactoEntity.create(base);

describe('ClienteContactoEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.nombre).toBe('Ana Pérez');
    expect(p.correo).toBe('ana@correo.com');
    expect(p.esPrincipal).toBe(false);
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = ClienteContactoEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() => ClienteContactoEntity.create({ ...base, nombre: '' })).toThrow(
      ClienteContactoInvalidoError,
    );
  });
});
