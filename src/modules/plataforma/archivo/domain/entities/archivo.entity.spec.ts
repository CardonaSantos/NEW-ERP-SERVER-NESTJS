import { ArchivoInvalidoError } from '../errors/archivo.errors';
import { ArchivoEntity } from './archivo.entity';

const ahora = new Date('2026-12-15T12:00:00Z');
const base = {
  id: 'a1',
  clave: 'privado/clientes/2026/12/15/a1.pdf',
  bucket: 'b',
  nombreOriginal: 'C:\\docs\\DPI frente.pdf',
  mimeType: 'application/pdf',
  tamanoBytes: 10,
  sha256: 'x',
  ancho: null,
  alto: null,
  subidoPorId: 3,
};

describe('ArchivoEntity', () => {
  it('guarda solo el nombre del archivo, sin ruta', () => {
    expect(
      ArchivoEntity.create(base, ahora).toPrimitives().nombreOriginal,
    ).toBe('DPI frente.pdf');
  });

  it('rechaza un nombre vacío', () => {
    expect(() =>
      ArchivoEntity.create({ ...base, nombreOriginal: ' ' }, ahora),
    ).toThrow(ArchivoInvalidoError);
  });

  it('marcarEliminado avisa si hubo cambio', () => {
    const a = ArchivoEntity.create(base, ahora);
    expect(a.marcarEliminado(ahora)).toBe(true);
    expect(a.marcarEliminado(ahora)).toBe(false);
    expect(a.toPrimitives().eliminadoEn).toEqual(ahora);
  });
});
