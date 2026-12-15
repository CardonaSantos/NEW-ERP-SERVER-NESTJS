import { Injectable } from '@nestjs/common';
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

import { HashContrasenaPort } from '../../application/ports/hash-contrasena.port';

const scrypt = promisify(scryptCb) as (
  contrasena: string,
  sal: Buffer,
  largo: number,
  opciones: { N: number; r: number; p: number; maxmem: number },
) => Promise<Buffer>;

/*
 * Parámetros del CRM: N=2^17, r=8, p=1 (~128 MiB por cálculo). Cambiarlos
 * aquí hace que necesitaRecodificar() migre cada hash en el siguiente login.
 */
const PARAMS = { N: 2 ** 17, r: 8, p: 1 } as const;
const LARGO_CLAVE = 64;
const LARGO_SAL = 16;
// scrypt exige maxmem > 128 * N * r; margen para el overhead interno.
const MAXMEM = 256 * 1024 * 1024;
const PREFIJO = '$scrypt$';

type HashScrypt = {
  N: number;
  r: number;
  p: number;
  sal: Buffer;
  clave: Buffer;
};

function parsear(hash: string): HashScrypt | null {
  if (typeof hash !== 'string' || !hash.startsWith(PREFIJO)) return null;

  const [params, salB64, claveB64] = hash.slice(PREFIJO.length).split('$');
  const m = /^N=(\d+),r=(\d+),p=(\d+)$/.exec(params ?? '');
  if (!m || !salB64 || !claveB64) return null;

  const sal = Buffer.from(salB64, 'base64');
  const clave = Buffer.from(claveB64, 'base64');
  if (sal.length === 0 || clave.length === 0) return null;

  return { N: Number(m[1]), r: Number(m[2]), p: Number(m[3]), sal, clave };
}

/**
 * Formato: $scrypt$N=131072,r=8,p=1$<sal base64>$<clave base64>
 * (PasswordService del CRM, sin el soporte de bcrypt heredado).
 */
@Injectable()
export class ContrasenaScryptAdapter implements HashContrasenaPort {
  /** Hash de una contraseña aleatoria, para igualar tiempos. */
  private ficticio: Promise<string> | null = null;

  async hash(contrasena: string): Promise<string> {
    const sal = randomBytes(LARGO_SAL);
    const clave = await scrypt(contrasena, sal, LARGO_CLAVE, {
      ...PARAMS,
      maxmem: MAXMEM,
    });

    return (
      `${PREFIJO}N=${PARAMS.N},r=${PARAMS.r},p=${PARAMS.p}` +
      `$${sal.toString('base64')}$${clave.toString('base64')}`
    );
  }

  async verificar(contrasena: string, hash: string): Promise<boolean> {
    if (typeof contrasena !== 'string') return false;

    const h = parsear(hash);
    if (!h) return false;

    try {
      const calculada = await scrypt(contrasena, h.sal, h.clave.length, {
        N: h.N,
        r: h.r,
        p: h.p,
        maxmem: MAXMEM,
      });
      return (
        calculada.length === h.clave.length &&
        timingSafeEqual(calculada, h.clave)
      );
    } catch {
      return false;
    }
  }

  async verificarFicticio(contrasena: string): Promise<false> {
    this.ficticio ??= this.hash(randomBytes(24).toString('base64url'));
    await this.verificar(contrasena, await this.ficticio);
    return false;
  }

  necesitaRecodificar(hash: string): boolean {
    const h = parsear(hash);
    return (
      !h ||
      h.N !== PARAMS.N ||
      h.r !== PARAMS.r ||
      h.p !== PARAMS.p ||
      h.clave.length !== LARGO_CLAVE
    );
  }
}
