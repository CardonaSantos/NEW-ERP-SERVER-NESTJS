import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';
import { ClienteDocumentoInvalidoError } from '../errors/cliente-documento.errors';
import { ClienteDocumentoEntity } from './cliente-documento.entity';

const base = { tipo: TipoDocumentoCliente.NIT, numero: ' 1234567-k ' };
const nuevo = () => ClienteDocumentoEntity.create(base);

describe('ClienteDocumentoEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.tipo).toBe(TipoDocumentoCliente.NIT);
    expect(p.numero).toBe('1234567K');
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = ClienteDocumentoEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() =>
      ClienteDocumentoEntity.create({ ...base, numero: '12-AB' }),
    ).toThrow(ClienteDocumentoInvalidoError);
  });

  it('el DPI son 13 dígitos', () => {
    expect(
      ClienteDocumentoEntity.create({
        tipo: TipoDocumentoCliente.CUI,
        numero: '2345 67890 0101',
      }).toPrimitives().numero,
    ).toBe('2345678900101');
    expect(() =>
      ClienteDocumentoEntity.create({
        tipo: TipoDocumentoCliente.CUI,
        numero: '123',
      }),
    ).toThrow(ClienteDocumentoInvalidoError);
  });
});
