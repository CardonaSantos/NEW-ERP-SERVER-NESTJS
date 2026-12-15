# NOVA ERP (servidor) — Estándar hexagonal

> **Obligatorio.** Todo módulo se escribe así. Una carpeta, archivo o patrón que no esté aquí
> **no se usa**; si hace falta uno nuevo, se propone al dueño y se agrega a este documento.
>
> | Dato | Valor |
> |---|---|
> | Versión | 2.0 · 15-dic-2026 |
> | De dónde sale | Estándar 1.1 del CRM NOVA (probado en producción), adaptado al ERP: módulos en dos niveles (§2), autorización centralizada (§6), licencias y manifiesto (§7), lecturas en `application/queries` (§5.2), eventos (§11), reglas de capa en ESLint (§14) |
> | Criterio | Ante la duda se usa la convención conocida de NestJS, Prisma o CASL, no una pieza propia |
> | Cambios | Cambiar una regla = editar este archivo en un commit propio, con autorización del dueño |

---

## 1. La regla de oro

```
           dispara                       llama (a través de puertos)
 presentation ───────▶  application  ─────────────────────────────▶  infra
 (HTTP, WS, cron,       (casos de uso,                               (Prisma, almacenamiento,
  eventos)               consultas)                                   correo, cifrado, reloj)
                             │                                            │
                             ▼                                            │
                          domain  ◀──────────── implementa los puertos ──┘
```

- **presentation** = lo que **dispara** un caso de uso: controladores, gateways WS, crons,
  listeners de eventos.
- **infra** = lo que el caso de uso **llama**: base de datos, almacenamiento, correo, cifrado.
- Las dependencias apuntan **hacia adentro**. El dominio no sabe que existen Nest, Prisma,
  Express ni HTTP.
- **Seguridad fuera de las capas.** Token, sesión, licencia, permiso y sucursal los resuelve
  **una sola vez** la cadena global de guards (§6). Ninguna capa los vuelve a revisar.

### 1.1 Qué puede importar cada capa

| Capa | Puede importar | Prohibido |
|---|---|---|
| `domain/` | Su propio `domain/`; `src/common/hexagonal/`; `public/` de otro submódulo (solo tipos y enums) | `@nestjs/*`, `@prisma/client`, `@casl/*`, `express`, `dayjs`, `application/`, `infra/`, `presentation/` |
| `application/` | Su `domain/` y `application/`; `public/` de otros submódulos; `src/common/` (puertos y tipos); de `@nestjs/common` **solo** `Injectable`, `Inject`, `Logger` | `@prisma/client`, `PrismaService`, `express`, excepciones HTTP de Nest, `infra/`, `presentation/` |
| `infra/` | Todo lo anterior + Prisma, `@casl/prisma`, librerías técnicas | `presentation/`; carpetas internas de otros submódulos |
| `presentation/` | `application/` (casos de uso, consultas y sus tipos), sus `domain/enums` (para `@IsEnum`), decoradores de `src/common/autorizacion`, DTOs, presenters | `infra/`, `PrismaService`, entidades, `domain/` fuera de `enums/` |
| Otro submódulo | **Solo** `src/modules/<contexto>/<submodulo>/public/` | Cualquier otra carpeta del submódulo |

ESLint vigila esta tabla (§14): un import prohibido falla en el editor y en `npm run lint:check`.
Dentro del propio submódulo se importa con rutas relativas (`../../domain/…`); `src/…` se usa para
`src/common` y para el `public/` de otro submódulo.

---

## 2. Dónde viven los módulos: contexto y submódulo

```
src/modules/
├── plataforma/                    contexto = unidad de licencia = Modulo.clave
│   ├── plataforma.module.ts       importa sus submódulos; nada más
│   ├── plataforma.manifest.ts     clave, dependencias y permisos (§7)
│   ├── usuario/                   submódulo = un agregado o proceso, árbol de §2.1
│   ├── rol/
│   ├── autenticacion/
│   └── sucursal/
└── inventario/
    ├── inventario.module.ts
    ├── inventario.manifest.ts
    ├── producto/
    └── existencia/
```

1. **Contexto**: carpeta de primer nivel, en español, singular y kebab-case. Su nombre es la
   `clave` del manifiesto y de la tabla `Modulo` (`plataforma`, `inventario`, `ventas`). La
   licencia se contrata por contexto.
2. **Submódulo**: carpeta de segundo nivel con el árbol de §2.1. Es un módulo Nest propio
   (`UsuarioModule`). Nombre en singular (`usuario`, `existencia`).
