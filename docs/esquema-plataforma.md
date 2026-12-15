# Esquema de Plataforma (auth, perfil y archivos)

Diseño aprobado por el dueño el 12-dic-2026. Fuente: `prisma/schema.prisma`,
migraciones `20261212000000_plataforma_inicial` y `20261215000000_plataforma_cuentas_outbox`.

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
| Cuentas | TokenCuenta (invitación, restablecer contraseña, cambiar correo) |
| Outbox | EventoOutbox (correos y avisos con reintentos, en la misma transacción) |

## Restricciones en la BD (sin lógica de negocio)

- `Empresa.id = 1`: una sola empresa por base de datos.
- `Permiso.clave = recurso.accion` y `recurso` empieza con el módulo.
- `Autorizacion`: el solicitante no puede ser el autorizador.
- `ModuloActivo`: `activoHasta > activoDesde`.
- `SesionUsuario`: una sesión POS exige `dispositivoPosId`.
- `CodigoRecuperacion`: pertenece a un usuario o a un operador, nunca a ambos.
- `TokenCuenta`: solo CAMBIAR_CORREO lleva `correoDestino`; un token no está usado y revocado a la vez.
- `AuditoriaSeguridad`: un trigger rechaza UPDATE y DELETE. Solo deja pasar el
  `SET NULL` de las llaves foráneas cuando se borra un actor.

## Flujos de cuenta

- **Invitación**: el admin crea el usuario sin contraseña (`contrasenaHash` null) con sus
  sucursales y roles, y encola `plataforma.usuario.invitado` en el outbox. El proceso de fondo
  genera el token, guarda su hash en `TokenCuenta` (72 h) y envía el correo. Al aceptar, el usuario
  fija su contraseña y se marca `correoVerificadoEn`.
- **Restablecer contraseña**: token de 30 min. Al usarlo se revocan todas las sesiones.
  La respuesta del endpoint es la misma exista o no el correo.
- **Cambiar correo**: token de 24 h enviado al correo nuevo; el cambio se aplica al confirmarlo.

## Semilla (`npx prisma db seed`)

Idempotente. Crea los catálogos fiscales, los 22 departamentos (código INE) con sus 340
municipios, el módulo base `plataforma` activo, sus 9 permisos y el rol de sistema
Administrador con todos ellos. No crea la empresa ni usuarios: eso lo hace la consola.

## Pendiente por confirmar

- Códigos FEL de afiliación IVA (`GEN`, `PEQ`, `EXE`) y la lista de certificadores con su NIT,
  contra el esquema XML vigente de la SAT y el certificador elegido.
- Códigos INE de los municipios (la columna existe y es opcional).
- Credenciales del certificador FEL: se diseñan con el módulo FEL.
