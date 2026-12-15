import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';
import { validarOrigen } from './common/http/origenes-permitidos';

const port = process.env.PORT || 3000;

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Cabeceras de seguridad nativas de Nest 12. Antes de listen().
  app.useSecurityHeaders();

  // Un proxy delante: sin esto req.ip es la IP del proxy y el throttling
  // trataría a todos los clientes como uno solo.
  app.set('trust proxy', 1);

  // 'extended' (qs): entiende arreglos `a[]=1&a[]=2` y objetos anidados.
  app.set('query parser', 'extended');

  app.setGlobalPrefix('api');

  app.enableCors({
    origin: validarOrigen,
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'X-Request-ID',
      'X-Autorizacion',
    ],
    optionsSuccessStatus: 204,
  });

  await app.listen(port);
}

bootstrap();
