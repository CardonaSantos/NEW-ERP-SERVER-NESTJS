import type { Request, Response } from 'express';

/** Cookie del refresh web (diseño de auth §3): HttpOnly, Secure, Strict, solo /api/auth. */
export const COOKIE_REFRESH = 'nova_rt';
const RUTA_COOKIE = '/api/auth';

export function leerCookieRefresh(req: Request): string | null {
  const cabecera = req.headers?.cookie;
  if (typeof cabecera !== 'string') return null;

  for (const parte of cabecera.split(';')) {
    const igual = parte.indexOf('=');
    if (igual < 0) continue;
    if (parte.slice(0, igual).trim() !== COOKIE_REFRESH) continue;

    const valor = parte.slice(igual + 1).trim();
    try {
      return decodeURIComponent(valor) || null;
    } catch {
      return null;
    }
  }
  return null;
}

export function escribirCookieRefresh(
  res: Response,
  token: string,
  expiraEn: Date,
): void {
  res.cookie(COOKIE_REFRESH, token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: RUTA_COOKIE,
    expires: expiraEn,
  });
}

export function borrarCookieRefresh(res: Response): void {
  res.clearCookie(COOKIE_REFRESH, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    path: RUTA_COOKIE,
  });
}

/** El refresh por cookie exige esta cabecera: un formulario de otro sitio no puede ponerla. */
export function traeCabeceraAjax(req: Request): boolean {
  const valor = req.headers?.['x-requested-with'];
  return typeof valor === 'string' && valor.trim().length > 0;
}
