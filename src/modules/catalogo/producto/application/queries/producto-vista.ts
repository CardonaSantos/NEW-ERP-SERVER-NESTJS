import { ArchivoVista } from '../../../archivo-vista';
import {
  ImagenLectura,
  ProductoDetalle,
  ProductoResumen,
} from './producto.read-model';

/** Fila de tabla o tarjeta: con la imagen principal ya resuelta. */
export type ProductoResumenVista = ProductoResumen & {
  imagenPrincipal: ArchivoVista | null;
};

export type ImagenVista = ImagenLectura & { archivo: ArchivoVista | null };

export type ProductoDetalleVista = Omit<ProductoDetalle, 'imagenes'> & {
  imagenPrincipal: ArchivoVista | null;
  imagenes: ImagenVista[];
};
