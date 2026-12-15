import { Module } from '@nestjs/common';

import { EtiquetaModule } from './etiqueta/etiqueta.module';
import { GrupoClienteModule } from './grupo-cliente/grupo-cliente.module';
import { MarcaModule } from './marca/marca.module';
import { UnidadModule } from './unidad/unidad.module';

/** Contexto catalogo: productos con variantes, clasificación, clientes y proveedores. */
@Module({
  imports: [EtiquetaModule, GrupoClienteModule, MarcaModule, UnidadModule],
})
export class CatalogoModule {}
