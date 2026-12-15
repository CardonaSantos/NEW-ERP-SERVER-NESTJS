import { enteroEnRango, textoRequerido } from 'src/common/hexagonal/texto';

import { AtributoInvalidoError } from '../errors/atributo.errors';
import {
  ActualizarAtributoProps,
  CrearAtributoProps,
  AtributoProps,
} from '../props/atributo.props';

const error = (mensaje: string) => new AtributoInvalidoError(mensaje);

export class AtributoEntity {
  private constructor(private props: AtributoProps) {}

  static create(input: CrearAtributoProps, ahora: Date): AtributoEntity {
    return new AtributoEntity({
      id: null,
      nombre: textoRequerido(input.nombre, 'El nombre', 60, error),
      orden: enteroEnRango(input.orden ?? 0, 'El orden', 0, 9999, error),
      activo: true,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: AtributoProps): AtributoEntity {
    if (props.id === null) {
      throw new AtributoInvalidoError('El atributo no tiene identificador.');
    }
    return new AtributoEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarAtributoProps, fecha: Date): string[] {
    const s: AtributoProps = { ...this.props };

    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 60, error);
    }
    if (cambios.orden !== undefined) {
      s.orden = enteroEnRango(cambios.orden, 'El orden', 0, 9999, error);
    }

    const cambiados = (['nombre', 'orden'] as const).filter(
      (campo) => s[campo] !== this.props[campo],
    );

    if (cambiados.length > 0) {
      this.props = { ...s, actualizadoEn: new Date(fecha) };
    }
    return cambiados;
  }

  /** @returns false si ya estaba activo. */
  activar(fecha: Date): boolean {
    if (this.props.activo) return false;
    this.props = {
      ...this.props,
      activo: true,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /** @returns false si ya estaba inactivo. */
  desactivar(fecha: Date): boolean {
    if (!this.props.activo) return false;
    this.props = {
      ...this.props,
      activo: false,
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

  toPrimitives(): AtributoProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
