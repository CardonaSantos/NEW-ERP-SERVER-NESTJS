import { AtributoValorInvalidoError } from '../errors/atributo-valor.errors';
import { AtributoValorEntity } from './atributo-valor.entity';

const base = { valor: ' Negro  ', codigoColor: ' #1a1a1a ' };
const nuevo = () => AtributoValorEntity.create(base);

describe('AtributoValorEntity', () => {
  it('normaliza al crear', () => {
    const p = nuevo().toPrimitives();

    expect(p.id).toBeNull();
    expect(p.valor).toBe('Negro');
    expect(p.codigoColor).toBe('#1a1a1a');
  });

  it('conserva el id para actualizar la fila existente', () => {
    const e = AtributoValorEntity.create({ ...base, id: 9 });

    expect(e.id).toBe(9);
  });

  it('rechaza un dato inválido', () => {
    expect(() =>
      AtributoValorEntity.create({ ...base, codigoColor: 'rojo' }),
    ).toThrow(AtributoValorInvalidoError);
  });
});
