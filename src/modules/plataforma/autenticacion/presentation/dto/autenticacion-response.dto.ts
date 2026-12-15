export class AccesoResponseDto {
  accessToken!: string;
  tokenType!: 'Bearer';
  expiraEnSegundos!: number;
}

export class SesionEmitidaResponseDto extends AccesoResponseDto {
  sesionId!: string;
  sucursalActivaId!: number | null;
  debeCambiarContrasena!: boolean;
  /** Solo Android. En web viaja en la cookie HttpOnly. */
  refreshToken?: string;
  refreshExpiraEn?: string;
}

export class SucursalAsignadaResponseDto {
  id!: number;
  codigo!: string;
  nombre!: string;
  rol!: { id: number; nombre: string };
}

export class MiContextoResponseDto {
  usuario!: {
    id: number;
    correo: string;
    nombre: string;
    nombres: string;
    apellidos: string | null;
    puesto: string | null;
    debeCambiarContrasena: boolean;
  };
  empresa!: {
    nombreComercial: string;
    razonSocial: string;
    nit: string;
  } | null;
  sesionId!: string;
  sucursalActivaId!: number | null;
  sucursales!: SucursalAsignadaResponseDto[];
  modulos!: { clave: string; nombre: string }[];
  versionPermisos!: number;
  /** Reglas CASL empaquetadas (`packRules`) para la UI. */
  reglas!: unknown[];
}

export class MiSesionResponseDto {
  id!: string;
  plataforma!: string;
  ip!: string | null;
  userAgent!: string | null;
  sucursalActiva!: { id: number; nombre: string } | null;
  creadaEn!: string;
  ultimaActividadEn!: string;
  expiraAbsolutaEn!: string;
  actual!: boolean;
}
