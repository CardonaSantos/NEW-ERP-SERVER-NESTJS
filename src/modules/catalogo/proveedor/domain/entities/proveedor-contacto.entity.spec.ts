import { ProveedorContactoInvalidoError } from '../errors/proveedor-contacto.errors';
import { ProveedorContactoEntity } from './proveedor-contacto.entity';

const base = {
  nombre: ' Ana   Pérez ',
  correo: 'Ana@Correo.com',
  esPrincipal: undefined,
};
const nuevo = () => ProveedorContactoEntity.create(base);

describe('ProveedorContactoEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.nombre).toBe('Ana Pérez');
    expect(p.correo).toBe('ana@correo.com');
    expect(p.esPrincipal).toBe(false);
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = ProveedorContactoEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() =>
      ProveedorContactoEntity.create({ ...base, nombre: '' }),
    ).toThrow(ProveedorContactoInvalidoError);
  });
});
