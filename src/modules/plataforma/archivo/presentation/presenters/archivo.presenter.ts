import { ArchivoDescrito } from '../../public/archivo.facade.port';
import { ArchivoResponseDto } from '../dto/archivo.dto';

export class ArchivoPresenter {
  static detalle(a: ArchivoDescrito): ArchivoResponseDto {
    return { ...a, creadoEn: a.creadoEn.toISOString() };
  }
}
