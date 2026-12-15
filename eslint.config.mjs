// @ts-check
// ESLint 10 (flat config). Traducción 1:1 del .eslintrc.js anterior:
// typescript-eslint recommended + prettier, sin eslint:recommended.
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

// Reglas de capa del estándar hexagonal (docs/estandar-hexagonal.md §1.1 y §14).
// Dentro del propio submódulo se importa con rutas relativas; otro submódulo,
// solo por su public/ (o su .module.ts desde otro .module.ts).
const OTRO_SUBMODULO = {
  regex: String.raw`^(src/modules/[^/]+/[^/]+|(\.\./)+[a-z-]+)/(domain|application|infra|presentation|test)/`,
  message: 'Otro submódulo solo se importa por su public/ (estándar §10).',
};
const capa = (files, paths, patterns) => ({
  files,
  rules: {
    'no-restricted-imports': [
      'error',
      { paths, patterns: [OTRO_SUBMODULO, ...patterns] },
    ],
  },
});
const PRISMA = [
  { name: '@prisma/client', message: 'Prisma solo en infra/ (estándar §1.1).' },
  {
    name: 'src/prisma/prisma.service',
    message: 'Prisma solo en infra/ (estándar §1.1).',
  },
];
const capasHexagonales = [
  capa(['src/modules/**/*.ts'], [], []),
  capa(
    ['src/modules/**/domain/**/*.ts'],
    [
      ...PRISMA,
      { name: 'express', message: 'El dominio no conoce HTTP.' },
      {
        name: 'dayjs',
        message: 'La fecha entra como parámetro (estándar §4.1).',
      },
    ],
    [
      {
        group: ['@nestjs/*', '@casl/*'],
        message: 'El dominio no conoce Nest ni CASL (estándar §1.1).',
      },
      {
        regex: String.raw`(^|/)(application|infra|presentation)/`,
        message: 'El dominio no importa otras capas (estándar §1.1).',
      },
    ],
  ),
  capa(
    ['src/modules/**/application/**/*.ts'],
    [
      ...PRISMA,
      { name: 'express', message: 'La aplicación no conoce HTTP.' },
      {
        name: '@nestjs/common',
        allowImportNames: ['Injectable', 'Inject', 'Logger'],
        message:
          'De @nestjs/common solo Injectable, Inject y Logger; los errores son DomainError (estándar §5.1).',
      },
    ],
    [
      {
        group: ['@nestjs/*', '!@nestjs/common'],
        message: 'La aplicación no depende de Nest (estándar §1.1).',
      },
      {
        regex: String.raw`(^|/)(infra|presentation)/`,
        message:
          'La aplicación no importa infra/ ni presentation/ (estándar §1.1).',
      },
    ],
  ),
  capa(['src/modules/**/presentation/**/*.ts'], PRISMA, [
    {
      regex: String.raw`(^|/)infra/`,
      message: 'La presentación no importa infra/ (estándar §1.1).',
    },
    {
      regex: String.raw`(^|/)domain/(?!enums/)`,
      message:
        'La presentación solo usa los enums del dominio; lo demás llega como Result (estándar §5.1).',
    },
  ]),
];

export default defineConfig(
  {
    ignores: ['eslint.config.mjs', 'dist/**', 'node_modules/**', 'coverage/**'],
  },

  tseslint.configs.recommended,

  eslintPluginPrettierRecommended,

  {
    rules: {
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      'prettier/prettier': [
        'error',
        {
          endOfLine: 'auto',
        },
      ],
    },
  },

  ...capasHexagonales,
);
