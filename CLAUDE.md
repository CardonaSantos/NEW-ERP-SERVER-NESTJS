# NOVA ERP — Servidor (NestJS 12 + Prisma + PostgreSQL)

ERP nuevo, construido módulo por módulo. El dueño diseña y aprueba cada módulo
antes de que se escriba: **no empieces un módulo ni cambies el esquema sin su visto bueno.**

## Hechos del negocio

- **Una empresa por base de datos.** La tabla `Empresa` tiene una sola fila (id = 1).
  Ninguna consulta filtra por empresa.
- El alcance de seguridad es la **sucursal**: las tablas de negocio de una sucursal llevan
  `sucursalId`, y el usuario solo opera en las sucursales que tiene en `UsuarioSucursal`.
- Zona horaria de negocio: `America/Guatemala`. La hora sale del puerto `RELOJ`.
- El diseño de auth aprobado: documento "NOVA ERP: diseño de autenticación y autorización".

## Arquitectura

- Todo módulo vive en `src/modules/<nombre>` con el árbol de `docs/estandar-hexagonal.md`
  (copiado del CRM; manda ese documento).
- La lógica va en casos de uso de NestJS con transacciones Prisma (`UNIDAD_DE_TRABAJO`).
  **Sin procedimientos almacenados.** La BD aporta llaves, índices y `CHECK`.
- `domain/` sin Nest ni Prisma; `application/` sin Prisma ni excepciones HTTP; Prisma solo en `infra/`.
- Permisos con CASL (`@casl/ability`, `@casl/prisma`); toda ruta declara `@Public()`,
  `@SoloAutenticado()` o `@Requiere('modulo.recurso.accion')`.

## Versiones

Fijas, iguales a las del CRM: NestJS 12.6.0, @nestjs/jwt 12.0.5, @nestjs/throttler 6.8.0,
TypeScript 6.0.3, Prisma 6.18.0, socket.io 4.8.4, @casl/ability 7.1.4, @casl/prisma 2.2.1.
**No instales ni actualices dependencias sin preguntar.**

## Git

- `main` solo recibe merges aprobados por el dueño.
- Una rama por módulo o etapa; commits `<modulo> #N: <qué>`.

## Comandos

```bash
npm ci
npx prisma generate
npm run build
npm run lint:check          # NO `npm run lint`: lleva --fix
npm test                    # Jest 30, necesita Node 24.9+
```

## Reglas

- Nunca escribas secretos, contraseñas, PIN, tokens ni datos personales en código,
  logs, documentos o commits. Tokens y PIN se guardan solo como hash.
- Migraciones: en producción solo `prisma migrate deploy`. Nunca `migrate reset` ni
  `db push` contra una BD real.
- Contrato de errores para la UI: `src/common/excepciones` (§7.5 del estándar).
