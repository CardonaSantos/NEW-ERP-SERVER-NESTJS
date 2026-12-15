import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import {
  CatalogosFiscales,
  EmpresaDetalle,
} from '../../application/queries/empresa-detalle.read-model';
import { EmpresaQueryPort } from '../../application/queries/empresa-query.port';

const CODIGO_NOMBRE = { codigo: true, nombre: true } as const;

@Injectable()
export class EmpresaPrismaQuery implements EmpresaQueryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  async findDetail(): Promise<EmpresaDetalle | null> {
    const r = await this.transaccional.cliente.empresa.findUnique({
      where: { id: 1 },
      select: {
        razonSocial: true,
        nombreComercial: true,
        nit: true,
        felAmbiente: true,
        direccionFiscal: true,
        telefono: true,
        correo: true,
        estadoLicencia: true,
        limiteSucursales: true,
        limiteUsuarios: true,
        limiteDteMes: true,
        actualizadoEn: true,
        afiliacionIva: { select: CODIGO_NOMBRE },
        regimenIsr: { select: CODIGO_NOMBRE },
        felCertificador: { select: CODIGO_NOMBRE },
        plan: { select: { clave: true, nombre: true } },
      },
    });
    if (!r) return null;

    return {
      razonSocial: r.razonSocial,
      nombreComercial: r.nombreComercial,
      nit: r.nit,
      afiliacionIva: r.afiliacionIva,
      regimenIsr: r.regimenIsr,
      felCertificador: r.felCertificador,
      felAmbiente: r.felAmbiente,
      direccionFiscal: r.direccionFiscal,
      telefono: r.telefono,
      correo: r.correo,
      licencia: {
        estado: r.estadoLicencia,
        plan: r.plan,
        limiteSucursales: r.limiteSucursales,
        limiteUsuarios: r.limiteUsuarios,
        limiteDteMes: r.limiteDteMes,
      },
      actualizadoEn: r.actualizadoEn,
    };
  }

  async catalogosFiscales(): Promise<CatalogosFiscales> {
    const db = this.transaccional.cliente;
    const orden = { nombre: 'asc' } as const;

    const [afiliacionesIva, regimenesIsr, certificadoresFel] =
      await Promise.all([
        db.afiliacionIva.findMany({
          where: { activa: true },
          orderBy: orden,
          select: CODIGO_NOMBRE,
        }),
        db.regimenIsr.findMany({
          where: { activo: true },
          orderBy: orden,
          select: CODIGO_NOMBRE,
        }),
        db.certificadorFel.findMany({
          where: { activo: true },
          orderBy: orden,
          select: CODIGO_NOMBRE,
        }),
      ]);

    return { afiliacionesIva, regimenesIsr, certificadoresFel };
  }
}
