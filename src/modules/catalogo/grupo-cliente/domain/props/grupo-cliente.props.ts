export type GrupoClienteProps = {
  id: number | null;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearGrupoClienteProps = {
  nombre: string;
  descripcion?: string | null;
};

export type ActualizarGrupoClienteProps = Partial<CrearGrupoClienteProps>;
