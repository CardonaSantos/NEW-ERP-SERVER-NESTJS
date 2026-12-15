import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';

import {
  ACCESO_TTL_SEGUNDOS,
  ClaimsAcceso,
} from 'src/common/autorizacion/token-acceso';

import { TokensPort } from '../../application/ports/tokens.port';

/** JWT HS256 con el JwtModule global (src/common/autorizacion). */
@Injectable()
export class TokensJwtAdapter implements TokensPort {
  constructor(private readonly jwt: JwtService) {}

  async firmarAcceso(claims: ClaimsAcceso) {
    return {
      token: await this.jwt.signAsync({ ...claims }),
      expiraEnSegundos: ACCESO_TTL_SEGUNDOS,
    };
  }

  generarOpaco(): string {
    return randomBytes(32).toString('base64url');
  }

  hash(valor: string): string {
    return createHash('sha256').update(valor).digest('hex');
  }
}
