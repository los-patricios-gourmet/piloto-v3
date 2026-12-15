# Los Patricios Gourmet · Piloto V3.2

La rama `fixes` contiene la V3.2 del frontend de tienda y administración para Perú y Chile. Los precios chilenos provienen del material suministrado y están sujetos a confirmación. Los importes peruanos se conservan como cotización hasta que se definan.

## Ejecutar

```powershell
npm ci
npm run dev
```

Abre `http://localhost:3000` o el puerto que indique Next. La administración está en `/admin-demo`. Los cambios demostrativos se guardan por mercado en el navegador.

Para revisar la exportación estática, ejecuta `npm run build` y luego `node serve.mjs`. El servidor usa el puerto 4173 por defecto. Las pruebas usan Chrome instalado. Con `LPG_TEST_EXPORT=1`, Playwright comprueba el export ya construido.

Las fotografías aprobadas se cargan desde el manifiesto de recursos. `node scripts/import-reference.mjs` genera derivados para revisión interna fuera de la raíz pública.

## Documentación

- [Auditoría V3.2](docs/AUDITORIA-V3.2.md)
- [Trazabilidad V3.2](docs/TRAZABILIDAD-V3.2.md)
- [Arquitectura administrativa](docs/ADMIN-ARCHITECTURE.md)
- [Recursos visuales](ASSETS.md)
- [Auditoría V3.1](docs/AUDITORIA-V3.1.md)
