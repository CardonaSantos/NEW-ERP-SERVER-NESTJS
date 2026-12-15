import {
  enteroEnRango,
  idOpcional,
  slugValido,
  slugificar,
  textoLargoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { CategoriaInvalidaError } from '../errors/categoria.errors';
import {
  ActualizarCategoriaProps,
  CrearCategoriaProps,
  CategoriaProps,
} from '../props/categoria.props';

const error = (mensaje: string) => new CategoriaInvalidaError(mensaje);

export class CategoriaEntity {
  private constructor(private props: CategoriaProps) {}

  static create(input: CrearCategoriaProps, ahora: Date): CategoriaEntity {
    return new CategoriaEntity({
      id: null,
      padreId: idOpcional(input.padreId, 'La categoría padre', error),
      nombre: textoRequerido(input.nombre, 'El nombre', 80, error),
      slug: slugValido(
        input.slug ?? slugificar(input.nombre),
        'El slug',
        error,
      ),
      descripcion: textoLargoOpcional(
        input.descripcion,
        'La descripción',
        500,
        error,
      ),
      orden: enteroEnRango(input.orden ?? 0, 'El orden', 0, 9999, error),
      activa: true,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
    });
  }

  static hydrate(props: CategoriaProps): CategoriaEntity {
    if (props.id === null) {
      throw new CategoriaInvalidaError('La categoría no tiene identificador.');
    }
    return new CategoriaEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarCategoriaProps, fecha: Date): string[] {
    const s: CategoriaProps = { ...this.props };

    if (cambios.padreId !== undefined) {
      s.padreId = idOpcional(cambios.padreId, 'La categoría padre', error);
    }
    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 80, error);
    }
    if (cambios.slug !== undefined) {
      s.slug = slugValido(cambios.slug, 'El slug', error);
    }
    if (cambios.descripcion !== undefined) {
      s.descripcion = textoLargoOpcional(
        cambios.descripcion,
        'La descripción',
        500,
        error,
      );
    }
    if (cambios.orden !== undefined) {
      s.orden = enteroEnRango(cambios.orden, 'El orden', 0, 9999, error);
    }

    const cambiados = (
      ['padreId', 'nombre', 'slug', 'descripcion', 'orden'] as const
    ).filter((campo) => s[campo] !== this.props[campo]);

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

  get activa(): boolean {
    return this.props.activa;
  }

  get padreId(): number | null {
    return this.props.padreId;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): CategoriaProps {
    return {
      ...this.props,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
