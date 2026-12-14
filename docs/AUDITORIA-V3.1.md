# V3.1 — Visual Experience & QA

## Rama, alcance y estado

Trabajo local en `fixes`, desde `486f177c84f90586e45d21a62ea993b338c90b0d`, SHA inicial de `main` y `origin/main`. La auditoría V3 se conserva intacta. [Matriz de trazabilidad](TRAZABILIDAD-V3.1.md) · [Inventario de fotos](fotografias-v31.json).

Se reprodujeron las tarjetas estáticas, el inicio de Chile con foto pendiente y el precio de partida incorrecto. El catálogo y el hero ahora usan la misma función de precio mínimo. Foie gras A parte de $55.000 CLP y la ficha conserva $95.000 para el entero y $55.000 para el medio lóbulo. Perú sigue en cotización. Se contrastaron los literales de productos, importes de Chile, contactos, porciones, causas y recetas con el ZIP de la clienta. Se conservan 7 productos PE, 10 CL, 5 recetas y el flujo demostrativo.

## Entradas y salidas

| Superficie                     | Disparador y secuencia                                                                                             | Duración y salida                                                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preloader y portada            | Primera visita de sesión, firma entre líneas; titular por líneas y máscara de foto                                 | Firma 390 ms + salida de máscara 350 ms; portada 720–800 ms; teclado descarta la firma.                                                             |
| Hero                           | Entrada de titular y velo fotográfico. Siguiente/anterior, teclado o deslizamiento horizontal cambian la dirección | Velo 650 ms; cambio de foto 460 ms. La foto anterior sale en dirección opuesta y deja de ser interactiva al salir.                                  |
| Selección comercial            | Primera intersección, subida fotográfica con recorte y tres ritmos                                                 | 720 ms, escalonado a 75 y 150 ms. Precios y enlaces visibles.                                                                                       |
| Asesor rápido                  | Primera intersección, plato y anillo se asientan a distinto ritmo. Contador al entrar y al calcular                | 700/860 ms y contador de 480 ms. El asistente completo usa transiciones por paso.                                                                   |
| Recetas                        | Primera intersección, foto lateral y texto desde el lado opuesto. Cambio de receta por selección                   | 800/680 ms. Cambio de texto y foto de 180 ms por fase. Ingredientes y preparación tienen entradas propias.                                          |
| Historia y causas              | Primera intersección, titulares por líneas y foto que se asienta. Causas con desplazamiento corto                  | 550–850 ms. Los contactos se mantienen accesibles.                                                                                                  |
| Catálogo y ficha               | Primera intersección, recorte de la fotografía. Movimiento de resultados al filtrar                                | 520–650 ms, reorganización de 220 ms. La ficha conserva el marco al cambiar de foto.                                                                |
| Navegación, carrito y checkout | Entrada de ruta y menú escalonado. Salidas del menú, carrito y pasos                                               | Entrada de ruta de 450 ms. App Router conserva enlaces e historial, con salida local en superficies persistentes. No hay salida de página completa. |

Con movimiento reducido se omiten las entradas CSS y los desplazamientos decorativos de Motion. Los precios y controles no esperan a la intersección. Se evaluaron Split Text y Count Up de React Bits. Se implementaron equivalentes propios con CSS y Motion, incorporados en `v31.css` y `editorial.tsx`. Esto mantiene titulares semánticos, una cifra accesible y evita instalar GSAP u otra dependencia. [React Bits](https://reactbits.dev/).

## Evidencias y QA

Resultado final de Playwright: 10 de 10, sin pruebas fallidas, omitidas ni intermitentes. El resultado está en `v31-evidence/playwright.json`. Un recorrido adicional en Chrome sobre el export comprobó los tres precios del caviar chileno, los cuatro formatos peruanos sin precio, Torchon por cotizar, el rechazo de unidades fraccionarias, el carrito lateral, el foco al avanzar y retroceder en checkout y el menú móvil. Guardó capturas de estos últimos flujos y `verification-extra.txt`.

Las capturas están en la carpeta hermana `v31-evidence`. `before/` guarda las 41 rutas en dos anchos. `after/` guarda 22 superficies a 390 y 1440 px y 16 fotogramas de las coreografías. `local-photos/` contiene las dos homes con fotos suministradas en móvil y escritorio y es de uso local.

El barrido automatizado comprobó 41 rutas HTML, 328 visitas a 320, 375, 390, 430, 768, 1024, 1440 y 1920 px y ocho diapositivas del export público. `report.json` registra los problemas, la inspección de archivos y las muestras temporales de CSS. Node 22.15.0, Chrome y Playwright. El clon aislado completó `npm ci`, compilación y tipado con `VERCEL=1`. Se revisó el árbol de `out/` para verificar que excluye las referencias y fotos privadas. Quedan pendientes Safari en iPhone y lector de pantalla.

La primera ronda reveló dos diapositivas accesibles durante una salida y diferencias de hidratación con movimiento reducido. Se corrigieron antes del barrido final. La suite comprueba también precios, persistencia por mercado, cotización, contexto del asesor, historial, foco y navegación.

### Rendimiento de laboratorio

En Chrome móvil emulado, 390 × 844, CPU ×4, 100 ms de latencia y 200 kB/s de bajada, tres corridas por home desde el export servido en localhost: Perú LCP 3,224–3,228 s; Chile 3,076–3,112 s. CLS máximo 0,00136. Event Timing del clic del carrusel registró 16 ms en cinco corridas y ninguna entrada sobre el umbral en la sexta. Es una muestra de interacción de laboratorio, no INP de campo. LCP queda por encima del objetivo de 2,5 s. Repetir las mediciones en un Preview, con especial atención al recurso inicial y a las fuentes.

## Fotos y Vercel

GitHub reporta el repositorio como público. Las fotos suministradas se procesan para revisión local. El export reproducible arranca con imágenes de categoría ilustrativas heredadas, optimizadas a WebP, y usa una composición tipográfica si una ficha o receta carece de foto autorizada. Para publicar las fotos de la clienta, confirmar el manifiesto por activo y su uso editorial o comercial. La cobertura fotográfica completa sigue pendiente de esa autorización.

La CLI de Vercel informó que no hay sesión activa. No se publicó Preview ni se subió la rama mientras no se pueda verificar el acceso. Para continuar, usar un proyecto V3 independiente con Next.js, Node 22, `npm ci` y `npm run build`, conectar el repositorio y disparar Preview de `fixes` con acceso confirmado. Mantener `LP_LOCAL_PHOTOS` desactivada y construir desde un checkout limpio. Validar la URL y la cobertura fotográfica antes de invitar a la clienta; la promoción y la integración en `main` requieren aprobación. [Entornos de Vercel](https://vercel.com/docs/deployments/environments).