3. En la raíz del contexto solo existen `<contexto>.module.ts` y `<contexto>.manifest.ts`.
4. Entre submódulos, **incluso del mismo contexto**, solo se importa `public/` (§10).
5. Lo transversal sin dueño de negocio vive en `src/common/` (reloj, errores base,
   transacción, autorización, paginación).
6. Estado final de `src/`: `main.ts`, `app.module.ts`, `common/`, `prisma/`, `modules/`.

### 2.1 Árbol canónico del submódulo

Estas son **todas** las carpetas permitidas. Solo se crean las que se usan.

```
src/modules/<contexto>/<submodulo>/
├── <submodulo>.module.ts
├── public/                                  API para otros submódulos (§10)
│   ├── <submodulo>.facade.port.ts           interfaz + Symbol + Input/Result de la fachada
│   └── <submodulo>.types.ts                 enums y tipos que otros necesitan (re-export)
├── domain/
│   ├── entities/        <nombre>.entity.ts
│   ├── props/           <nombre>.props.ts
│   ├── value-objects/   <nombre>.vo.ts
│   ├── enums/           <nombre>.enum.ts
│   ├── errors/          <submodulo>.errors.ts
│   ├── policies/        <nombre>.policy.ts           reglas puras que no caben en una entidad
│   └── ports/           <recurso>-repository.port.ts
├── application/
│   ├── use-cases/       <verbo>-<sustantivo>.use-case.ts
│   ├── queries/         <recurso>-query.port.ts · <recurso>-<vista>.read-model.ts
│   ├── services/        <nombre>.service.ts          orquestación compartida por ≥ 2 casos de uso
│   ├── ports/           <capacidad>.port.ts          puertos técnicos (cifrado, correo, otro submódulo…)
│   └── facade/          <submodulo>.facade.ts        implementa public/<submodulo>.facade.port.ts
├── infra/
│   ├── prisma/          <recurso>-prisma.repository.ts · <recurso>-prisma.query.ts
│   │                    <recurso>-prisma.mapper.ts · <recurso>-prisma.repository.int-spec.ts
│   └── <tecnologia>/    <nombre>-<tecnologia>.adapter.ts   (almacenamiento, correo, crypto, xlsx…)
├── presentation/
│   ├── http/            <recurso>.controller.ts
│   ├── dto/             <accion>-<recurso>.dto.ts · listar-<recurso>-query.dto.ts
│   │                    <recurso>-response.dto.ts
│   ├── presenters/      <recurso>.presenter.ts
│   ├── ws/              <nombre>.gateway.ts
│   ├── cron/            <nombre>.cron.ts
│   └── eventos/         <nombre>.listener.ts
└── test/
    └── fakes/           <nombre>.fake.ts             puertos falsos en memoria
```

Los `.spec.ts` van **junto al archivo que prueban**; las pruebas contra Postgres son
`.int-spec.ts` junto al adaptador (§13).

**No existen:** `tokens/`, `interfaces/`, `dto/` o `entities/` en la raíz, `application/dto/`,
`application/inputs/`, `application/results/`, `domain/read-models/`, `helpers/`, `utils/`,
`common/` dentro del módulo, `config/`, `factories/`.

---

## 3. Nombres

### 3.1 Archivos: `<nombre>.<rol>.ts`

| Rol | Clase / export | Carpeta |
|---|---|---|
| `.entity.ts` | `UsuarioEntity` | `domain/entities` |
| `.props.ts` | `UsuarioProps`, `CrearUsuarioProps` | `domain/props` |
| `.vo.ts` | `Correo` | `domain/value-objects` |
| `.enum.ts` | `EstadoUsuario` | `domain/enums` |
| `.errors.ts` | `UsuarioNoEncontradoError` | `domain/errors` |
| `.policy.ts` | funciones o clase puras | `domain/policies` |
| `.port.ts` | `UsuarioRepositoryPort` + `USUARIO_REPOSITORY` | `domain/ports`, `application/ports`, `application/queries`, `public/` |
| `.read-model.ts` | `UsuarioListadoItem`, `UsuarioFiltros` | `application/queries` |
| `.use-case.ts` | `CrearUsuarioUseCase` | `application/use-cases` |
| `.service.ts` | `ResolverPrecioService` | `application/services` |
| `.facade.ts` | `UsuarioFacade` | `application/facade` |
| `.repository.ts` · `.query.ts` · `.mapper.ts` · `.adapter.ts` | `UsuarioPrismaRepository`… | `infra/…` |
| `.controller.ts` · `.dto.ts` · `.presenter.ts` · `.gateway.ts` · `.cron.ts` · `.listener.ts` | `UsuarioController`… | `presentation/…` |
| `.fake.ts` · `.spec.ts` · `.int-spec.ts` | `UsuarioRepositoryFake` | `test/fakes`, junto al archivo |
| `.module.ts` · `.manifest.ts` | `PlataformaModule`, `PLATAFORMA_MANIFEST` | raíz del contexto o submódulo |

