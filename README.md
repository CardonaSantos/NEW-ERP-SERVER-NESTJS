# NOVA ERP — Servidor

API de NOVA ERP: NestJS 12 + Prisma 6 + PostgreSQL. Una empresa por base de
datos, con varias sucursales.

## Requisitos

- Node.js 24.9 o superior (`.nvmrc`)
- PostgreSQL 16 o superior

## Arranque local

```bash
cp .env.example .env        # completa DATABASE_URL
npm ci
npx prisma generate
npx prisma migrate dev      # solo contra tu BD local
npx prisma db seed          # catálogos, módulo plataforma y rol Administrador
npm run start:dev           # http://localhost:3000/api/salud
```

## Comandos

```bash
npm run build
npm run lint:check          # sin --fix
npm test
npx prisma validate
npx prisma migrate status
```

El formato de los módulos está en `docs/estandar-hexagonal.md`.
