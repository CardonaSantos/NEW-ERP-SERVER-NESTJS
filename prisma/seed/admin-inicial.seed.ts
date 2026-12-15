import { PrismaClient } from '@prisma/client';

import { ContrasenaScryptAdapter } from '../../src/modules/plataforma/usuario/infra/crypto/contrasena-scrypt.adapter';
import { ROL_ADMINISTRADOR, SUCURSAL_INICIAL } from './datos/plataforma';

/*
 * Empresa, sucursal inicial y super admin de una instalación nueva.
 * Todo sale de variables de entorno (ver .env.example); nada sensible vive
 * en el código. Idempotente: si ya existen, no los toca (tampoco la
 * contraseña de un admin que ya la cambió).
 */

type Entorno = Record<string, string | undefined>;

const LARGO_MINIMO_CONTRASENA = 8;

function leer(entorno: Entorno, nombre: string): string | null {
  const valor = entorno[nombre]?.trim();
  return valor ? valor : null;
}

export async function sembrarAdminInicial(
  prisma: PrismaClient,
  entorno: Entorno = process.env,
): Promise<void> {
  const correo = leer(entorno, 'SEMILLA_ADMIN_CORREO')?.toLowerCase() ?? null;
  const contrasena = entorno.SEMILLA_ADMIN_CONTRASENA ?? '';
  const nit = leer(entorno, 'SEMILLA_EMPRESA_NIT');
  const razonSocial = leer(entorno, 'SEMILLA_EMPRESA_RAZON_SOCIAL');

  if (!correo || !contrasena || !nit || !razonSocial) {
    console.log(
      'Semilla: sin SEMILLA_ADMIN_* / SEMILLA_EMPRESA_* completas; no se crea empresa ni super admin.',
    );
    return;
  }
  if (contrasena.length < LARGO_MINIMO_CONTRASENA) {
    throw new Error(
      `SEMILLA_ADMIN_CONTRASENA debe tener al menos ${LARGO_MINIMO_CONTRASENA} caracteres.`,
    );
  }

  // Fuera de la transacción: scrypt tarda y no debe alargarla.
  const existente = await prisma.usuario.findUnique({
    where: { correo },
    select: { id: true },
  });
  const contrasenaHash = existente
    ? null
    : await new ContrasenaScryptAdapter().hash(contrasena);

  await prisma.$transaction(async (tx) => {
    const ahora = new Date();

    await tx.empresa.upsert({
      where: { id: 1 },
      create: {
        id: 1,
        nit: nit.replace(/[\s-]/g, '').toUpperCase(),
        razonSocial,
        nombreComercial:
          leer(entorno, 'SEMILLA_EMPRESA_NOMBRE_COMERCIAL') ?? razonSocial,
        afiliacionIvaCodigo:
          leer(entorno, 'SEMILLA_EMPRESA_AFILIACION_IVA') ?? 'GEN',
        regimenIsrCodigo:
          leer(entorno, 'SEMILLA_EMPRESA_REGIMEN_ISR') ?? 'UTILIDADES',
      },
      update: {},
    });

    let sucursal = await tx.sucursal.findUnique({
      where: { codigo: SUCURSAL_INICIAL.codigo },
      select: { id: true },
    });
    if (!sucursal) {
      const municipio = await tx.municipio.findFirstOrThrow({
        where: {
          nombre: SUCURSAL_INICIAL.municipioNombre,
          departamento: { codigo: SUCURSAL_INICIAL.departamentoCodigo },
        },
        select: { id: true, departamentoId: true },
      });
      sucursal = await tx.sucursal.create({
        data: {
          codigo: SUCURSAL_INICIAL.codigo,
          nombre: SUCURSAL_INICIAL.nombre,
          codigoEstablecimientoSat: SUCURSAL_INICIAL.codigoEstablecimientoSat,
          direccion: leer(entorno, 'SEMILLA_SUCURSAL_DIRECCION') ?? 'Ciudad',
          departamentoId: municipio.departamentoId,
          municipioId: municipio.id,
        },
        select: { id: true },
      });
    }

    const rol = await tx.rol.findUniqueOrThrow({
      where: { nombre: ROL_ADMINISTRADOR.nombre },
      select: { id: true },
    });

    const nombre = leer(entorno, 'SEMILLA_ADMIN_NOMBRE') ?? 'Administrador';
    const usuario = existente
      ? existente
      : await tx.usuario.create({
          data: {
            correo,
            nombre,
            contrasenaHash,
            contrasenaActualizadaEn: ahora,
            // Contraseña de instalación: se cambia en el primer ingreso.
            debeCambiarContrasena: true,
            perfil: {
              create: {
                nombres: nombre,
                sucursalPredeterminadaId: sucursal.id,
              },
            },
          },
          select: { id: true },
        });

    await tx.usuarioSucursal.upsert({
      where: {
        usuarioId_sucursalId: {
          usuarioId: usuario.id,
          sucursalId: sucursal.id,
        },
      },
      create: { usuarioId: usuario.id, sucursalId: sucursal.id, rolId: rol.id },
      update: {},
    });

    console.log(
      existente
        ? `Semilla: el super admin ${correo} ya existía; no se modificó.`
        : `Semilla: super admin ${correo} creado; debe cambiar la contraseña al entrar.`,
    );
  });
}
