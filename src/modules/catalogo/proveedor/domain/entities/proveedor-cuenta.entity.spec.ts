import { MonedaCuenta } from '../enums/moneda-cuenta.enum';
import { TipoCuentaBancaria } from '../enums/tipo-cuenta-bancaria.enum';
import { ProveedorCuentaInvalidoError } from '../errors/proveedor-cuenta.errors';
import { ProveedorCuentaEntity } from './proveedor-cuenta.entity';

const base = { banco: ' Banco  Industrial ', numero: '  123-456 ' };
const nuevo = () => ProveedorCuentaEntity.create(base);

describe('ProveedorCuentaEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.banco).toBe('Banco Industrial');
    expect(p.numero).toBe('123-456');
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = ProveedorCuentaEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() => ProveedorCuentaEntity.create({ ...base, banco: '' })).toThrow(
      ProveedorCuentaInvalidoError,
    );
  });
});
