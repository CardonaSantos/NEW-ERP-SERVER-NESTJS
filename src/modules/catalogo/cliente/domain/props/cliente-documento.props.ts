import { TipoDocumentoCliente } from '../enums/tipo-documento-cliente.enum';
export type ClienteDocumentoProps = {
  id: number | null;
  tipo: TipoDocumentoCliente;
  numero: string;
  esFiscal: boolean;
};

/** Con `id` se actualiza la fila existente; sin él se crea una nueva. */
export type ClienteDocumentoInput = {
  id?: number | null;
  tipo: TipoDocumentoCliente;
  numero: string;
  esFiscal?: boolean;
};
