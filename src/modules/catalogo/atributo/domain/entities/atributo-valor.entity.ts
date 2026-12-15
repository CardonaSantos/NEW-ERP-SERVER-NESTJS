import {
  colorOpcional,
  enteroEnRango,
  idOpcional,
  textoRequerido,
} from 'src/common/hexagonal/texto';

import { AtributoValorInvalidoError } from '../errors/atributo-valor.errors';
import {
  AtributoValorInput,
  AtributoValorProps,
} from '../props/atributo-valor.props';

const error = (mensaje: string) => new AtributoValorInvalidoError(mensaje);

/** Valor de un atributo (M, Negro, 5 galones). */
export class AtributoValorEntity {
  private constructor(private readonly props: AtributoValorProps) {}

  static create(input: AtributoValorInput): AtributoValorEntity {
    const props: AtributoValorProps = {
      id: idOpcional(input.id, 'El identificador', error),
      valor: textoRequerido(input.valor, 'El valor', 60, error),
      codigoColor: colorOpcional(
        input.codigoColor,
        'El código de color',
        error,
      ),
      orden: enteroEnRango(input.orden ?? 0, 'El orden', 0, 9999, error),
      activo: input.activo ?? true,
    };
    return new AtributoValorEntity(props);
  }

  get id(): number | null {
    return this.props.id;
  }

  toPrimitives(): AtributoValorProps {
    return { ...this.props };
  }
}
