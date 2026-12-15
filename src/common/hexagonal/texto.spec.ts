import {
  codigoEnMayusculas,
  enteroEnRango,
  espacios,
  textoLargoOpcional,
  textoOpcional,
  textoRequerido,
} from './texto';

const error = (m: string) => new Error(m);

describe('texto', () => {
  it('colapsa espacios', () => {
    expect(espacios('  a   b ')).toBe('a b');
  });

  it('textoRequerido rechaza vacío y exceso', () => {
    expect(textoRequerido(' x  y ', 'El nombre', 10, error)).toBe('x y');
    expect(() => textoRequerido('  ', 'El nombre', 10, error)).toThrow(
      'El nombre es obligatorio.',
    );
    expect(() => textoRequerido('abcdef', 'El nombre', 3, error)).toThrow(
      'hasta 3 caracteres',
    );
  });

  it('textoOpcional deja null lo vacío', () => {
    expect(textoOpcional(undefined, 'Dato', 5, error)).toBeNull();
    expect(textoOpcional('  ', 'Dato', 5, error)).toBeNull();
    expect(textoOpcional(' ab ', 'Dato', 5, error)).toBe('ab');
    expect(() => textoOpcional('abcdef', 'Dato', 5, error)).toThrow();
  });

  it('textoLargoOpcional respeta los saltos de línea', () => {
    expect(textoLargoOpcional(' a\nb ', 'Notas', 10, error)).toBe('a\nb');
  });

  it('codigoEnMayusculas normaliza y valida', () => {
    expect(codigoEnMayusculas(' uni ', /^[A-Z]+$/, 'mal', error)).toBe('UNI');
    expect(() => codigoEnMayusculas('u-1', /^[A-Z]+$/, 'mal', error)).toThrow(
      'mal',
    );
  });

  it('enteroEnRango rechaza decimales y fuera de rango', () => {
    expect(enteroEnRango(3, 'Orden', 0, 10, error)).toBe(3);
    expect(() => enteroEnRango(1.5, 'Orden', 0, 10, error)).toThrow();
    expect(() => enteroEnRango(11, 'Orden', 0, 10, error)).toThrow();
  });
});
