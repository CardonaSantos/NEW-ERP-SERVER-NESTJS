import { textoRequerido } from 'src/common/hexagonal/texto';

import { ArchivoInvalidoError } from '../errors/archivo.errors';
import { ArchivoProps } from '../props/archivo.props';

const error = (mensaje: string) => new ArchivoInvalidoError(mensaje);

export type CrearArchivoProps = Omit<
  ArchivoProps,
  'creadoEn' | 'eliminadoEn' | 'nombreOriginal'
> & { nombreOriginal: string };

export class ArchivoEntity {
  private constructor(private props: ArchivoProps) {}

  static create(input: CrearArchivoProps, ahora: Date): ArchivoEntity {
    // Solo el nombre, sin ruta: algunos navegadores mandan "C:\fotos\x.jpg".
    const nombre = input.nombreOriginal.split(/[\\/]/).pop() ?? '';
    return new ArchivoEntity({
      ...input,
      nombreOriginal: textoRequerido(
        nombre,
        'El nombre del archivo',
        255,
        error,
      ),
      creadoEn: new Date(ahora),
      eliminadoEn: null,
    });
  }

  static hydrate(props: ArchivoProps): ArchivoEntity {
    return new ArchivoEntity({ ...props });
  }

  /** @returns false si ya estaba eliminado. */
  marcarEliminado(fecha: Date): boolean {
    if (this.props.eliminadoEn) return false;
    this.props = { ...this.props, eliminadoEn: new Date(fecha) };
    return true;
  }

  get id(): string {
    return this.props.id;
  }

  get subidoPorId(): number | null {
    return this.props.subidoPorId;
  }

  toPrimitives(): ArchivoProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      eliminadoEn: this.props.eliminadoEn
        ? new Date(this.props.eliminadoEn)
        : null,
    };
  }
}
