# Esquema de Plataforma (auth, perfil y archivos)

Diseño aprobado por el dueño el 12-dic-2026. Fuente: `prisma/schema/plataforma.prisma`,
migración única `20261215000000_plataforma_inicial`.

| Sección | Tablas |
|---|---|
| Empresa y sucursales | Empresa (una fila), Sucursal, Departamento, Municipio |
| Catálogos fiscales | AfiliacionIva, RegimenIsr, CertificadorFel (editables, código = valor FEL) |
| Usuarios y permisos | Usuario, PerfilUsuario, Rol, Permiso, RolPermiso, UsuarioSucursal, LimiteRol |
| Módulos | Modulo, Plan, PlanModulo, ModuloActivo |
| Sesiones | SesionUsuario, RefreshToken, DispositivoPos |
| PIN de supervisor | Autorizacion |
| Bitácora | IntentoAutenticacion, AuditoriaSeguridad, AuditoriaCambio |
| Consola | OperadorPlataforma, SesionOperador, CodigoRecuperacion |
| Archivos | Archivo (metadatos; el binario vive en el bucket), ArchivoVariante (miniaturas) |
| Cuentas | TokenCuenta (invitación, restablecer contraseña, cambiar correo) |
| Outbox | EventoOutbox (correos y avisos con reintentos, en la misma transacción; tipo enum y columnas tipadas) |

## Sin columnas JSON

Todo dato es una columna tipada o una tabla hija, para que la BD lo controle:

| En vez de JSON | Se usa |
|---|---|
| Antes y después en la auditoría | `AuditoriaCambio`: una fila por campo con valor anterior y nuevo como texto |
| Miniaturas de una imagen | `ArchivoVariante`: una fila por tamaño |
| Datos de un evento del outbox | `TipoEventoOutbox` (enum) y columnas `usuarioId`, `actorUsuarioId`, `correoDestino`, `sesionId`, `sucursalId`, con un `CHECK` por tipo |
| Métodos de autenticación de la sesión | Arreglo del enum `MetodoAutenticacion` |

Un módulo de negocio que agregue eventos al outbox suma valores al enum y las columnas
tipadas que necesite (migración aditiva).

## Restricciones en la BD (sin lógica de negocio)

- `Empresa.id = 1`: una sola empresa por base de datos.
- `Permiso.clave = recurso.accion` y `recurso` empieza con el módulo.
- `Autorizacion`: el solicitante no puede ser el autorizador.
- `ModuloActivo`: `activoHasta > activoDesde`.
- `SesionUsuario`: una sesión POS exige `dispositivoPosId`.
- `CodigoRecuperacion`: pertenece a un usuario o a un operador, nunca a ambos.
- `TokenCuenta`: solo CAMBIAR_CORREO lleva `correoDestino`; un token no está usado y revocado a la vez.
- `EventoOutbox`: cada tipo lleva sus datos (`correoDestino` solo en cambio de correo, `sesionId` solo en sesión revocada, `usuarioId` en los de usuario).
- `ArchivoVariante`: medidas positivas.
- `AuditoriaSeguridad` y `AuditoriaCambio`: un trigger rechaza UPDATE y DELETE. Solo deja pasar el
  `SET NULL` de las llaves foráneas cuando se borra un actor.

## Flujos de cuenta

- **Alta de usuarios** (decisión del dueño, 15-dic-2026): el admin crea el usuario con sus
  sucursales y roles y una contraseña temporal, con `debeCambiarContrasena = true`. En su primer
  login el usuario solo puede cambiar la contraseña; al hacerlo se apaga la marca.
- **Invitación por correo**: queda en el esquema (`TokenCuenta` tipo invitación, evento
  `USUARIO_INVITADO`) pero no se usa por ahora. Si se activa, el admin crea el usuario sin
  contraseña (`contrasenaHash` null), el proceso de fondo envía el enlace (72 h) y al aceptarlo el
  usuario fija su contraseña y se marca `correoVerificadoEn`.
- **Restablecer contraseña**: token de 30 min. Al usarlo se revocan todas las sesiones.
  La respuesta del endpoint es la misma exista o no el correo.
- **Cambiar correo**: token de 24 h enviado al correo nuevo; el cambio se aplica al confirmarlo.

## Semilla (`npx prisma db seed`)

Idempotente. Crea los catálogos fiscales, los 22 departamentos (código INE) con sus 340
municipios, el módulo base `plataforma` activo y sus 9 permisos (sincronizados desde
`src/modules/plataforma/plataforma.manifest.ts`), y el rol de sistema Administrador con todos ellos.

Super admin inicial (decisión del dueño, 15-dic-2026): si el `.env` trae `SEMILLA_EMPRESA_NIT`,
`SEMILLA_EMPRESA_RAZON_SOCIAL`, `SEMILLA_ADMIN_CORREO` y `SEMILLA_ADMIN_CONTRASENA`, la semilla crea
la Empresa, la sucursal `CENTRAL` (establecimiento SAT 1, Guatemala/Guatemala) y el usuario con rol
Administrador en ella, con `debeCambiarContrasena = true`. Nada de eso vive en el código. Si el
correo ya existe no lo toca (tampoco su contraseña). Después de sembrar se borra
`SEMILLA_ADMIN_CONTRASENA` del `.env`.

## Pendiente por confirmar

- Códigos FEL de afiliación IVA (`GEN`, `PEQ`, `EXE`) y la lista de certificadores con su NIT,
  contra el esquema XML vigente de la SAT y el certificador elegido.
- Códigos INE de los municipios (la columna existe y es opcional).
- Credenciales del certificador FEL: se diseñan con el módulo FEL.
