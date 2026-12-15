import {
  enteroOpcional,
  enumValido,
  idOpcional,
  idRequerido,
  slugOpcional,
  textoLargoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { TipoProducto } from '../enums/tipo-producto.enum';
import { ProductoInvalidoError } from '../errors/producto.errors';
import {
  ActualizarProductoProps,
  CrearProductoProps,
  ProductoProps,
} from '../props/producto.props';

const error = (mensaje: string) => new ProductoInvalidoError(mensaje);

/** Reglas que cruzan varios campos (la BD las repite con CHECK). */
function validarReglas(p: ProductoProps): ProductoProps {
  if (p.tipo !== TipoProducto.BIEN && (p.manejaSerie || p.manejaLote)) {
    throw error('Un servicio o un kit no maneja series ni lotes.');
  }
  if (!p.seVende && !p.seCompra) {
    throw error('El producto debe poder venderse o comprarse.');
  }
  return p;
}

export class ProductoEntity {
  private constructor(private props: ProductoProps) {}

  static create(input: CrearProductoProps, ahora: Date): ProductoEntity {
    return new ProductoEntity(
      validarReglas({
        id: null,
        nombre: textoRequerido(input.nombre, 'El nombre', 200, error),
        descripcion: textoLargoOpcional(
          input.descripcion,
          'La descripción',
          2000,
          error,
        ),
        tipo: enumValido(
          input.tipo ?? TipoProducto.BIEN,
          TipoProducto,
          'El tipo',
          error,
        ),
        categoriaId: idRequerido(input.categoriaId, 'La categoría', error),
        marcaId: idOpcional(input.marcaId, 'La marca', error),
        unidadBaseId: idRequerido(input.unidadBaseId, 'La unidad base', error),
        manejaSerie: input.manejaSerie ?? false,
        manejaLote: input.manejaLote ?? false,
        seVende: input.seVende ?? true,
        seCompra: input.seCompra ?? true,
        garantiaDias: enteroOpcional(
          input.garantiaDias,
          'La garantía',
          0,
          3650,
          error,
        ),
        exentoIva: input.exentoIva ?? false,
        slug: slugOpcional(input.slug, 'El slug', error),
        activo: true,
        desactivadoEn: null,
        creadoPorId: input.creadoPorId ?? null,
        creadoEn: new Date(ahora),
        actualizadoEn: new Date(ahora),
      }),
    );
  }

  static hydrate(props: ProductoProps): ProductoEntity {
    if (props.id === null) {
      throw new ProductoInvalidoError('El producto no tiene identificador.');
    }
    return new ProductoEntity({ ...props });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarProductoProps, fecha: Date): string[] {
    const s: ProductoProps = { ...this.props };

    if (cambios.nombre !== undefined) {
      s.nombre = textoRequerido(cambios.nombre, 'El nombre', 200, error);
    }
    if (cambios.descripcion !== undefined) {
      s.descripcion = textoLargoOpcional(
        cambios.descripcion,
        'La descripción',
        2000,
        error,
      );
    }
    if (cambios.tipo !== undefined) {
      s.tipo = enumValido(cambios.tipo, TipoProducto, 'El tipo', error);
    }
    if (cambios.categoriaId !== undefined) {
      s.categoriaId = idRequerido(cambios.categoriaId, 'La categoría', error);
    }
    if (cambios.marcaId !== undefined) {
      s.marcaId = idOpcional(cambios.marcaId, 'La marca', error);
    }
    if (cambios.unidadBaseId !== undefined) {
      s.unidadBaseId = idRequerido(
        cambios.unidadBaseId,
        'La unidad base',
        error,
      );
    }
    if (cambios.manejaSerie !== undefined) {
      s.manejaSerie = cambios.manejaSerie;
    }
    if (cambios.manejaLote !== undefined) {
      s.manejaLote = cambios.manejaLote;
    }
    if (cambios.seVende !== undefined) {
      s.seVende = cambios.seVende;
    }
    if (cambios.seCompra !== undefined) {
      s.seCompra = cambios.seCompra;
    }
    if (cambios.garantiaDias !== undefined) {
      s.garantiaDias = enteroOpcional(
        cambios.garantiaDias,
        'La garantía',
        0,
        3650,
        error,
      );
    }
    if (cambios.exentoIva !== undefined) {
      s.exentoIva = cambios.exentoIva;
    }
    if (cambios.slug !== undefined) {
      s.slug = slugOpcional(cambios.slug, 'El slug', error);
    }

    validarReglas(s);

    const cambiados = (
      [
        'nombre',
        'descripcion',
        'tipo',
        'categoriaId',
        'marcaId',
        'unidadBaseId',
        'manejaSerie',
        'manejaLote',
        'seVende',
        'seCompra',
        'garantiaDias',
        'exentoIva',
        'slug',
      ] as const
    ).filter((campo) => s[campo] !== this.props[campo]);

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
      desactivadoEn: null,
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
      desactivadoEn: new Date(fecha),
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

  toPrimitives(): ProductoProps {
    return {
      ...this.props,
      desactivadoEn: this.props.desactivadoEn
        ? new Date(this.props.desactivadoEn)
        : null,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
    };
  }
}
