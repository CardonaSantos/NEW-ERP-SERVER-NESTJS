export type CuentaSesion = {
  activo: boolean;
  eliminado: boolean;
  contrasenaActualizadaEn: Date | null;
  debeCambiarContrasena: boolean;
  sucursalPredeterminadaId: number | null;
};

export type SucursalAsignada = {
  id: number;
  codigo: string;
  nombre: string;
  rol: { id: number; nombre: string };
};

export type MiContexto = {
  usuario: {
    id: number;
    correo: string;
    nombre: string;
    nombres: string;
    apellidos: string | null;
    puesto: string | null;
    debeCambiarContrasena: boolean;
  };
  empresa: { nombreComercial: string; razonSocial: string; nit: string } | null;
  sucursales: SucursalAsignada[];
  modulos: { clave: string; nombre: string }[];
  versionPermisos: number;
};

export type SesionListadoItem = {
  id: string;
  plataforma: string;
  ip: string | null;
  userAgent: string | null;
  sucursalActiva: { id: number; nombre: string } | null;
  creadaEn: Date;
  ultimaActividadEn: Date;
  expiraAbsolutaEn: Date;
};
