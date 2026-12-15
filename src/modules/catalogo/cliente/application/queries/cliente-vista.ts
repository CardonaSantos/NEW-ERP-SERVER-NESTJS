import { ArchivoVista } from '../../../archivo-vista';
import { ClienteArchivoLectura, ClienteDetalle } from './cliente.read-model';

export type ClienteArchivoVista = ClienteArchivoLectura & {
  archivo: ArchivoVista | null;
};

export type ClienteDetalleVista = Omit<ClienteDetalle, 'archivos'> & {
  archivos: ClienteArchivoVista[];
};
