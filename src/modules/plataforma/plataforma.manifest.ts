import type { ManifiestoModulo } from '../../common/modulos/manifiesto';

/** Claves de permiso del contexto `plataforma` para `@Requiere`. */
export const PERMISOS_PLATAFORMA = {
  EMPRESA_VER: 'plataforma.empresa.ver',
  EMPRESA_EDITAR: 'plataforma.empresa.editar',
  SUCURSAL_VER: 'plataforma.sucursal.ver',
  SUCURSAL_GESTIONAR: 'plataforma.sucursal.gestionar',
  USUARIO_VER: 'plataforma.usuario.ver',
  USUARIO_GESTIONAR: 'plataforma.usuario.gestionar',
  ROL_GESTIONAR: 'plataforma.rol.gestionar',
  DISPOSITIVO_GESTIONAR: 'plataforma.dispositivo.gestionar',
  AUDITORIA_VER: 'plataforma.auditoria.ver',
} as const;

/** Fuente de verdad de lo que `plataforma` aporta a `Modulo` y `Permiso`. */
export const PLATAFORMA_MANIFEST: ManifiestoModulo = {
  clave: 'plataforma',
  nombre: 'Plataforma',
  descripcion: 'Empresa, sucursales, usuarios, roles, permisos y auditoría.',
  esBase: true,
  orden: 0,
  dependeDe: [],
  permisos: [
    {
      clave: PERMISOS_PLATAFORMA.EMPRESA_VER,
      descripcion: 'Ver los datos de la empresa',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.EMPRESA_EDITAR,
      descripcion: 'Editar los datos fiscales y el logo (no la licencia)',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.SUCURSAL_VER,
      descripcion: 'Ver las sucursales',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.SUCURSAL_GESTIONAR,
      descripcion: 'Crear, editar, activar y desactivar sucursales',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.USUARIO_VER,
      descripcion: 'Ver usuarios y sus sucursales',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.USUARIO_GESTIONAR,
      descripcion:
        'Invitar, editar, activar y desactivar usuarios, asignar roles, restablecer contraseña y PIN, cerrar sesiones',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.ROL_GESTIONAR,
      descripcion: 'Crear y editar roles, sus permisos y sus límites',
      porSucursal: false,
    },
    {
      clave: PERMISOS_PLATAFORMA.DISPOSITIVO_GESTIONAR,
      descripcion: 'Registrar y revocar equipos POS de la sucursal',
      porSucursal: true,
    },
    {
      clave: PERMISOS_PLATAFORMA.AUDITORIA_VER,
      descripcion: 'Ver la bitácora de seguridad',
      porSucursal: false,
    },
  ],
};
