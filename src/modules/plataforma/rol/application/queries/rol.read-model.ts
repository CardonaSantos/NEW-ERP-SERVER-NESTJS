export type RolListadoItem = {
  id: number;
  nombre: string;
  descripcion: string | null;
  esSistema: boolean;
  permisos: number;
  usuarios: number;
};

export type RolDetalle = {
  id: number;
  nombre: string;
  descripcion: string | null;
  plantillaClave: string | null;
  esSistema: boolean;
  permisos: string[];
  usuarios: number;
  creadoEn: Date;
  actualizadoEn: Date;
};

/** Catálogo para la matriz de permisos, agrupado por módulo. */
export type ModuloConPermisos = {
  clave: string;
  nombre: string;
  permisos: {
    clave: string;
    recurso: string;
    accion: string;
    descripcion: string;
    porSucursal: boolean;
    requiereAutorizacion: boolean;
  }[];
};
