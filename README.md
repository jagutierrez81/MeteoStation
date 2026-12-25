# MeteoStation — MVP 0.4

Primera versión funcional de MeteoStation. Aplicación estática, sin proceso de compilación ni dependencias externas.

## Incluye
- Cinco ubicaciones: Vielha, Arròs, Baqueira-Beret, Torrelodones y Luarca (Valdés).
- Condiciones actuales y previsión horaria de 24 horas.
- Previsión diaria de nieve nueva durante 7 días para Arròs y Baqueira-Beret, con probabilidad de precipitación y rango térmico.
- Temperatura, sensación térmica, humedad, viento, rachas, lluvia, nieve y probabilidad de precipitación.
- Tratamiento visual específico para ubicaciones de montaña.
- Accesos agrupados a webcams de Vielha/Val d’Aran, Arròs (cámaras cercanas), Baqueira, Torrelodones (cámaras cercanas/DGT) y Luarca-Valdés.
- Mapa interactivo Ventusky integrado en la pantalla principal; se recentra automáticamente al seleccionar cualquiera de las localidades existentes, sin añadir botones específicos para el mapa. En Vielha, Arròs y Baqueira-Beret mantiene visibles los tres marcadores del entorno.
- Diseño adaptable a iPad, iPhone y Mac.
- JavaScript ES5 y XMLHttpRequest para ampliar la compatibilidad con Safari antiguo.

## Mapa interactivo Ventusky
El mapa se carga mediante el iframe oficial `https://embed.ventusky.com/`, con la vista inicial centrada en Vielha (capa de viento) y marcadores en Vielha, Arròs y Baqueira-Beret. Al cambiar la localidad desde los botones meteorológicos ya existentes, JavaScript actualiza la posición del iframe y el enlace para abrir esa misma vista en Ventusky. Vielha, Arròs y Baqueira comparten una vista de zona con los tres marcadores; Torrelodones y Luarca centran el mapa en su propia ubicación. El usuario puede cambiar capas y recorrer la línea temporal desde los controles de Ventusky. La integración usa los parámetros documentados por Ventusky para posición, capa y ubicaciones personalizadas: https://my.ventusky.com/guide/howto/how-to-use-embed-iframe-version-of-ventusky/.

Ventusky es una visualización complementaria; no sustituye los valores locales calculados con Open-Meteo. En el iPad antiguo la carga del mapa puede tardar más que el resto de la página y requiere conexión a Internet.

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

## Limitaciones conocidas de 0.4
- Los avisos AEMET son enlaces oficiales, no una lectura integrada de alertas activas.
- Las webcams se abren en sus páginas proveedoras; la disponibilidad de imagen depende de cada operador. No se incrustan para evitar incompatibilidades y bloqueos.
- La nieve nueva es una estimación modelizada en cm y no equivale al espesor acumulado en pistas. Baqueira usa una coordenada y altitud de referencia, no un pronóstico por cada cota.
- El mapa Ventusky depende de un servicio externo y de la compatibilidad del navegador con su iframe; debe probarse en el iPad Air.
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


## Previsión de nieve 0.2
Para Arròs y Baqueira-Beret se muestra `daily.snowfall_sum` de Open-Meteo para los próximos 7 días (cm de nieve nueva modelizada), junto con la probabilidad máxima diaria de precipitación y temperaturas mínima/máxima. No representa espesor de nieve en el suelo ni garantiza que toda precipitación sea nieve.


## Versión 0.4.1 · localidad inicial

La aplicación arranca ahora con **Torrelodones** seleccionado. La previsión meteorológica y el mapa de Ventusky se cargan inicialmente centrados en Torrelodones. Al seleccionar otra localidad, el mapa sigue desplazándose automáticamente a esa zona. En Vielha, Arròs y Baqueira-Beret se conservan los tres marcadores del entorno del Val d’Aran.


## Ajuste de vista 0.4.2
La vista inicial de Torrelodones utiliza el punto 40°34′N, 3°55′W (40.5667, -3.9167) y zoom 9 para mostrar la localidad con mayor detalle al abrir el mapa.
