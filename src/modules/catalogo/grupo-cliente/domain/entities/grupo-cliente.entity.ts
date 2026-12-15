import { textoOpcional, textoRequerido } from 'src/common/hexagonal/texto';

import { GrupoClienteInvalidoError } from '../errors/grupo-cliente.errors';
import {
  ActualizarGrupoClienteProps,
  CrearGrupoClienteProps,
  GrupoClienteProps,
} from '../props/grupo-cliente.props';

const error = (mensaje: string) => new GrupoClienteInvalidoError(mensaje);

export class GrupoClienteEntity {
  private constructor(private props: GrupoClienteProps) {}

  static create(
    input: CrearGrupoClienteProps,
    ahora: Date,
  ): GrupoClienteEntity {
    return new GrupoClienteEntity({
      id: null,
      nombre: textoRequerido(input.nombre, 'El nombre', 80, error),
      descripcion: textoOpcional(
        input.descripcion,
        'La descripción',
        300,
        error,
      ),
      activo: true,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: GrupoClienteProps): GrupoClienteEntity {
    if (props.id === null) {
      throw new GrupoClienteInvalidoError(
        'El grupo de clientes no tiene identificador.',
      );
    }
    return new GrupoClienteEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarGrupoClienteProps, fecha: Date): string[] {
    const s: GrupoClienteProps = { ...this.props };

    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 80, error);
    }
    if (cambios.descripcion !== undefined) {
      s.descripcion = textoOpcional(
        cambios.descripcion,
        'La descripción',
        300,
        error,
      );
    }

    const cambiados = (['nombre', 'descripcion'] as const).filter(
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

  toPrimitives(): GrupoClienteProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
