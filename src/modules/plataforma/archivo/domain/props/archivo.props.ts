export type ArchivoProps = {
  id: string;
  clave: string;
  bucket: string;
  nombreOriginal: string;
  mimeType: string;
  tamanoBytes: number;
  sha256: string;
  ancho: number | null;
  alto: number | null;
  subidoPorId: number | null;
  creadoEn: Date;
  eliminadoEn: Date | null;
};

export type VarianteArchivoProps = {
  ancho: number;
  alto: number;
  clave: string;
  mimeType: string;
  tamanoBytes: number;
};

export type ArchivoConVariantes = ArchivoProps & {
  variantes: VarianteArchivoProps[];
};
