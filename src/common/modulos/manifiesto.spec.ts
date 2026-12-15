import { partirClavePermiso } from './manifiesto';

describe('partirClavePermiso', () => {
  it('separa módulo, recurso y acción', () => {
    expect(partirClavePermiso('caja.sesion.cerrar')).toEqual({
      modulo: 'caja',
      recurso: 'caja.sesion',
      accion: 'cerrar',
    });
  });

  it('rechaza claves sin recurso', () => {
    expect(() => partirClavePermiso('caja.cerrar')).toThrow();
    expect(() => partirClavePermiso('caja')).toThrow();
  });
});
