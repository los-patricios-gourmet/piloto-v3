# Los Patricios Gourmet · Piloto V3

Frontend gastronómico multimercado para Perú y Chile. Incluye catálogo, fichas, recetas, asesor de porciones, carrito, checkout de demostración e información corporativa. Los precios de Chile provienen del material comercial aportado y su vigencia debe confirmarse. En Perú se muestran opciones de consulta.

## Ejecutar

```powershell
npm ci
npm run dev
```

Abre http://localhost:3000. Para revisar con las fotografías de la clienta, desde este proyecto:

```powershell
node scripts/import-reference.mjs
$env:LP_LOCAL_PHOTOS = "1"
npm run dev
```

El script utiliza la carpeta extraída en el directorio padre y crea derivados WebP locales. Los originales permanecen en su ubicación. Para probar el resultado de producción usa `npm run build` y `node serve.mjs`. Consulta [arquitectura y trazabilidad](docs/V3.md) y [recursos visuales](ASSETS.md).

`npm test` usa Chrome instalado. `npm run typecheck` y `npm run format:check` verifican tipos y formato. La integración con GitHub y Vercel debe hacerse en un proyecto independiente con acceso controlado.
