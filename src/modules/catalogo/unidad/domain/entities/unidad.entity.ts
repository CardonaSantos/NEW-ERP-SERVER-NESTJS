import { codigoEnMayusculas, textoRequerido } from 'src/common/hexagonal/texto';

import { UnidadInvalidaError } from '../errors/unidad.errors';
import {
  ActualizarUnidadProps,
  CrearUnidadProps,
  UnidadProps,
} from '../props/unidad.props';

const CODIGO = /^[A-Z0-9]{1,10}$/;

const error = (mensaje: string) => new UnidadInvalidaError(mensaje);

export class UnidadEntity {
  private constructor(private props: UnidadProps) {}

  static create(input: CrearUnidadProps, ahora: Date): UnidadEntity {
    return new UnidadEntity({
      id: null,
      codigo: codigoEnMayusculas(
        input.codigo,
        CODIGO,
        'El código admite letras y números (hasta 10).',
        error,
      ),
      nombre: textoRequerido(input.nombre, 'El nombre', 60, error),
      activa: true,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: UnidadProps): UnidadEntity {
    if (props.id === null) {
      throw new UnidadInvalidaError(
        'La unidad de medida no tiene identificador.',
      );
    }
    return new UnidadEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarUnidadProps, fecha: Date): string[] {
    const s: UnidadProps = { ...this.props };

    if (cambios.codigo !== undefined) {
      s.codigo = codigoEnMayusculas(
        cambios.codigo,
        CODIGO,
        'El código admite letras y números (hasta 10).',
        error,
      );
    }
    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 60, error);
    }

    const cambiados = (['codigo', 'nombre'] as const).filter(
      (campo) => s[campo] !== this.props[campo],
    );

    if (cambiados.length > 0) {
      this.props = { ...s, actualizadoEn: new Date(fecha) };
    }
    return cambiados;
  }

  /** @returns false si ya estaba activa. */
  activar(fecha: Date): boolean {
    if (this.props.activa) return false;
    this.props = {
      ...this.props,
      activa: true,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /** @returns false si ya estaba inactiva. */
  desactivar(fecha: Date): boolean {
    if (!this.props.activa) return false;
    this.props = {
      ...this.props,
      activa: false,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  get id(): number | null {
    return this.props.id;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): UnidadProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
