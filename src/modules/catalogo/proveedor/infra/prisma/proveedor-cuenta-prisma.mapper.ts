import {
  TipoCuentaBancaria as TipoCuentaBancariaPrisma,
  MonedaCuenta as MonedaCuentaPrisma,
  Prisma,
} from '@prisma/client';

import { ProveedorCuentaEntity } from '../../domain/entities/proveedor-cuenta.entity';

export class ProveedorCuentaPrismaMapper {
  /** Los datos de la fila, sin id ni llave del padre. */
  static toData(
    entity: ProveedorCuentaEntity,
  ): Omit<Prisma.ProveedorCuentaBancariaUncheckedCreateInput, 'proveedorId'> {
    const p = entity.toPrimitives();
    return {
      banco: p.banco,
      numero: p.numero,
      tipo: p.tipo as TipoCuentaBancariaPrisma,
      moneda: p.moneda as MonedaCuentaPrisma,
      titular: p.titular,
      esPrincipal: p.esPrincipal,
      activa: p.activa,
    };
  }
}
