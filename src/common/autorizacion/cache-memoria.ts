/**
 * Caché en memoria con vencimiento. Vale mientras haya una sola instancia;
 * con varias, la clave lleva versionPermisos y el TTL es corto, así que un
 * cambio se ve a más tardar al vencer. Redis queda para cuando haya varias.
 */
export class CacheMemoria<T> {
  private readonly datos = new Map<string, { valor: T; vence: number }>();

  constructor(
    private readonly ttlMs: number,
    private readonly maximo = 5_000,
  ) {}

  async obtener(
    clave: string,
    ahoraMs: number,
    cargar: () => Promise<T>,
  ): Promise<T> {
    const guardado = this.datos.get(clave);
    if (guardado && guardado.vence > ahoraMs) return guardado.valor;

    const valor = await cargar();

    if (this.datos.size >= this.maximo) this.datos.clear();
    this.datos.set(clave, { valor, vence: ahoraMs + this.ttlMs });

    return valor;
  }
}
