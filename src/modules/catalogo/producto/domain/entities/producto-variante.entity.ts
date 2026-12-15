import {
  decimalOpcional,
  enteroEnRango,
  enteroOpcional,
  enumValido,
  idOpcional,
  textoOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { TipoCodigo } from '../enums/tipo-codigo.enum';
import {
  VariantePredeterminadaError,
  VarianteInvalidaError,
} from '../errors/producto-variante.errors';
import {
  ActualizarVarianteProps,
  CodigoEntrada,
  CrearVarianteProps,
  ProductoVarianteProps,
  VarianteCodigoProps,
} from '../props/producto-variante.props';

const error = (mensaje: string) => new VarianteInvalidaError(mensaje);

/** SKU de la predeterminada cuando no se da uno: P + id del producto a 6 cifras. */
export const skuPredeterminado = (productoId: number): string =>
  `P${String(productoId).padStart(6, '0')}`;

const SKU = /^[A-Z0-9][A-Z0-9._/-]{0,49}$/;

function normalizarSku(valor: string): string {
  const limpio = valor.trim().toUpperCase();
  if (!SKU.test(limpio)) {
    throw error(
      'El SKU admite letras, números y . _ / - (hasta 50 caracteres).',
    );
  }
  return limpio;
}

function normalizarCodigos(entradas: CodigoEntrada[]): VarianteCodigoProps[] {
  if (entradas.length > 20) {
    throw error('Una variante admite hasta 20 códigos.');
  }
  const vistos = new Set<string>();
  return entradas.map((e) => {
    const codigo = textoRequerido(e.codigo, 'El código', 64, error)
      .replace(/\s+/g, '')
      .toUpperCase();
    if (vistos.has(codigo)) throw error(`El código ${codigo} está repetido.`);
    vistos.add(codigo);
    return {
      codigo,
      tipo: enumValido(
        e.tipo ?? TipoCodigo.BARRAS,
        TipoCodigo,
        'El tipo de código',
        error,
      ),
      unidadId: idOpcional(e.unidadId, 'La unidad del código', error),
    };
  });
}

const medida = (v: number | null | undefined, campo: string) =>
  decimalOpcional(v, campo, 0.01, 999_999.99, error);

export class ProductoVarianteEntity {
  private constructor(private props: ProductoVarianteProps) {}

  static create(
    input: CrearVarianteProps,
    ahora: Date,
  ): ProductoVarianteEntity {
    const esPredeterminada = input.esPredeterminada ?? false;
    const crudo = input.sku?.trim();
    if (!crudo && !esPredeterminada) {
      throw error('El SKU es obligatorio.');
    }
    return new ProductoVarianteEntity({
      id: null,
      productoId: input.productoId,
      sku: normalizarSku(crudo || skuPredeterminado(input.productoId)),
      nombre: textoOpcional(input.nombre, 'El nombre', 150, error),
      esPredeterminada,
      pesoGramos: enteroOpcional(
        input.pesoGramos,
        'El peso',
        1,
        100_000_000,
        error,
      ),
      largoCm: medida(input.largoCm, 'El largo'),
      anchoCm: medida(input.anchoCm, 'El ancho'),
      altoCm: medida(input.altoCm, 'El alto'),
      orden: enteroEnRango(input.orden ?? 0, 'El orden', 0, 9999, error),
      activa: true,
      desactivadaEn: null,
      creadoEn: new Date(ahora),
      actualizadoEn: new Date(ahora),
      codigos: normalizarCodigos(input.codigos ?? []),
    });
  }

  static hydrate(props: ProductoVarianteProps): ProductoVarianteEntity {
    if (props.id === null) {
      throw error('La variante no tiene identificador.');
    }
    return new ProductoVarianteEntity({
      ...props,
      codigos: props.codigos.map((c) => ({ ...c })),
    });
  }

  /** @returns los campos que cambiaron. */
  actualizar(cambios: ActualizarVarianteProps, fecha: Date): string[] {
    const s: ProductoVarianteProps = { ...this.props };

    if (cambios.sku !== undefined) {
      if (!cambios.sku?.trim()) throw error('El SKU es obligatorio.');
      s.sku = normalizarSku(cambios.sku);
    }
    if (cambios.nombre !== undefined) {
      s.nombre = textoOpcional(cambios.nombre, 'El nombre', 150, error);
    }
    if (cambios.pesoGramos !== undefined) {
      s.pesoGramos = enteroOpcional(
        cambios.pesoGramos,
        'El peso',
        1,
        100_000_000,
        error,
      );
    }
    if (cambios.largoCm !== undefined)
      s.largoCm = medida(cambios.largoCm, 'El largo');
    if (cambios.anchoCm !== undefined)
      s.anchoCm = medida(cambios.anchoCm, 'El ancho');
    if (cambios.altoCm !== undefined)
      s.altoCm = medida(cambios.altoCm, 'El alto');
    if (cambios.orden !== undefined) {
      s.orden = enteroEnRango(cambios.orden, 'El orden', 0, 9999, error);
    }
    if (cambios.codigos !== undefined) {
      s.codigos = normalizarCodigos(cambios.codigos);
    }

    const simples = (
      [
        'sku',
        'nombre',
        'pesoGramos',
        'largoCm',
        'anchoCm',
        'altoCm',
        'orden',
      ] as const
    ).filter((campo) => s[campo] !== this.props[campo]);

    const cambiados: string[] = [...simples];
    if (!mismosCodigos(s.codigos, this.props.codigos))
      cambiados.push('codigos');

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
      desactivadaEn: null,
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  /** @returns false si ya estaba inactiva. */
  desactivar(fecha: Date): boolean {
    if (!this.props.activa) return false;
    if (this.props.esPredeterminada) throw new VariantePredeterminadaError();
    this.props = {
      ...this.props,
      activa: false,
      desactivadaEn: new Date(fecha),
      actualizadoEn: new Date(fecha),
    };
    return true;
  }

  get id(): number | null {
    return this.props.id;
  }

  get productoId(): number {
    return this.props.productoId;
  }

  get actualizadoEn(): Date {
    return new Date(this.props.actualizadoEn);
  }

  toPrimitives(): ProductoVarianteProps {
    return {
      ...this.props,
      desactivadaEn: this.props.desactivadaEn
        ? new Date(this.props.desactivadaEn)
        : null,
      creadoEn: new Date(this.props.creadoEn),
      actualizadoEn: new Date(this.props.actualizadoEn),
      codigos: this.props.codigos.map((c) => ({ ...c })),
    };
  }
}

function mismosCodigos(
  a: VarianteCodigoProps[],
  b: VarianteCodigoProps[],
): boolean {
  if (a.length !== b.length) return false;
  const llave = (c: VarianteCodigoProps) =>
    `${c.codigo}|${c.tipo}|${c.unidadId ?? ''}`;
  const previos = new Set(b.map(llave));
  return a.every((c) => previos.has(llave(c)));
}
