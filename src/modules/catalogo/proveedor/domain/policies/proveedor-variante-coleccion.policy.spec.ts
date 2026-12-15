import { ProveedorVarianteInvalidaError } from '../errors/proveedor.errors';
import { normalizarVariantesDelProveedor } from './proveedor-variante-coleccion.policy';

describe('normalizarVariantesDelProveedor', () => {
  it('limpia el código y marca principal solo si se pide', () => {
    expect(
      normalizarVariantesDelProveedor([
        { varianteId: 3, codigoProveedor: '  AB-1 ' },
        { varianteId: 4, esPrincipal: true },
      ]),
    ).toEqual([
      { varianteId: 3, codigoProveedor: 'AB-1', esPrincipal: false },
      { varianteId: 4, codigoProveedor: null, esPrincipal: true },
    ]);
  });

  it('rechaza ids inválidos y repetidos', () => {
    expect(() => normalizarVariantesDelProveedor([{ varianteId: 0 }])).toThrow(
      ProveedorVarianteInvalidaError,
    );
    expect(() =>
      normalizarVariantesDelProveedor([{ varianteId: 1 }, { varianteId: 1 }]),
    ).toThrow(ProveedorVarianteInvalidaError);
  });
});
