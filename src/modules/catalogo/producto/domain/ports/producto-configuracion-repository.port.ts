import {
  AtributoDelProducto,
  ImagenDeProducto,
  Componente,
  UnidadAlterna,
  ValorDeVariante,
} from '../policies/configuracion-producto.policy';

export const PRODUCTO_CONFIGURACION_REPOSITORY = Symbol(
  'PRODUCTO_CONFIGURACION_REPOSITORY',
);

export type ValorParaMatriz = {
  id: number;
  atributoId: number;
  valor: string;
};

/**
 * Lo que cuelga del producto: etiquetas, unidades alternas, atributos,
 * componentes de kit y los valores de cada variante. Cada `reemplazar…`
 * deja exactamente el conjunto recibido.
 *
 * Todas lanzan INVALIDO si algo indicado no existe.
 */
export interface ProductoConfiguracionRepositoryPort {
  reemplazarEtiquetas(productoId: number, etiquetaIds: number[]): Promise<void>;

  reemplazarUnidades(productoId: number, items: UnidadAlterna[]): Promise<void>;

  reemplazarAtributos(
    productoId: number,
    items: AtributoDelProducto[],
  ): Promise<void>;

  reemplazarComponentes(productoId: number, items: Componente[]): Promise<void>;

  reemplazarValoresVariante(
    varianteId: number,
    items: ValorDeVariante[],
  ): Promise<void>;

  reemplazarImagenes(
    productoId: number,
    items: ImagenDeProducto[],
  ): Promise<void>;

  /** Archivos que hoy forman la galería del producto. */
  archivoIdsDeImagenes(productoId: number): Promise<string[]>;

  atributoIdsDelProducto(productoId: number): Promise<number[]>;

  /** Atributos del producto que alguna de sus variantes ya usa. */
  atributoIdsUsadosPorVariantes(productoId: number): Promise<number[]>;

  varianteIdsDelProducto(productoId: number): Promise<number[]>;

  /** Combinaciones de valores que ya tiene alguna variante (ver `llaveDeCombinacion`). */
  combinacionesExistentes(productoId: number): Promise<string[]>;

  /** Valores activos de atributos activos, para armar nombres y SKU. */
  valoresParaMatriz(valorIds: number[]): Promise<ValorParaMatriz[]>;

  skuPredeterminadoDe(productoId: number): Promise<string | null>;

  /** Copia etiquetas, unidades, atributos y componentes de un producto a otro. */
  copiarConfiguracion(origenId: number, destinoId: number): Promise<void>;
}
