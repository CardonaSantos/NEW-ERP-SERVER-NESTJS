import { ArchivoInvalidoError } from '../errors/archivo.errors';
import { ContextoArchivo } from '../enums/contexto-archivo.enum';
import {
  claveDeVariante,
  construirClave,
  esClavePublica,
  reglaDeContexto,
} from './contexto-archivo.policy';
import {
  detectarTipoArchivo,
  MAX_BYTES_ARCHIVO,
  validarTamano,
} from './tipo-archivo.policy';

describe('políticas de archivo', () => {
  it('detecta el tipo por la firma, no por el nombre', () => {
    expect(
      detectarTipoArchivo(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])).mime,
    ).toBe('image/jpeg');
    expect(
      detectarTipoArchivo(Uint8Array.from([0x25, 0x50, 0x44, 0x46, 0x2d]))
        .esImagen,
    ).toBe(false);
    expect(() =>
      detectarTipoArchivo(Uint8Array.from([0x4d, 0x5a, 0x90, 0x00])),
    ).toThrow(ArchivoInvalidoError);
  });

  it('valida el tamaño', () => {
    expect(() => validarTamano(0)).toThrow(ArchivoInvalidoError);
    expect(() => validarTamano(MAX_BYTES_ARCHIVO + 1)).toThrow(
      ArchivoInvalidoError,
    );
    expect(() => validarTamano(1000)).not.toThrow();
  });

  it('las fotos van a lo público y los adjuntos a lo privado', () => {
    const fecha = new Date('2026-12-05T10:00:00Z');
    const foto = construirClave({
      contexto: ContextoArchivo.PRODUCTO_IMAGEN,
      fecha,
      id: 'u1',
      extension: 'jpg',
    });
    const dpi = construirClave({
      contexto: ContextoArchivo.CLIENTE_ADJUNTO,
      fecha,
      id: 'u2',
      extension: 'pdf',
    });

    expect(foto).toBe('publico/productos/2026/12/05/u1.jpg');
    expect(esClavePublica(foto)).toBe(true);
    expect(dpi).toBe('privado/clientes/2026/12/05/u2.pdf');
    expect(esClavePublica(dpi)).toBe(false);
    expect(reglaDeContexto(ContextoArchivo.PRODUCTO_IMAGEN).soloImagen).toBe(
      true,
    );
  });

  it('la clave de una versión reducida deriva de la original', () => {
    expect(
      claveDeVariante('publico/productos/2026/12/05/u1.jpg', 320, 'webp'),
    ).toBe('publico/productos/2026/12/05/u1-w320.webp');
  });
});
