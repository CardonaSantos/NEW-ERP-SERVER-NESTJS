# Esquema de Catálogo (productos, clasificación, clientes y proveedores)

Diseño aprobado por el dueño el 15-dic-2026. Fuente: `prisma/schema/catalogo.prisma`,
migración aditiva `20261216000000_catalogo_inicial`. Los maestros son de la empresa: ninguna
tabla lleva `sucursalId`.

| Sección | Tablas |
|---|---|
| Clasificación y unidades | Marca, Categoria (árbol), Etiqueta, ProductoEtiqueta, Atributo, AtributoValor, UnidadMedida, ProductoUnidad |
| Productos y variantes | Producto, ProductoVariante, VarianteCodigo, ProductoAtributo, VarianteAtributoValor, ProductoImagen, ProductoComponente |
| Clientes | GrupoCliente, Cliente, ClienteDocumento, ClienteContacto, ClienteDireccion, ClienteArchivo |
| Proveedores | Proveedor, ProveedorContacto, ProveedorVariante, ProveedorArchivo, ProveedorCuentaBancaria |

## Decisiones

- **Producto con variantes.** El producto es la ficha comercial; la variante es lo que se vende y se
  cuenta (SKU, códigos de barras). Precio, stock, reservas, líneas de venta y kardex apuntarán a la
  variante, nunca al producto. Un producto sin opciones tiene una sola variante predeterminada.
- **Fuera de Catálogo:** precio base, mínimo y costo (Precios); existencias, series y lotes
  (Inventario; el producto solo marca `manejaSerie` y `manejaLote`); límite de crédito (Créditos);
  ficha web y SEO (Canales).
- **Cliente:** persona individual o jurídica, agente retenedor de IVA, documentos NIT, DPI (CUI) o
  extranjero en `ClienteDocumento` (único por tipo y número). Sin documento fiscal se factura como
  consumidor final.
- **Proveedor:** el local lleva NIT; el extranjero lleva país e identificación tributaria externa y
  no lleva NIT. Afiliación IVA y régimen ISR reutilizan los catálogos de Plataforma.
- **Producto:** `seVende` y `seCompra` (un insumo se compra pero no sale en el POS); `exentoIva` para
  la línea del DTE.
- Fotos y adjuntos reutilizan `Archivo` (el binario vive en el bucket).

## Restricciones en la BD (sin lógica de negocio)

- Índices únicos parciales: una variante predeterminada y una imagen principal por producto; un
  documento fiscal por cliente; un contacto, dirección o cuenta principal por cliente o proveedor;
  un proveedor principal por variante; nombre único de categoría también entre raíces.
- `CHECK`: servicio y kit sin serie ni lote; `seVende` o `seCompra`; medidas, factores y cantidades
  positivos; `#RRGGBB`; coordenadas válidas; formato de DPI (13 dígitos), NIT y documento extranjero;
  proveedor local o extranjero; fecha de desactivación coherente con `activo`.
- `VarianteAtributoValor` apunta a (valor, atributo): el valor siempre es del atributo de su columna.

## Reglas que viven en los casos de uso

La variante de una imagen pertenece al mismo producto; los atributos de una variante son los del
producto; los ciclos del árbol de categorías; un kit no se contiene a sí mismo; la unidad alterna
no repite la unidad base.

## Qué expone la API en esta etapa

- **Catálogos simples:** unidades, marcas, etiquetas (se pueden eliminar) y grupos de cliente.
- **Categorías:** el padre debe existir y estar activo, sin ciclos; no se desactiva con hijas activas;
  `GET catalogo/categorias/arbol` devuelve el árbol y el listado filtra por `padreId` o `raiz`.
- **Atributos** con sus valores (`PUT catalogo/atributos/:id/valores`).
- **Productos:** nacen con su variante predeterminada (SKU propio o `P` + id de seis cifras) y sus
  códigos de barras. Filtros por categoría, marca y tipo; la búsqueda mira nombre, SKU y códigos.
  Variantes con `POST/PATCH catalogo/productos/:id/variantes`; los códigos de una variante se
  reemplazan en bloque. Valida categoría, marca y unidad por las fachadas de cada submódulo.
- **Clientes y proveedores** con contactos, direcciones, documentos y cuentas (`PUT` que reemplaza la
  lista: filas con `id` se actualizan, sin `id` se crean, las ausentes se quitan). El detalle trae
  todas sus listas.

- **Fotos y adjuntos** (los binarios los sube la UI con `POST /api/archivos`, que devuelve el `id`):
  `PUT catalogo/productos/:id/imagenes` (galería ordenada, una principal, imagen opcional por
  variante), `PUT catalogo/categorias/:id/imagen` (`archivoId` o `null`) y
  `PUT catalogo/{clientes|proveedores}/:id/archivos` (lista completa de adjuntos con tipo y
  descripción). Los detalles devuelven cada archivo con su URL y miniatura; las tablas de productos
  y categorías traen `imagenPrincipal` / `imagen`. Al quitar un archivo que ya nada usa, se elimina
  del bucket.

**Fuera de alcance:** importación masiva desde Excel y consulta de NIT en la SAT.
