export type RolProps = {
  id: number | null;
  nombre: string;
  descripcion: string | null;
  /** Plantilla de la que salió; solo informativo. */
  plantillaClave: string | null;
  /** Administrador: no se borra, no se renombra ni pierde permisos base. */
  esSistema: boolean;
  activo: boolean;
  /** Claves de permiso (`plataforma.usuario.ver`), sin repetir y ordenadas. */
  permisos: string[];
  creadoEn: Date;
  actualizadoEn: Date;
};

export type CrearRolProps = {
  nombre: string;
  descripcion?: string | null;
  permisos: string[];
};
