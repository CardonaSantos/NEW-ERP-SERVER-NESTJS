import { textoRequerido } from 'src/common/hexagonal/texto';

import { EtiquetaInvalidaError } from '../errors/etiqueta.errors';
import {
  ActualizarEtiquetaProps,
  CrearEtiquetaProps,
  EtiquetaProps,
} from '../props/etiqueta.props';

const error = (mensaje: string) => new EtiquetaInvalidaError(mensaje);

export class EtiquetaEntity {
  private constructor(private props: EtiquetaProps) {}

  static create(input: CrearEtiquetaProps, ahora: Date): EtiquetaEntity {
    return new EtiquetaEntity({
      id: null,
      nombre: textoRequerido(input.nombre, 'El nombre', 60, error),
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: EtiquetaProps): EtiquetaEntity {
    if (props.id === null) {
      throw new EtiquetaInvalidaError('La etiqueta no tiene identificador.');
    }
    return new EtiquetaEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarEtiquetaProps, fecha: Date): string[] {
    const s: EtiquetaProps = { ...this.props };

    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 60, error);
    }

    const cambiados = (['nombre'] as const).filter(
      (campo) => s[campo] !== this.props[campo],
    );

    if (cambiados.length > 0) {
      this.props = { ...s, actualizadoEn: new Date(fecha) };
    }
    return cambiados;
  }

  get id(): number | null {
    return this.props.id;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): EtiquetaProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
