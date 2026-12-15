import { ArchivoVista } from '../../../archivo-vista';
import { CategoriaDetalle } from './categoria.read-model';

/** Categoría con su imagen ya resuelta, para tablas y detalle. */
export type CategoriaVista = CategoriaDetalle & { imagen: ArchivoVista | null };
