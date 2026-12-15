export const CREDENCIALES_SPACES = Symbol('CREDENCIALES_SPACES');

export type CredencialesSpaces = {
  region: string;
  endpoint: string;
  key: string;
  secret: string;
};
