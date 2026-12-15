/**
 * Manifest del módulo base `plataforma`: el módulo, sus permisos y el rol
 * de sistema Administrador. Cuando exista el sincronizador de manifest en
 * el arranque, este archivo se mueve a src/modules/plataforma y la semilla
 * lo importa de allí.
 */
export const MODULO_PLATAFORMA = {
  clave: 'plataforma',
  nombre: 'Plataforma',
  descripcion: 'Empresa, sucursales, usuarios, roles, permisos y auditoría.',
  esBase: true,
  orden: 0,
};

export interface PermisoSemilla {
  recurso: string;
  accion: string;
  descripcion: string;
  porSucursal: boolean;
  requiereAutorizacion?: boolean;
}

export const PERMISOS_PLATAFORMA: PermisoSemilla[] = [
  {
    recurso: 'plataforma.empresa',
    accion: 'ver',
    descripcion: 'Ver los datos de la empresa',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.empresa',
    accion: 'editar',
    descripcion: 'Editar los datos fiscales y el logo (no la licencia)',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.sucursal',
    accion: 'ver',
    descripcion: 'Ver las sucursales',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.sucursal',
    accion: 'gestionar',
    descripcion: 'Crear, editar, activar y desactivar sucursales',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.usuario',
    accion: 'ver',
    descripcion: 'Ver usuarios y sus sucursales',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.usuario',
    accion: 'gestionar',
    descripcion:
      'Invitar, editar, activar y desactivar usuarios, asignar roles, restablecer contraseña y PIN, cerrar sesiones',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.rol',
    accion: 'gestionar',
    descripcion: 'Crear y editar roles, sus permisos y sus límites',
    porSucursal: false,
  },
  {
    recurso: 'plataforma.dispositivo',
    accion: 'gestionar',
    descripcion: 'Registrar y revocar equipos POS de la sucursal',
    porSucursal: true,
  },
  {
    recurso: 'plataforma.auditoria',
    accion: 'ver',
    descripcion: 'Ver la bitácora de seguridad',
    porSucursal: false,
  },
];

export const ROL_ADMINISTRADOR = {
  nombre: 'Administrador',
  descripcion:
    'Administra la empresa: usuarios, roles, sucursales y auditoría.',
  plantillaClave: 'administrador',
  esSistema: true,
};
