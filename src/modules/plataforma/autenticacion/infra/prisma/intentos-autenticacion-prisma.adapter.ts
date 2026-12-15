import { Injectable, Logger } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  IntentoAutenticacion,
  IntentosAutenticacionPort,
} from '../../application/ports/intentos-autenticacion.port';

/**
 * Los casos de uso lo llaman fuera de la unidad de trabajo, así que un
 * rechazo queda registrado aunque la operación falle. Un error aquí no
 * tumba el login.
 */
@Injectable()
export class IntentosAutenticacionPrismaAdapter
  implements IntentosAutenticacionPort
{
  private readonly logger = new Logger(IntentosAutenticacionPrismaAdapter.name);

  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get prisma() {
    return this.transaccional.cliente;
  }

  async registrar(intento: IntentoAutenticacion): Promise<void> {
    try {
      await this.prisma.intentoAutenticacion.create({
        data: {
          tipo: intento.tipo,
          exitoso: intento.exitoso,
          motivo: intento.motivo,
          usuarioId: intento.usuarioId,
          correoHash: intento.correoHash,
          sucursalId: intento.sucursalId,
          ip: intento.ip,
          userAgent: intento.userAgent,
          creadoEn: intento.creadoEn,
        },
      });
    } catch (error) {
      this.logger.warn(
        `No se pudo registrar el intento ${intento.tipo}: ${error instanceof Error ? error.message : 'error'}`,
      );
    }
  }
}
