import { Injectable } from '@nestjs/common';

import { PrismaTransaccional } from 'src/common/transaccion/prisma-transaccional.service';

import { ArchivoEntity } from '../../domain/entities/archivo.entity';
import { ArchivoRepositoryPort } from '../../domain/ports/archivo-repository.port';
import {
  ArchivoConVariantes,
  VarianteArchivoProps,
} from '../../domain/props/archivo.props';

const SELECT = {
  id: true,
  clave: true,
  bucket: true,
  nombreOriginal: true,
  mimeType: true,
  tamanoBytes: true,
  sha256: true,
  ancho: true,
  alto: true,
  subidoPorId: true,
  creadoEn: true,
  eliminadoEn: true,
  variantes: {
    orderBy: { ancho: 'asc' },
    select: {
      ancho: true,
      alto: true,
      clave: true,
      mimeType: true,
      tamanoBytes: true,
    },
  },
} as const;

@Injectable()
export class ArchivoPrismaRepository implements ArchivoRepositoryPort {
  constructor(private readonly transaccional: PrismaTransaccional) {}

  private get db() {
    return this.transaccional.cliente;
  }

  async create(
    entity: ArchivoEntity,
    variantes: VarianteArchivoProps[],
  ): Promise<void> {
    const { creadoEn, eliminadoEn, ...datos } = entity.toPrimitives();
    await this.db.archivo.create({
      data: {
        ...datos,
        creadoEn,
        eliminadoEn,
        variantes: { create: variantes },
      },
    });
  }

  findById(id: string): Promise<ArchivoConVariantes | null> {
    return this.db.archivo.findFirst({
      where: { id, eliminadoEn: null },
      select: SELECT,
    });
  }

  findManyByIds(ids: string[]): Promise<ArchivoConVariantes[]> {
    return this.db.archivo.findMany({
      where: { id: { in: ids }, eliminadoEn: null },
      select: SELECT,
    });
  }

  async marcarEliminado(entity: ArchivoEntity): Promise<void> {
    await this.db.archivo.update({
      where: { id: entity.id },
      data: { eliminadoEn: entity.toPrimitives().eliminadoEn },
    });
  }

  async contarUsos(id: string): Promise<number> {
    const f = await this.db.archivo.findUnique({
      where: { id },
      select: {
        empresaLogo: { select: { id: true } },
        perfilAvatar: { select: { usuarioId: true } },
        clienteArchivo: { select: { id: true } },
        proveedorArchivo: { select: { id: true } },
        _count: { select: { categoriaImagen: true, productoImagenes: true } },
      },
    });
    if (!f) return 0;
    return (
      (f.empresaLogo ? 1 : 0) +
      (f.perfilAvatar ? 1 : 0) +
      (f.clienteArchivo ? 1 : 0) +
      (f.proveedorArchivo ? 1 : 0) +
      f._count.categoriaImagen +
      f._count.productoImagenes
    );
  }
}
