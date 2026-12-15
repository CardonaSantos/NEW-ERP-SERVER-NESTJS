import { Module } from '@nestjs/common';

import { AtributoModule } from './atributo/atributo.module';
import { CategoriaModule } from './categoria/categoria.module';
import { ClienteModule } from './cliente/cliente.module';
import { EtiquetaModule } from './etiqueta/etiqueta.module';
import { GrupoClienteModule } from './grupo-cliente/grupo-cliente.module';
import { MarcaModule } from './marca/marca.module';
import { ProductoModule } from './producto/producto.module';
import { ProveedorModule } from './proveedor/proveedor.module';
import { UnidadModule } from './unidad/unidad.module';

/** Contexto catalogo: productos con variantes, clasificación, clientes y proveedores. */
@Module({
  imports: [
    AtributoModule,
    CategoriaModule,
    ClienteModule,
    EtiquetaModule,
    GrupoClienteModule,
    MarcaModule,
    ProductoModule,
    ProveedorModule,
    UnidadModule,
  ],
})
export class CatalogoModule {}
