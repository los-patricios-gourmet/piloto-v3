# Auditoría V3.2

## Comercio y composición

- Historia aplicaba la máscara de entrada con persistencia a elementos en línea en el `h1`. El estilo de bloque solo cubría el `h2` y la cuadrícula permitía mínimos intrínsecos. Se separaron las líneas, se ajustaron tipografía y columnas y el fotograma final elimina el recorte. Solidaridad y contacto se agrupan en una composición editorial con anclas conservadas.
- El catálogo usa un marco uniforme 4:3, un ritmo compacto y ajuste individual. Angus, cuyo derivado local mide 1001 × 1570, se configura para aparecer completo. `photo-frame.ts` mantiene valores por contexto y el panel permite cambiar foco, ajuste y texto alternativo.
- La firma se compone durante 2,8 s una vez por sesión. Incluye líneas, anillos, máscara del logotipo y salida. Funciona con salto manual, teclado y preferencia de movimiento reducido.
- Las rutas internas animan la salida y un lienzo de transición antes de entregar el control al App Router. La llegada usa `usePathname` y el estilo de cada familia de rutas. Se evaluaron las capturas de View Transition y Motion. Se eligieron animaciones CSS para evitar depender del momento de captura del DOM durante la navegación de una exportación estática. Los enlaces modificados, enlaces externos, anclas y recargas conservan su comportamiento convencional. Atrás y adelante conservan el historial y animan la llegada cuando cambia la ruta. [Next.js Link](https://nextjs.org/docs/app/api-reference/components/link) · [MDN View Transition](https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API/Using).
- La administración recupera funciones de V2 y añade formularios, paneles, búsqueda, filtros, paginación, historial, ajustes de catálogo, recetas y contenido. Los indicadores derivan de operaciones registradas y separan PEN y CLP. El checkout puede registrar una operación demo con un cliente ficticio. WhatsApp y correo conservan su función de preparar una solicitud externa.

## Fotografía y despliegue

Se inspeccionaron los inventarios de referencias, el material extraído y las dimensiones de los derivados existentes. La evidencia disponible no acredita la publicación de los originales ni la redistribución de Shutterstock. Los 54 derivados de revisión se conservaron fuera de `public`. El manifiesto aprobado empieza vacío. Cuando se confirme un permiso por activo, el resolver usará el derivado autorizado como predeterminado en desarrollo, build y Vercel. El carrusel incluirá los destacados con una fotografía resuelta. El Preview objetivo con cobertura autorizada sigue pendiente.

La CLI de Vercel respondió `Logged out`. Para verificar el Preview, iniciar sesión con `vercel login` en una cuenta con acceso al proyecto V3, verificar que `main` sea la rama de producción y enlazar `fixes` como Preview tras confirmar los recursos y su distribución. Verificar URL y commit antes de compartir con la clienta. [Entornos de Vercel](https://vercel.com/docs/deployments/environments).

## Verificación y evidencias

- Instalación limpia, tipado, compilación con `VERCEL=1` y verificación de formato ejecutados con Node 22.15.0. Next generó 46 elementos, incluido el icono, y 45 rutas HTML navegables.
- El barrido de Chrome hizo 360 visitas a 320, 375, 390, 430, 768, 1024, 1440 y 1920 px. No registró desbordamientos de página, errores de ejecución ni archivos de revisión en el export. La revisión de capturas motivó un ajuste adicional para que los botones de las tablas queden visibles a 390 px.
- Se comprobaron los once módulos de administración en móvil. Las capturas cubren Historia, solidaridad, footer, hero, catálogo, carrito, dashboard, inventario, pedidos, cotizaciones y gestor de encuadres. La carpeta hermana `v32-evidence` contiene las evidencias y reportes. `private-photo-review` conserva cuatro capturas de uso local con imágenes originales inyectadas solo en el navegador de pruebas.
- El LCP móvil de laboratorio quedó entre 1,88 y 2,32 s en seis visitas a las homes, con Chrome a 390 × 844, CPU ×4, 100 ms de latencia, 200 KiB/s y movimiento reducido. El CLS máximo fue 0,00157. La medición usó el export local con ilustraciones publicables. Falta medir la versión final con las fotos autorizadas.
- La revisión de dispositivo físico con Safari y la validación con lector de pantalla quedan pendientes.

La suite ejecutó los 14 casos de Playwright con resultado individual satisfactorio. Incluye publicación y recarga de fichas de demostración, propagación de encuadres, precios y disponibilidad, registro de pedidos y cotizaciones, persistencia y el botón de movimientos de inventario visible en móvil. El proceso de Playwright en Windows demoró en cerrar después del último caso; la salida de los casos y las capturas sirvieron para verificar cada resultado.
