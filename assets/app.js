/* MeteoStation MVP 0.4
 * Vanilla JavaScript; no build step, frameworks or modern syntax beyond ES5.
 * Weather source: Open-Meteo Forecast API (non-commercial use; attribution required).
 */
(function () {
  "use strict";

  var LOCATIONS = [
    { id:"vielha", name:"Vielha", subtitle:"Val d'Aran · 974 m", lat:42.701, lon:0.795, elevation:974, mountain:true },
    { id:"arros", name:"Arròs", subtitle:"Vall d'Aran · 956 m", lat:42.748, lon:0.794, elevation:956, mountain:true },
    { id:"baqueira", name:"Baqueira-Beret", subtitle:"Estación de esquí · cota 1.500 m", lat:42.697, lon:0.936, elevation:1500, mountain:true },
    { id:"torrelodones", name:"Torrelodones", subtitle:"Comunidad de Madrid", lat:40.5667, lon:-3.9167, elevation:845, mountain:false },
    { id:"luarca", name:"Luarca · Valdés", subtitle:"Asturias · Costa occidental", lat:43.545, lon:-6.535, elevation:20, mountain:false }
  ];
  var selected = 3; // Torrelodones: localidad inicial y lugar de residencia
  var cache = {};
  var busy = false;

  function byId(id) { return document.getElementById(id); }
  function round(value) { return Math.round(value); }
  function weather(code) {
    if (code === 0) return ["☀️","Despejado"];
    if (code === 1) return ["🌤️","Mayormente despejado"];
    if (code === 2) return ["⛅","Parcialmente nuboso"];
    if (code === 3) return ["☁️","Cubierto"];
    if (code === 45 || code === 48) return ["🌫️","Niebla"];
    if (code >= 51 && code <= 57) return ["🌦️","Llovizna"];
    if (code >= 61 && code <= 67) return ["🌧️","Lluvia"];
    if (code >= 71 && code <= 77) return ["❄️","Nieve"];
    if (code >= 80 && code <= 82) return ["🌦️","Chubascos"];
    if (code >= 85 && code <= 86) return ["🌨️","Chubascos de nieve"];
    if (code >= 95) return ["⛈️","Tormenta"];
    return ["🌡️","Condiciones variables"];
  }
  function makeUrl(place) {
    var current = "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m";
    var hourly = "temperature_2m,apparent_temperature,precipitation_probability,precipitation,rain,snowfall,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m";
    var daily = "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,snowfall_sum";
    return "https://api.open-meteo.com/v1/forecast?latitude=" + place.lat +
      "&longitude=" + place.lon + "&elevation=" + place.elevation +
      "&current=" + current + "&hourly=" + hourly + "&daily=" + daily +
      "&forecast_days=7&timezone=Europe%2FMadrid&wind_speed_unit=kmh";
  }
  function request(place, callback) {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", makeUrl(place), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      if (xhr.status >= 200 && xhr.status < 300) {
        try { callback(null, JSON.parse(xhr.responseText)); }
        catch (e) { callback(new Error("No se pudo interpretar la respuesta.")); }
      } else callback(new Error("No se pudieron cargar los datos (" + xhr.status + ")."));
    };
    xhr.onerror = function () { callback(new Error("Error de conexión. Comprueba el acceso a Internet.")); };
    xhr.send();
  }
  function updateVentusky(place) {
    var frame = byId("ventusky-map");
    var openLink = byId("ventusky-open");
    var description = byId("map-description");
    if (!frame) return;
    var zoom = place.mountain ? 9 : (place.id === "torrelodones" ? 9 : 8);
    var mapPosition = place.lat + ";" + place.lon + ";" + zoom;
    var embedUrl = "https://embed.ventusky.com/?p=" + encodeURIComponent(mapPosition) + "&l=wind";
    var publicUrl = "https://www.ventusky.com/?p=" + encodeURIComponent(mapPosition) + "&l=wind";
    if (place.mountain) {
      var pins = "42.701;0.795;dot;Vielha;42.748;0.794;dot;Arros;42.697;0.936;dot;Baqueira-Beret";
      embedUrl += "&pin=" + encodeURIComponent(pins);
      publicUrl += "&pin=" + encodeURIComponent(pins);
      if (description) description.innerHTML = "Vista centrada en " + place.name + ". Los tres puntos del entorno de Baqueira y el Val d’Aran permanecen señalados.";
    } else if (description) {
      description.innerHTML = "Vista centrada en " + place.name + ". Selecciona otra localidad para desplazar el mapa.";
    }
    frame.src = embedUrl;
    if (openLink) openLink.href = publicUrl;
    frame.title = "Mapa meteorológico de Ventusky centrado en " + place.name;
  }
  function renderTabs() {
    var html = "", i;
    for (i = 0; i < LOCATIONS.length; i++) {
      html += '<button type="button" class="location-tab' + (i === selected ? ' active' : '') +
        '" data-index="' + i + '">' + LOCATIONS[i].name + '</button>';
    }
    byId("location-tabs").innerHTML = html;
    var buttons = byId("location-tabs").getElementsByTagName("button");
    for (i = 0; i < buttons.length; i++) {
      buttons[i].onclick = function () {
        selected = parseInt(this.getAttribute("data-index"), 10);
        renderTabs();
        updateVentusky(LOCATIONS[selected]);
        showSelected();
      };
    }
  }
  function fmtTime(value) {
    return value && value.length >= 16 ? value.substring(11,16) : "--:--";
  }
  function fmt(value, suffix) {
    return value === null || typeof value === "undefined" ? "—" : round(value) + suffix;
  }
  function render(place, data) {
    var c = data.current, w = weather(c.weather_code), h = data.hourly;
    var html = '<div class="weather-top"><div><h2 class="place-name">' + place.name +
      '</h2><div class="place-sub">' + place.subtitle + '</div></div><div class="current"><div class="current-temp">' +
      w[0] + ' ' + round(c.temperature_2m) + '°</div><div class="current-desc">' + w[1] +
      ' · Sensación ' + round(c.apparent_temperature) + '°</div></div></div>';
    html += '<div class="metrics">' +
      metric("Viento", fmt(c.wind_speed_10m," km/h")) +
      metric("Rachas", fmt(c.wind_gusts_10m," km/h")) +
      metric("Lluvia", fmt(c.precipitation," mm")) +
      metric("Nieve", fmt(c.snowfall," cm")) +
      metric("Humedad", fmt(c.relative_humidity_2m,"%")) +
      metric("Dirección", direction(c.wind_direction_10m)) +
      '</div>';
    html += '<div class="hourly-head"><h3>Previsión por horas</h3><span>Próximas 24 horas</span></div><div class="hourly-list">';
    var start = 0, now = new Date();
    for (var i = 0; i < h.time.length; i++) {
      if (new Date(h.time[i]).getTime() >= now.getTime() - 3600000) { start = i; break; }
    }
    for (var j = start; j < Math.min(start + 24, h.time.length); j++) {
      var hw = weather(h.weather_code[j]);
      html += '<div class="hour"><div class="hour-time">' + fmtTime(h.time[j]) +
        '</div><div class="hour-icon">' + hw[0] + '</div><div class="hour-temp">' +
        round(h.temperature_2m[j]) + '°</div><div class="hour-rain">💧 ' +
        (h.precipitation_probability[j] === null ? "—" : round(h.precipitation_probability[j]) + "%") +
        '</div></div>';
    }
    html += '</div>';
    if (place.id === "arros" || place.id === "baqueira") {
      var d = data.daily;
      html += '<div class="snow-forecast"><div class="hourly-head"><h3>Previsión de nevadas</h3><span>Próximos 7 días · cm de nieve nueva</span></div>';
      html += '<div class="snow-days">';
      for (var k = 0; k < d.time.length; k++) {
        var dayLabel = d.time[k].substring(8,10) + '/' + d.time[k].substring(5,7);
        var snowAmount = d.snowfall_sum[k] === null ? "—" : Number(d.snowfall_sum[k]).toFixed(1).replace(".", ",");
        var snowChance = d.precipitation_probability_max[k] === null ? "—" : round(d.precipitation_probability_max[k]) + "%";
        var snowIcon = d.snowfall_sum[k] > 0 ? "❄️" : "☁️";
        html += '<div class="snow-day"><div class="snow-date">' + dayLabel + '</div><div class="snow-icon">' + snowIcon +
          '</div><div class="snow-amount">' + snowAmount + ' <small>cm</small></div><div class="snow-chance">Prob. precip. ' + snowChance +
          '</div><div class="snow-range">' + round(d.temperature_2m_min[k]) + '° / ' + round(d.temperature_2m_max[k]) + '°</div></div>';
      }
      html += '</div><p class="snow-disclaimer">Estimación del modelo meteorológico. La precipitación prevista no siempre cae en forma de nieve: depende de la temperatura y de la cota. Los valores son nieve nueva modelizada, no espesor acumulado en pistas.</p></div>';
    }
    if (place.mountain) {
      html += '<div class="mountain-note"><strong>Entorno de montaña</strong> · Datos modelizados para la altitud de referencia (' +
        place.elevation + ' m). En Baqueira, las condiciones pueden variar notablemente entre cotas y orientaciones; contrasta siempre con el parte oficial de la estación.</div>';
    }
    byId("weather-panel").innerHTML = html;
    byId("updated").innerHTML = "Actualizado: " + fmtTime(c.time);
  }
  function metric(label, value) {
    return '<div class="metric"><div class="metric-label">' + label + '</div><div class="metric-value">' + value + '</div></div>';
  }
  function direction(deg) {
    if (deg === null || typeof deg === "undefined") return "—";
    var dirs = ["N","NE","E","SE","S","SO","O","NO"];
    return dirs[Math.round(deg / 45) % 8] + " · " + round(deg) + "°";
  }
  function showSelected(force) {
    var place = LOCATIONS[selected];
    if (cache[place.id] && !force) { render(place, cache[place.id]); return; }
    byId("weather-panel").innerHTML = '<div class="loading">Cargando previsión de ' + place.name + '…</div>';
    request(place, function (err, data) {
      if (err) {
        byId("weather-panel").innerHTML = '<div class="error">' + err.message +
          '<br><br><button class="location-tab" id="retry">Volver a intentar</button></div>';
        byId("retry").onclick = function () { showSelected(true); };
        return;
      }
      cache[place.id] = data;
      if (place.id === LOCATIONS[selected].id) render(place, data);
    });
  }
  function renderLinks() {
    var alerts = [
      '<a href="https://www.aemet.es/es/eltiempo/prediccion/avisos?w=hoy" target="_blank" rel="noopener">Valle de Arán · Lleida ↗</a>',
      '<a href="https://www.aemet.es/es/eltiempo/prediccion/avisos?w=hoy" target="_blank" rel="noopener">Comunidad de Madrid ↗</a>',
      '<a href="https://www.aemet.es/es/eltiempo/prediccion/avisos?w=hoy" target="_blank" rel="noopener">Asturias ↗</a>'
    ];
    byId("alert-links").innerHTML = alerts.join("");
    byId("webcam-links").innerHTML =
      '<div class="webcam-group"><strong>Vielha y Val d’Aran</strong>' +
      '<a href="https://meteoaran.com/es/webcams" target="_blank" rel="noopener">MeteoAran · cámaras del valle ↗</a>' +
      '<a href="https://app.projecte4estacions.com/zona/1/39?lang=es" target="_blank" rel="noopener">Projecte 4 Estacions · Vielha y refugios ↗</a>' +
      '<a href="https://www.webcamscatalunya.com/lleida/webcam-vielha/" target="_blank" rel="noopener">Webcams Catalunya · Vielha y alrededores ↗</a></div>' +
      '<div class="webcam-group"><strong>Arròs</strong><span class="webcam-note">Sin cámara pública específica localizada; consulta las cámaras cercanas de Vielha y Vilac.</span>' +
      '<a href="https://meteoaran.com/es/webcams" target="_blank" rel="noopener">Cámaras cercanas del Val d’Aran ↗</a></div>' +
      '<div class="webcam-group"><strong>Baqueira-Beret</strong>' +
      '<a href="https://www.baqueira.es/webcams" target="_blank" rel="noopener">Webcams oficiales de Baqueira ↗</a>' +
      '<a href="https://webcambaqueira.es/webcams-baqueira" target="_blank" rel="noopener">Cámaras por cotas · 1500/1800/2500 m ↗</a>' +
      '<a href="https://app.projecte4estacions.com/zona/1/39?lang=es" target="_blank" rel="noopener">Projecte 4 Estacions ↗</a></div>' +
      '<div class="webcam-group"><strong>Torrelodones</strong>' +
      '<a href="https://www.ventusky.com/es/webcam-748488927" target="_blank" rel="noopener">Ventusky · cámaras cercanas y A-6 ↗</a>' +
      '<a href="https://mapacamaras.com/espana/torrelodones/" target="_blank" rel="noopener">Mapa de cámaras DGT en Torrelodones ↗</a></div>' +
      '<div class="webcam-group"><strong>Luarca · Valdés</strong>' +
      '<a href="https://www.turismoluarcavaldes.es/webcam-luarca/" target="_blank" rel="noopener">Turismo de Valdés · Luarca en directo ↗</a>' +
      '<a href="https://www.webcamsdeasturias.com/asturias/comarca-vaqueira/valdes/luarca/panoramica-puerto-luarca-hd/193/" target="_blank" rel="noopener">Panorámica del puerto de Luarca ↗</a>' +
      '<a href="https://webcamsdeasturias.com/webcam.php?id=115&pag=1" target="_blank" rel="noopener">Acantilados de Luarca ↗</a></div>';
  }
  function refreshAll() {
    cache = {};
    showSelected(true);
  }
  byId("refresh").onclick = refreshAll;
  renderTabs();
  updateVentusky(LOCATIONS[selected]);
  renderLinks();
  showSelected();
}());