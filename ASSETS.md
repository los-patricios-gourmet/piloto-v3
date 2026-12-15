# Recursos visuales V3

En `fixes`, el [inventario por fotografía](docs/fotografias-v31.json) registra origen, licencia, correspondencia y destino. El export de revisión usa derivados WebP de las imágenes ilustrativas ya versionadas. Los originales suministrados se prueban en local mientras se confirma su publicación.

| Grupo                    | Recursos del ZIP                                                                                                                 | Uso                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Identidad                | logo-los-patricios, logo-firma-los-patricios                                                                                     | Logotipo de cabecera, portada y preloader. Firma disponible como referencia corporativa.                                    |
| Producto y presentación  | caviar-lata, caviar-perlas, foie-entero, foie, magret, pato-entero, torchon, piernitas de pollo (piernas-pollo), trufa-congelada | Fichas y catálogo cuando la imagen corresponde. Algunas imágenes son ilustrativas según el prototipo.                       |
| Referencias de categoría | wagyu, angus, trufa, magret-dorado, pollo                                                                                        | Referencias visuales, sin inferir corte, origen ni grado.                                                                   |
| Preparación y editorial  | magret-plato, confit-plato, confit-mesa, torchon-mesa, trufa-pasta, chica-caviar, persona-degustando, plato                      | Carrusel, recetas y presentaciones de servicio.                                                                             |
| Accesorios               | cucharitas-nacar, abridor-dorado-uraqi                                                                                           | Galería de accesorios. En la fuente: cucharita de THOR con recorte de Saibo, CC BY 2.0, y abridor como referencia de Uraqi. |

El ZIP contiene también caviar.jpg y confit.jpg como referencias alternativas. Las 18 fotos adicionales incluyen 14 contenidos distintos por hash. Se conservan como referencias sin asignar: no hay licencia ni asociación comercial confirmada para cada una.

Las 28 imágenes del ZIP se convierten localmente a WebP con variantes de hasta 1500 y 640 px (logos sin variante reducida). Esos derivados están ignorados por Git y Vercel. Son para revisión local autorizada. Las versiones remotas usan el logo de marca conservado del piloto y fotografías ilustrativas heredadas cuando corresponden; los demás espacios indican que la fotografía está pendiente. Confirmar derecho de publicación, créditos y correspondencia comercial antes de publicar cada fotografía original.

Referencia de la cucharita: [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Caviar_spoon_black.jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). El ajuste web aplica compresión y redimensionado. [Referencia comercial del abridor Uraqi](https://caviaruraqi.cl/collections/productos-uraqui/products/accesorios-uraqi).

## Fotografía V3.2

`src/data/approved-photos.json` es el registro de recursos autorizados. Cada alta incluye el identificador, origen, referencia de autorización, permiso, SHA-256, dimensiones, contextos, encuadre y asociaciones. El permiso `public-repository` admite derivados WebP en `public/approved-media/`. El permiso `public-website` utiliza una URL HTTPS desde un alojamiento cuyo acceso y licencia permitan servir la imagen al público. Los originales y los derivados de revisión se guardan fuera de `public` y fuera de Git. El manifiesto vacío indica que la autorización verificable está pendiente.

El build valida el registro, el hash del recurso principal local y la exclusión de `public/client-local`. El modelo y el gestor distinguen las ilustraciones heredadas y los originales aprobados. La proporción comercial de catálogo es 4:3 y el producto vertical puede mostrarse completo con `contain`.
