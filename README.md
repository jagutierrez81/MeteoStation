# MeteoStation — MVP 0.1

Primera versión funcional de MeteoStation. Aplicación estática, sin proceso de compilación ni dependencias externas.

## Incluye
- Cinco ubicaciones: Vielha, Arròs, Baqueira-Beret, Torrelodones y Luarca (Valdés).
- Condiciones actuales y previsión horaria de 24 horas.
- Temperatura, sensación térmica, humedad, viento, rachas, lluvia, nieve y probabilidad de precipitación.
- Tratamiento visual específico para ubicaciones de montaña.
- Accesos a avisos oficiales de AEMET y webcams/portales turísticos.
- Diseño adaptable a iPad, iPhone y Mac.
- JavaScript ES5 y XMLHttpRequest para ampliar la compatibilidad con Safari antiguo.

## Fuente meteorológica
Open-Meteo Forecast API: https://open-meteo.com/en/docs  
La API ofrece acceso sin clave para uso no comercial. Debe mantenerse la atribución y revisarse la licencia/condiciones antes de cualquier uso comercial.

## Avisos AEMET
Esta versión abre las páginas oficiales de avisos de AEMET por ámbito. No interpreta todavía los mensajes CAP/RSS dentro de la aplicación. La integración directa desde GitHub Pages requiere comprobar CORS o incorporar un pequeño proxy; no se debe presentar un fallo de lectura del feed como ausencia de avisos.

Información oficial de feeds: https://www.aemet.es/es/rss_info/avisos/esp

## Ejecutar
1. Descomprime el ZIP.
2. Abre `index.html` en Safari o sirve la carpeta con cualquier servidor estático local.
3. Necesita conexión a Internet para consultar Open-Meteo.

## Publicar en GitHub Pages
1. Crea un repositorio público, por ejemplo `MeteoStation`.
2. Sube `index.html`, `assets/` y `README.md` a la raíz de la rama principal.
3. En GitHub: Settings → Pages → Deploy from a branch → `main` → `/ (root)`.
4. Guarda y espera a que GitHub Pages publique la web.

## Compatibilidad
El código evita módulos, `fetch`, optional chaining, async/await, clases y dependencias modernas. Se ha escrito pensando en Safari 12.5.8; aun así, hay que probarlo en el iPad físico antes de dar por validada la versión.

## Limitaciones conocidas de 0.1
- Los avisos AEMET son enlaces oficiales, no una lectura integrada de alertas activas.
- Las webcams son accesos externos; todavía no se incrustan imágenes.
- Baqueira usa una coordenada y altitud de referencia, no un pronóstico por cada cota.
- No hay almacenamiento offline ni notificaciones push.
- La previsión depende de la disponibilidad y resolución de los modelos de Open-Meteo.

## Estructura
```text
MeteoStation/
├── index.html
├── README.md
└── assets/
    ├── app.js
    └── styles.css
```

## Siguiente versión propuesta
Validar primero esta interfaz y la carga de datos en el iPad Air A1474. Después, priorizar integración de alertas CAP de AEMET y webcams específicas de Baqueira/Val d'Aran.
