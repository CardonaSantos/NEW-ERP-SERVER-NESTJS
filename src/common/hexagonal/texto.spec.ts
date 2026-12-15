import {
  codigoEnMayusculas,
  colorOpcional,
  decimalOpcional,
  correoOpcional,
  enteroOpcional,
  enumValido,
  idOpcional,
  idRequerido,
  nitOpcional,
  slugOpcional,
  slugValido,
  slugificar,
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

  it('correoOpcional normaliza y valida', () => {
    expect(correoOpcional(' Ana@Correo.COM ', 'El correo', error)).toBe(
      'ana@correo.com',
    );
    expect(correoOpcional('  ', 'El correo', error)).toBeNull();
    expect(() => correoOpcional('sin-arroba', 'El correo', error)).toThrow();
  });

  it('enteroOpcional e idOpcional dejan pasar null', () => {
    expect(enteroOpcional(null, 'Dato', 0, 5, error)).toBeNull();
    expect(enteroOpcional(2, 'Dato', 0, 5, error)).toBe(2);
    expect(idOpcional(undefined, 'Dato', error)).toBeNull();
    expect(() => idOpcional(0, 'Dato', error)).toThrow();
  });

  it('enumValido rechaza valores ajenos', () => {
    const E = { A: 'A', B: 'B' } as const;
    expect(enumValido('A', E, 'Tipo', error)).toBe('A');
    expect(() => enumValido('C' as 'A', E, 'Tipo', error)).toThrow();
  });

  it('slugificar quita tildes y símbolos', () => {
    expect(slugificar('  Ferretería & Pinturas! ')).toBe('ferreteria-pinturas');
  });

  it('slugValido y slugOpcional', () => {
    expect(slugValido('mi-slug-2', 'El slug', error)).toBe('mi-slug-2');
    expect(() => slugValido('Mi Slug', 'El slug', error)).toThrow();
    expect(slugOpcional('  ', 'El slug', error)).toBeNull();
    expect(slugOpcional(null, 'El slug', error)).toBeNull();
  });

  it('nitOpcional quita guiones y valida el verificador', () => {
    expect(nitOpcional(' 1234567-k ', 'El NIT', error)).toBe('1234567K');
    expect(nitOpcional('', 'El NIT', error)).toBeNull();
    expect(() => nitOpcional('12-AB', 'El NIT', error)).toThrow();
  });

  it('idRequerido exige un entero positivo', () => {
    expect(idRequerido(3, 'La categoría', error)).toBe(3);
    expect(() => idRequerido(0, 'La categoría', error)).toThrow();
  });

  it('decimalOpcional valida el rango', () => {
    expect(decimalOpcional(null, 'La latitud', -90, 90, error)).toBeNull();
    expect(decimalOpcional(14.6, 'La latitud', -90, 90, error)).toBe(14.6);
    expect(() => decimalOpcional(95, 'La latitud', -90, 90, error)).toThrow();
    expect(() => decimalOpcional(NaN, 'La latitud', -90, 90, error)).toThrow();
  });

  it('colorOpcional exige #RRGGBB', () => {
    expect(colorOpcional(' #1a1a1a ', 'El color', error)).toBe('#1a1a1a');
    expect(colorOpcional('', 'El color', error)).toBeNull();
    expect(() => colorOpcional('rojo', 'El color', error)).toThrow();
  });
});
