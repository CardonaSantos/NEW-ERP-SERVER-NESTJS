export class RolListadoResponseDto {
  id!: number;
  nombre!: string;
  descripcion!: string | null;
  esSistema!: boolean;
  permisos!: number;
  usuarios!: number;
}

export class RolResponseDto {
  id!: number;
  nombre!: string;
  descripcion!: string | null;
  plantillaClave!: string | null;
  esSistema!: boolean;
  permisos!: string[];
  usuarios!: number;
  creadoEn!: string;
  actualizadoEn!: string;
}

export class PermisoCatalogoResponseDto {
  clave!: string;
  recurso!: string;
  accion!: string;
  descripcion!: string;
  porSucursal!: boolean;
  requiereAutorizacion!: boolean;
}

export class ModuloPermisosResponseDto {
  clave!: string;
  nombre!: string;
  permisos!: PermisoCatalogoResponseDto[];
}
