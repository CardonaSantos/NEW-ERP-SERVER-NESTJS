/** Rol del usuario en una sucursal (hija del agregado Usuario). */
export type AsignacionSucursalProps = {
  sucursalId: number;
  rolId: number;
  asignadoPorId: number | null;
  asignadoEn: Date;
};

export type PerfilProps = {
  nombres: string;
  apellidos: string | null;
  telefono: string | null;
  /** Cargo visible (Cajero, Encargado de bodega…). */
  puesto: string | null;
};

export type UsuarioProps = {
  id: number | null;
  /** En minúsculas y sin espacios. */
  correo: string;
  /** Nombre para mostrar (menú, bitácora). */
  nombre: string;
  contrasenaHash: string | null;
  contrasenaActualizadaEn: Date | null;
  debeCambiarContrasena: boolean;
  activo: boolean;
  desactivadoEn: Date | null;
  ultimoLoginEn: Date | null;
  eliminadoEn: Date | null;
  perfil: PerfilProps;
  asignaciones: AsignacionSucursalProps[];
  creadoEn: Date;
  actualizadoEn: Date;
};

export type AsignacionPedida = { sucursalId: number; rolId: number };

export type CrearUsuarioProps = {
  correo: string;
  nombre: string;
  nombres: string;
  apellidos?: string | null;
  telefono?: string | null;
  puesto?: string | null;
  /** Hash de la contraseña temporal que fijó el admin. */
  contrasenaTemporalHash: string;
  asignaciones: AsignacionPedida[];
  creadoPorId: number | null;
};

export type ActualizarUsuarioProps = {
  correo?: string;
  nombre?: string;
  nombres?: string;
  apellidos?: string | null;
  telefono?: string | null;
  puesto?: string | null;
};
