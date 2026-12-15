import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

import { TipoDocumentoCliente } from '../../domain/enums/tipo-documento-cliente.enum';

export class ClienteDocumentoItemDto {
  /** Id de la fila que ya existe; sin id se crea una nueva. */
  @IsOptional()
  @IsInt()
  @Min(1)
  id?: number;

  /** NIT, CUI (DPI) o EXT (extranjero). */
  @IsEnum(TipoDocumentoCliente)
  tipo!: TipoDocumentoCliente;

  /** Número del documento; el NIT sin guiones. */
  @IsString()
  @MaxLength(30)
  numero!: string;

  /** Documento con el que se factura. */
  @IsOptional()
  @IsBoolean()
  esFiscal?: boolean;
}

export class ReemplazarDocumentosClienteDto {
  /** Lista completa: lo que no venga se elimina. */
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ClienteDocumentoItemDto)
  items!: ClienteDocumentoItemDto[];
}
