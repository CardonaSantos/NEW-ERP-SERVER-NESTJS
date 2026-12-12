# Esquema de Plataforma (auth, perfil y archivos)

Diseño aprobado por el dueño el 12-dic-2026. Fuente: `prisma/schema.prisma`,
migración `20261212000000_plataforma_inicial`.

| Sección | Tablas |
|---|---|
| Empresa y sucursales | Empresa (una fila), Sucursal, Departamento, Municipio |
| Catálogos fiscales | AfiliacionIva, RegimenIsr, CertificadorFel (editables, código = valor FEL) |
| Usuarios y permisos | Usuario, PerfilUsuario, Rol, Permiso, RolPermiso, UsuarioSucursal, LimiteRol |
| Módulos | Modulo, Plan, PlanModulo, ModuloActivo |
| Sesiones | SesionUsuario, RefreshToken, DispositivoPos |
| PIN de supervisor | Autorizacion |
| Bitácora | IntentoAutenticacion, AuditoriaSeguridad |
| Consola | OperadorPlataforma, SesionOperador, CodigoRecuperacion |
| Archivos | Archivo (metadatos; el binario vive en el bucket) |

## Restricciones en la BD (sin lógica de negocio)

- `Empresa.id = 1`: una sola empresa por base de datos.
- `Permiso.clave = recurso.accion` y `recurso` empieza con el módulo.
- `Autorizacion`: el solicitante no puede ser el autorizador.
- `ModuloActivo`: `activoHasta > activoDesde`.
- `SesionUsuario`: una sesión POS exige `dispositivoPosId`.
- `CodigoRecuperacion`: pertenece a un usuario o a un operador, nunca a ambos.
- `AuditoriaSeguridad`: un trigger rechaza UPDATE y DELETE. Solo deja pasar el
  `SET NULL` de las llaves foráneas cuando se borra un actor.

## Pendiente para etapas siguientes

- Semilla de los catálogos (afiliación IVA, régimen ISR, certificadores, 22
  departamentos y 340 municipios). Hay que confirmar los códigos FEL contra la documentación de la SAT.
- Credenciales del certificador FEL: se diseñan con el módulo FEL.