- Nombres de negocio en **español**; roles de archivo y carpetas de capa en **inglés**.
- Un archivo = una clase principal. Sin mayúsculas ni espacios en nombres de archivo.

### 3.2 Tokens de inyección
- `Symbol` en UPPER_SNAKE, con el mismo texto que la constante, **en el mismo `.port.ts`** que
  su interfaz. Nombre = interfaz sin `Port`: `UsuarioRepositoryPort` → `USUARIO_REPOSITORY`.
- Nunca tokens de texto (`provide: 'ALGO'`).

### 3.3 Un tipo, un nombre
Cada forma de datos existe una sola vez, en el submódulo dueño. Otro submódulo la importa de
ese `public/`; no la copia.

### 3.4 Comentarios
Se quedan el JSDoc de puertos, fachadas, casos de uso y campos de DTO (Swagger lo publica) y
los que explican un **por qué**. Se van los que repiten el código, los separadores decorativos y
el código comentado. En español, breves.

---

## 4. Dominio

### 4.1 Entidades

```ts
export class UsuarioEntity {
  private constructor(private props: UsuarioProps) {}

  /** Nace nuevo: valida y fija el estado inicial. */
  static create(input: CrearUsuarioProps, ahora: Date): UsuarioEntity { /* … */ }

  /** Reconstruye desde persistencia. Valida consistencia, no reglas de creación. */
  static hydrate(props: UsuarioProps): UsuarioEntity { /* … */ }

  /** Transición: verbo de negocio, valida el estado actual, recibe la fecha. */
  desactivar(fecha: Date): void { /* … */ }

  get id(): number | null { return this.props.id; }
  toPrimitives(): UsuarioProps { return { ...this.props }; }
}
```

1. Constructor privado; solo `create()`, `hydrate()` y constructores con nombre de negocio.
2. Sin setters: el estado cambia con verbos de negocio que validan el estado actual.
3. Las fechas entran como parámetro obligatorio. Prohibido `new Date()` en el dominio.
4. Las reglas violadas lanzan un `DomainError` del submódulo (§4.5).
5. Getters de `Date` y `toPrimitives()` devuelven copias.
6. Sin I/O. Otras entidades se referencian por id, salvo las hijas del mismo agregado
   (las asignaciones de sucursal de un usuario son parte del agregado `Usuario`).
7. Si pasa de ~600 líneas, extraer value objects o policies.

### 4.2 Props, value objects y enums
- `domain/props`: tipos planos (`UsuarioProps`, `CrearUsuarioProps`).
- Value objects para conceptos con validación propia que se repiten (correo, NIT, monto):
  inmutables, `static crear(valor)`, `equals()`.
- El dominio declara sus propios enums aunque Prisma tenga uno igual; la conversión vive solo
  en el mapper. Si otro submódulo lo necesita, se re-exporta en `public/<submodulo>.types.ts`.

