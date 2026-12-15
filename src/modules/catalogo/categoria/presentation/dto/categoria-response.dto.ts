import { ArchivoVista } from '../../../archivo-vista';

export class CategoriaResponseDto {
  /** Imagen de la categoría; null si no tiene. */
  imagen!: ArchivoVista | null;
  id!: number;
  padreId!: number | null;
  padre!: { id: number; nombre: string } | null;
  totalHijas!: number;
  totalProductos!: number;
  nombre!: string;
  slug!: string;
  descripcion!: string | null;
  orden!: number;
  activa!: boolean;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class CategoriaNodoResponseDto {
  id!: number;
  nombre!: string;
  slug!: string;
  orden!: number;
  activa!: boolean;
  hijas!: CategoriaNodoResponseDto[];
}

export class CategoriaOpcionResponseDto {
  id!: number;
  nombre!: string;
  ruta!: string;
  padreId!: number | null;
}
