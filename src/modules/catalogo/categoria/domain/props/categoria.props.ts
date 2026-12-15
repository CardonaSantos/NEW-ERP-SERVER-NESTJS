export type CategoriaProps = {
  id: number | null;
  padreId: number | null;
  nombre: string;
  slug: string;
  descripcion: string | null;
  orden: number;
  activa: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearCategoriaProps = {
  padreId?: number | null;
  nombre: string;
  slug?: string;
  descripcion?: string | null;
  orden?: number;
};

export type ActualizarCategoriaProps = Partial<CrearCategoriaProps>;
