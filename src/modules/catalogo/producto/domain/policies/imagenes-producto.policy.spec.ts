import { normalizarImagenes } from './configuracion-producto.policy';

describe('normalizarImagenes', () => {
  it('marca la primera como principal si ninguna lo es y ordena por posición', () => {
    const r = normalizarImagenes([{ archivoId: 'a' }, { archivoId: 'b' }]);
    expect(r.map((i) => [i.orden, i.esPrincipal])).toEqual([
      [0, true],
      [1, false],
    ]);
  });

  it('respeta la principal indicada', () => {
    const r = normalizarImagenes([
      { archivoId: 'a' },
      { archivoId: 'b', esPrincipal: true },
    ]);
    expect(r.map((i) => i.esPrincipal)).toEqual([false, true]);
  });

  it('rechaza repetidas y más de una principal', () => {
    expect(() =>
      normalizarImagenes([{ archivoId: 'a' }, { archivoId: 'a' }]),
    ).toThrow();
    expect(() =>
      normalizarImagenes([
        { archivoId: 'a', esPrincipal: true },
        { archivoId: 'b', esPrincipal: true },
      ]),
    ).toThrow();
  });
});
