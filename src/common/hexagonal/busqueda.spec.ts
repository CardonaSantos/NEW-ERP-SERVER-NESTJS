import { contiene, idExacto, terminosDeBusqueda } from './busqueda';

describe('busqueda', () => {
  it('separa en palabras y descarta vacíos', () => {
    expect(terminosDeBusqueda('  martillo   de  uña ')).toEqual([
      'martillo',
      'de',
      'uña',
    ]);
    expect(terminosDeBusqueda(undefined)).toEqual([]);
    expect(terminosDeBusqueda('   ')).toEqual([]);
  });

  it('limita a 8 palabras', () => {
    expect(terminosDeBusqueda('a b c d e f g h i j')).toHaveLength(8);
  });

  it('un número también busca por id', () => {
    expect(idExacto('42')).toEqual([{ id: 42 }]);
    expect(idExacto('99999999999')).toEqual([]);
    expect(idExacto('abc')).toEqual([]);
  });

  it('contiene no distingue mayúsculas', () => {
    expect(contiene('x')).toEqual({ contains: 'x', mode: 'insensitive' });
  });
});
