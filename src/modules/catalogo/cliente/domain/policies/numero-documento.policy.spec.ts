import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';
import { normalizarNumeroDocumento } from './numero-documento.policy';

const error = (m: string) => new Error(m);
const normalizar = (t: TipoDocumentoCliente, n: string) =>
  normalizarNumeroDocumento(t, n, error);

describe('normalizarNumeroDocumento', () => {
  it('NIT: sin guiones y en mayúsculas', () => {
    expect(normalizar(TipoDocumentoCliente.NIT, '1234567-k')).toBe('1234567K');
    expect(() => normalizar(TipoDocumentoCliente.NIT, 'abc')).toThrow();
    expect(() => normalizar(TipoDocumentoCliente.NIT, '  ')).toThrow(
      'obligatorio',
    );
  });

  it('DPI: 13 dígitos', () => {
    expect(normalizar(TipoDocumentoCliente.CUI, '2345 67890 0101')).toBe(
      '2345678900101',
    );
    expect(() => normalizar(TipoDocumentoCliente.CUI, '123')).toThrow();
  });

  it('extranjero: letras y números', () => {
    expect(normalizar(TipoDocumentoCliente.EXT, 'ab-123456')).toBe('AB123456');
    expect(() => normalizar(TipoDocumentoCliente.EXT, 'a')).toThrow();
  });
});