### 4.3 Policies
Reglas puras que cruzan entidades o necesitan datos de lectura ("no dejar el sistema sin
administrador"). Sin I/O, sin reloj, 100 % testeables.

### 4.4 Puerto de repositorio (`domain/ports`)
Trabaja con la **entidad**: `create`, `update`, `findById` y las búsquedas que un caso de uso
necesita para **modificar**. Las lecturas para pantallas van en `application/queries` (§5.2).

```ts
export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');

export interface UsuarioRepositoryPort {
  create(entity: UsuarioEntity): Promise<UsuarioEntity>;
  /** Persiste los cambios; CONFLICTO si otra escritura lo cambió antes. */
  update(entity: UsuarioEntity): Promise<UsuarioEntity>;
  findById(id: number): Promise<UsuarioEntity | null>;
}
```
- **Una empresa por base de datos**: ningún puerto recibe `empresaId`.
- Tablas con `sucursalId`: ver §6.4.

### 4.5 Errores de dominio
Base en `src/common/hexagonal/domain-error.ts`. Todos los errores del submódulo en
`domain/errors/<submodulo>.errors.ts`:

```ts
export class UsuarioNoEncontradoError extends DomainError {
  readonly codigo = 'USUARIO_NO_ENCONTRADO';
  readonly tipo = 'NO_ENCONTRADO';
  constructor() { super('Usuario no encontrado.'); }
}
```
- `tipo` → HTTP: `INVALIDO` 400 · `NO_AUTENTICADO` 401 (solo credenciales o refresh rechazados) · `PROHIBIDO` 403 · `NO_ENCONTRADO` 404 · `CONFLICTO` 409 ·
  `EXTERNO` 502.
- `mensaje` = lo que ve el usuario: español claro, sin ids internos, SQL ni trazas.
- `codigo` estable: publicado, no se renombra (la UI decide con él).
- `throw new Error()` en `domain/` y `application/` solo para errores de programación (un
  `switch` exhaustivo). En `infra/` un `Error` técnico sale como 500 genérico.

---

## 5. Aplicación

### 5.1 Casos de uso

```ts
export type DesactivarUsuarioInput = { actorId: number; usuarioId: number };
export type DesactivarUsuarioResult = { usuarioId: number; activo: boolean };

@Injectable()
export class DesactivarUsuarioUseCase {
  constructor(
    @Inject(USUARIO_REPOSITORY) private readonly usuarios: UsuarioRepositoryPort,
    @Inject(RELOJ) private readonly reloj: RelojPort,
  ) {}

  async execute(input: DesactivarUsuarioInput): Promise<DesactivarUsuarioResult> {
    const usuario = await this.usuarios.findById(input.usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError();

    usuario.desactivar(this.reloj.ahora());
    const guardado = await this.usuarios.update(usuario);

    return { usuarioId: guardado.id!, activo: guardado.activo };
  }
}
```

1. Una clase por acción, `<Verbo><Sustantivo>UseCase`, un solo método público `execute(input)`.
2. `Input` y `Result` son tipos planos en el mismo archivo. **Siempre devuelve un `Result`
   plano, nunca la entidad**: la presentación no conoce el dominio.
3. Recibe quién actúa (`actorId`) como dato del `Input`. Nunca `req` ni un DTO.
4. Depende solo de puertos (`@Inject(TOKEN)`), nunca de un adaptador concreto ni de un caso
   de uso de otro submódulo (para eso está la fachada).
5. Lanza `DomainError`, nunca excepciones HTTP.
6. **No revisa token, sesión, rol, permiso, licencia ni sucursal**: eso ya pasó en §6. El
   `Input` no lleva rol ni lista de permisos (la habilidad opaca de §6.4 solo viaja para que
   infra filtre lecturas). Solo valida reglas que dependen de los datos
   ("solo quien abrió la caja la cierra"), con un `DomainError` de tipo `PROHIBIDO`.
7. Si pasa de ~300 líneas, extraer policies o services.

### 5.2 Consultas (`application/queries`)
Las lecturas para pantallas, listados y reportes no pasan por entidades:

- `<recurso>-query.port.ts`: puerto con `findMany(filtros)` paginado, `findDetail(id)`,
  `contarPorEstado(filtros)`.
- `<recurso>-<vista>.read-model.ts`: tipos planos de solo lectura (`UsuarioListadoItem`) y los
  filtros (`UsuarioFiltros`). Pueden traer datos de otras tablas (nombre de la sucursal, rol).
- Un caso de uso `Listar<Recurso>UseCase` llama al puerto; el adaptador vive en
  `infra/prisma/<recurso>-prisma.query.ts`.
- **Lectura sí, escritura no:** un adaptador de consulta puede leer tablas de otros submódulos;
  escribir en ellas se hace siempre por su fachada.
- Sin N+1: `select` explícito o una segunda consulta por lote (`in: ids`).

### 5.3 Services y puertos técnicos
- `application/services`: orquestación interna usada por ≥ 2 casos de uso del mismo submódulo.
  Nunca un `<Submodulo>Service` con CRUD genérico.
- `application/ports`: capacidades que no son persistencia del agregado (cifrado, correo,
  almacenamiento, otro submódulo). Interfaz + `Symbol`; la implementación en `infra/`.

### 5.4 Quién valida qué

| Qué | Dónde |
|---|---|
| Token, sesión, licencia, permiso, sucursal, PIN de supervisor | Cadena global de guards (§6), declarada con un decorador en el controlador |
| Forma de la entrada HTTP (tipos, longitudes, enums, requeridos) | DTO en `presentation/dto` (pipe global estricto) |
| Invariantes del concepto (estado válido, transiciones, rangos) | Entidad o value object |
| Reglas que necesitan datos (existe, duplicado, pertenece a quien actúa) | Caso de uso o policy |

Cada verificación vive en **un solo lugar**. Si una regla aparece en dos filas, está mal.

### 5.5 Transacciones
- `$transaction` solo en `infra/prisma`, a través de la unidad de trabajo
  (`src/common/transaccion`): el caso de uso inyecta `UNIDAD_DE_TRABAJO` y llama
  `ejecutar(() => …)`; los repositorios usan `PrismaTransaccional.cliente` y se unen solos a la
  transacción abierta. Nunca se pasa `tx` fuera de infra.
- Dentro de `ejecutar` no hay I/O remoto (correo, almacenamiento, APIs).
- Concurrencia: `updateMany` con condición de versión o estado; si no afectó filas,
  `DomainError` de tipo `CONFLICTO`.

### 5.6 Tiempo
Puerto `RELOJ` (`src/common/reloj`): `ahora()` y `fechaOperativa()` (`YYYY-MM-DD` en
`America/Guatemala`). `new Date()` solo en el adaptador del reloj y en los mappers. En pruebas,
`RelojFijo`.

### 5.7 Logs
`new Logger(<Clase>.name)`. Solo ids, códigos y duraciones. Nunca correos, teléfonos,
contraseñas, PIN, tokens ni cuerpos de petición.

---

## 6. Autorización centralizada

La seguridad se resuelve **una vez por petición**, antes del controlador, con guards globales
de NestJS y CASL. El detalle de tokens, sesiones y PIN lo fija el documento aprobado
"NOVA ERP: diseño de autenticación y autorización"; aquí se fija **dónde** vive cada cosa.

### 6.1 La cadena

| # | Paso | Responde | Falla con |
|---|---|---|---|
| 1 | Autenticación: JWT válido y sesión viva en BD | ¿Quién es? | 401 `NO_AUTENTICADO` |
| 2 | Licencia: el contexto del permiso está activo en `ModuloActivo` (caché corta) | ¿La empresa contrató este módulo? | 403 `MODULO_NO_CONTRATADO` |
| 3 | Permiso: CASL arma la habilidad del usuario con los roles de `UsuarioSucursal` y revisa la clave de `@Requiere` | ¿Puede hacer esta acción? | 403 `PROHIBIDO` |
| 4 | Sucursal: un permiso `porSucursal` vale solo en la sucursal activa, que debe estar en `UsuarioSucursal` | ¿Puede hacerlo aquí? | 403 `PROHIBIDO` |
| 5 | PIN de supervisor, si el permiso tiene `requiereAutorizacion` | ¿Lo autorizó alguien? | 403 `AUTORIZACION_REQUERIDA` |

Las piezas viven en `src/common/autorizacion/` (se construyen en la etapa de auth). Los
módulos de negocio no importan `AuthModule` ni registran guards.

### 6.2 Lo que declara cada ruta
Toda ruta lleva **exactamente uno** de estos decoradores. Una ruta sin ninguno se rechaza
con 403 (el guard niega por defecto):

| Decorador | Para |
|---|---|
| `@Public()` | Login, salud, enlaces con su propia protección (token de un solo uso) |
| `@SoloAutenticado()` | Lo propio del usuario: mi perfil, cambiar mi contraseña, cerrar mi sesión |
| `@Requiere(PERMISOS_<CONTEXTO>.<CLAVE>)` | Todo lo demás |

- `@Requiere` recibe **constantes del manifiesto** (§7), nunca texto suelto.
- Prohibido en controladores: `@UseGuards(...)` de auth, `@UsePipes`, leer cabeceras de
  autorización o `x-forwarded-for`, revisar `req.user.rol`.

### 6.3 El actor
`@Actor()` entrega un `ActorHttp` ya resuelto por la cadena: `usuarioId`, `sesionId`,
`sucursalActivaId`, la habilidad CASL, IP (`req.ip`) y user-agent. El controlador pasa al
caso de uso **solo los datos** que necesita (`actorId`, `sucursalId`).

### 6.4 Datos por sucursal
- Escrituras en tablas con `sucursalId`: el controlador pasa `actor.sucursalActivaId` en el
  `Input`; el caso de uso no la valida otra vez.
- Lecturas: el adaptador de consulta aplica las condiciones de la habilidad con
  `accessibleBy(habilidad).<Modelo>` de `@casl/prisma`, que traduce los permisos a un `where`
  de Prisma. La habilidad viaja en el `Input` como tipo opaco de `src/common/autorizacion`; la
  aplicación nunca llama `habilidad.can()`.
- Un registro fuera del alcance del usuario **no se encuentra** (404), igual que uno que no
  existe.

---

## 7. Licencias y manifiesto

### 7.1 El manifiesto (`<contexto>.manifest.ts`)
TypeScript puro; es la fuente de verdad de lo que un contexto aporta a las tablas `Modulo` y
`Permiso`:

```ts
export const PERMISOS_PLATAFORMA = {
  USUARIO_VER: 'plataforma.usuario.ver',
  USUARIO_GESTIONAR: 'plataforma.usuario.gestionar',
} as const;

export const PLATAFORMA_MANIFEST: ManifiestoModulo = {
  clave: 'plataforma',
  nombre: 'Plataforma',
  esBase: true,
  dependeDe: [],
  permisos: [
    {
      clave: PERMISOS_PLATAFORMA.USUARIO_GESTIONAR,
      descripcion: 'Crear, editar y desactivar usuarios',
      porSucursal: false,
    },
  ],
};
```

- La clave de un permiso es `<contexto>.<recurso>.<accion>`; la BD lo exige con un `CHECK`.
- La semilla (y luego el arranque) sincroniza el manifiesto con la BD: crea lo nuevo,
  actualiza descripciones y marca `retiradoEn` en lo que ya no aparece. Nunca borra.
- `dependeDe`: contextos sin los que este no funciona. La consola no activa un contexto sin
  sus dependencias.

### 7.2 Licencia en tiempo de ejecución
- Todos los contextos se cargan siempre; la licencia se revisa en el paso 2 de la cadena (§6.1).
- Un submódulo que **puede** funcionar sin otro contexto declara su propio puerto en
  `application/ports` y su módulo registra el adaptador que llama a la fachada del otro, o uno
  nulo cuando ese contexto no está activo. Si **no puede** funcionar sin él, va en `dependeDe`.

---

## 8. Infraestructura

### 8.1 Prisma

| Archivo | Responsabilidad |
|---|---|
| `<recurso>-prisma.repository.ts` | `implements <Recurso>RepositoryPort`. Devuelve **entidades** vía el mapper |
| `<recurso>-prisma.query.ts` | `implements <Recurso>QueryPort`. `select` explícito, paginación, devuelve **read models** |
| `<recurso>-prisma.mapper.ts` | `toDomain(record)`, `toCreatePersistence(entity)`, `toUpdatePersistence(entity)`. Único lugar donde se convierten enums y fechas |

- Los tipos de `@prisma/client` no salen de `infra/`.
- `P2002` (duplicado) y `P2025` (no encontrado) se traducen aquí al `DomainError` que
  corresponda. Cualquier otro error de Prisma sale como 500 genérico.
- **Sin columnas JSON**: todo dato es una columna tipada o una tabla hija
  (`docs/esquema-plataforma.md`).
- El esquema se puede partir en un archivo `.prisma` por contexto cuando exista el segundo
  contexto (Prisma 6 lee una carpeta de esquemas).

### 8.2 Otros adaptadores
`infra/<tecnologia>/<nombre>-<tecnologia>.adapter.ts`, `implements` un puerto de
`application/ports`. Los errores de la librería se normalizan antes de salir.

---

## 9. Presentación

### 9.1 Controladores

```ts
@ApiTags('usuarios')
@Controller('plataforma/usuarios')
export class UsuarioController {
  constructor(private readonly desactivarUsuario: DesactivarUsuarioUseCase) {}

  @Patch(':usuarioId/desactivar')
  @Requiere(PERMISOS_PLATAFORMA.USUARIO_GESTIONAR)
  async desactivar(
    @Param('usuarioId', ParseIntPipe) usuarioId: number,
    @Actor() actor: ActorHttp,
  ): Promise<UsuarioEstadoResponseDto> {
    const result = await this.desactivarUsuario.execute({ actorId: actor.usuarioId, usuarioId });
    return UsuarioPresenter.estado(result);
  }
}
```

1. **Delgado:** decorador de acceso → parámetros y actor → `execute` → presenter. Sin lógica,
   sin `try/catch`, sin Prisma.
2. Un decorador de acceso por ruta (§6.2).
3. Parámetros numéricos con `ParseIntPipe`.
4. Un controlador por recurso: `<Recurso>Controller`. Ruta `<contexto>/<recurso-en-plural>`.

### 9.2 DTOs
- Solo en presentación; el controlador los convierte en `Input`.
- `<Accion><Recurso>Dto`; filtros `Listar<Recurso>QueryDto extends PaginacionQueryDto`.
- Todo campo con `class-validator` y `/** */`. Sin conversión implícita: `@Type`, `@Transform`.
- `PartialType`, `PickType`, `OmitType` desde `@nestjs/swagger`.
- Respuesta: `<Recurso>ResponseDto`, sin decoradores de validación.

### 9.3 Presenters
Toda respuesta pasa por un presenter, que copia campo por campo desde el `Result` o el read
model (lista blanca, nunca `...spread`). Nunca expone hashes, secretos, tokens ni campos de
auditoría que la pantalla no usa. Fechas en ISO 8601; fechas de negocio sin hora como
`YYYY-MM-DD`. Dos pantallas con formas distintas = dos métodos del presenter.

### 9.4 Contrato único de error
Implementado en `src/common/excepciones`. Toda respuesta de error tiene la forma:

```json
{
  "statusCode": 409,
  "codigo": "USUARIO_CORREO_DUPLICADO",
  "message": "Ya existe un usuario con ese correo.",
  "campos": [{ "campo": "correo", "mensajes": ["correo debe ser un correo válido"] }],
  "requestId": "0b6c9e0e-…"
}
```

`campos` solo en `VALIDACION`. Códigos genéricos: `VALIDACION` y `SOLICITUD_INVALIDA` (400),
`NO_AUTENTICADO` (401), `PROHIBIDO` y `MODULO_NO_CONTRATADO` (403), `NO_ENCONTRADO` (404),
`CONFLICTO` (409), `DEMASIADOS_INTENTOS` (429), `ERROR_INTERNO` (500, mensaje genérico y el
detalle solo en el log con el `requestId`), `SERVICIO_EXTERNO` (502).

### 9.5 Listados
- Query: `page` (desde 1), `limit` (máx. 100), `search`, `sortBy` (enum por recurso), `sortDir`
  y filtros con nombres de negocio. Respuesta `{ data, meta: { total, page, limit, totalPages } }`.
- Piezas: `src/common/hexagonal/paginacion.ts` y `src/common/http/paginacion-query.dto.ts`.
- El adaptador arma el `where` en `construirWhere(filtros)` y el orden con un mapa
  `sortBy → orderBy`; nunca texto del usuario directo a `orderBy` ni a SQL.
- `findMany` y `count` en la misma transacción.
- Rangos `desde`/`hasta` como `YYYY-MM-DD`, días completos en `America/Guatemala`.
- La exportación a Excel usa los mismos filtros y el mismo puerto.

### 9.6 Crons, gateways y listeners
Igual de delgados que un controlador: deciden **cuándo** y llaman a un caso de uso.

---

## 10. API pública entre submódulos

1. Lo único importable de otro submódulo es su `public/`, más su `<submodulo>.module.ts`
   (solo desde otro `.module.ts`).
2. `public/<submodulo>.facade.port.ts`: interfaz, `Symbol` y los `Input`/`Result` que usa.
3. La fachada la implementa `application/facade/<submodulo>.facade.ts`, que delega en los
   casos de uso. Se registra con `{ provide: TOKEN, useExisting: <Submodulo>Facade }`.
4. El `@Module` **exporta solo tokens de `public/`**.
5. Sin ciclos y sin `forwardRef`. Si A necesita a B y B a A: uno declara un puerto que el otro
   implementa, o se usa un evento (§11).

---

## 11. Eventos

Dos tipos, sin mezclarlos:

| Tipo | Cuándo | Cómo |
|---|---|---|
| Aviso en memoria | Se puede perder: refrescar pantallas, invalidar una caché | Puerto `<submodulo>-eventos.port.ts` en `application/ports`; el adaptador usa el emisor de eventos de Nest. Nunca hace fallar la operación |
| Outbox | No se puede perder: correos, avisos al usuario, efectos en otro contexto | Puerto `<submodulo>-outbox.port.ts`; el adaptador inserta en `EventoOutbox` **dentro de la misma unidad de trabajo**. Un proceso de fondo lo entrega con reintentos |

- Un tipo nuevo de outbox suma un valor a `TipoEventoOutbox` y las columnas tipadas que use,
  con su `CHECK` (migración aditiva). Sin JSON.
- El listener o el proceso de fondo llama a un caso de uso; no tiene lógica propia.

---

## 12. El módulo Nest

```ts
@Module({
  imports: [RolModule /* solo por su token público */],
  controllers: [UsuarioController],
  providers: [
    // Casos de uso
    CrearUsuarioUseCase,
    DesactivarUsuarioUseCase,
    ListarUsuariosUseCase,
    // Fachada
    UsuarioFacade,
    { provide: USUARIO, useExisting: UsuarioFacade },
    // Adaptadores
    { provide: USUARIO_REPOSITORY, useClass: UsuarioPrismaRepository },
    { provide: USUARIO_QUERY, useClass: UsuarioPrismaQuery },
  ],
  exports: [USUARIO],
})
export class UsuarioModule {}
```

- Providers en este orden: casos de uso → services → fachada → adaptadores.
- `PrismaModule`, `RelojModule`, `TransaccionModule` y la autorización son globales: no se
  importan.
- `<contexto>.module.ts` solo importa sus submódulos: `@Module({ imports: [UsuarioModule, RolModule] })`.

---

## 13. Pruebas

| Qué | Cómo | Archivo |
|---|---|---|
| Entidades, value objects, policies | Transiciones válidas e inválidas | `.spec.ts` junto al archivo (obligatorio) |
| Casos de uso con reglas | `new` de la clase con fakes de `test/fakes` y `RelojFijo`; sin `TestingModule` | `.spec.ts` junto al caso de uso |
| Adaptadores Prisma | Contra un Postgres real con las migraciones aplicadas (`prisma migrate deploy`); prueban llaves, `CHECK`, triggers y traducción de errores | `.int-spec.ts` junto al adaptador |
| Cadena de guards | Una prueba por paso de §6.1 | En `src/common/autorizacion` |

- `npm test` corre los `.spec.ts`; los `.int-spec.ts` corren aparte contra la BD de
  `docker-compose.yml` (o cualquier Postgres 16 indicado en `DATABASE_URL`).
- Nunca contra una BD real de un cliente.

---

## 14. Conformidad

**ESLint** (`eslint.config.mjs`) aplica la tabla de §1.1 con `no-restricted-imports`: lo que
se puede detectar por el texto del import falla en el editor y en `npm run lint:check`.

**Script** (`bash scripts/conformidad-hexagonal.sh <contexto>/<submodulo>`) revisa lo que
ESLint no ve. Cada sección debe salir vacía:

1. Tokens (`Symbol(`) fuera de un `.port.ts`.
2. `new Date()` en `domain/` o `application/`.
3. `throw new Error(` en `domain/` o `application/` (revisar a mano: solo `never`).
4. Seguridad fuera de la cadena: `@UseGuards`, `@UsePipes`, `new ValidationPipe`,
   `x-forwarded-for`, `@Roles`, `.can(` o `rol` del usuario en `application/` o `domain/`.
5. Carpetas fuera del árbol de §2.1.
6. Otros submódulos que entran a este por fuera de `public/`.
7. Entidades sin `.spec.ts`.
8. Casos de uso que devuelven una entidad.

Además: `npm run build` en verde, `npm run lint:check` sin errores y `npm test` en verde.

---

## 15. Piezas compartidas (`src/common/`)

| Pieza | Ubicación | Estado |
|---|---|---|
| `DomainError` | `hexagonal/domain-error.ts` | Existe |
| `Money` | `hexagonal/money.vo.ts` | Existe |
| Paginación | `hexagonal/paginacion.ts`, `http/paginacion-query.dto.ts` | Existe |
| Transformaciones de query | `http/transformaciones-query.ts` | Existe |
| Contrato único de error | `excepciones/` | Existe |
| Pipe de validación global | `validacion/` | Existe |
| `RELOJ` y `RelojFijo` | `reloj/` | Existe |
| Unidad de trabajo | `transaccion/` | Existe |
| Cadena de guards, `@Public`, `@SoloAutenticado`, `@Requiere`, `@Actor`, habilidad CASL | `autorizacion/` | Etapa de auth |
| `ManifiestoModulo` y sincronización con la BD | `modulos/` | Etapa de plataforma |
| Outbox y su proceso de fondo | `outbox/` | Con el primer evento |
