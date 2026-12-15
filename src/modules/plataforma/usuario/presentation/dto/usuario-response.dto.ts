export class AsignacionResponseDto {
  sucursal!: { id: number; codigo: string; nombre: string; activa: boolean };
  rol!: { id: number; nombre: string };
}

export class UsuarioListadoResponseDto {
  id!: number;
  correo!: string;
  nombre!: string;
  puesto!: string | null;
  activo!: boolean;
  debeCambiarContrasena!: boolean;
  ultimoLoginEn!: string | null;
  asignaciones!: AsignacionResponseDto[];
}

export class UsuarioResponseDto extends UsuarioListadoResponseDto {
  nombres!: string;
  apellidos!: string | null;
  telefono!: string | null;
  desactivadoEn!: string | null;
  creadoEn!: string;
  actualizadoEn!: string;
}
