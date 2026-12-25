/* MeteoStation MVP 0.1
 * Vanilla JavaScript; no build step, frameworks or modern syntax beyond ES5.
 * Weather source: Open-Meteo Forecast API (non-commercial use; attribution required).
 */
(function () {
  "use strict";

  var LOCATIONS = [
    { id:"vielha", name:"Vielha", subtitle:"Val d'Aran · 974 m", lat:42.701, lon:0.795, elevation:974, mountain:true },
    { id:"arros", name:"Arròs", subtitle:"Vall d'Aran · 956 m", lat:42.748, lon:0.794, elevation:956, mountain:true },
    { id:"baqueira", name:"Baqueira-Beret", subtitle:"Estación de esquí · cota 1.500 m", lat:42.697, lon:0.936, elevation:1500, mountain:true },
    { id:"torrelodones", name:"Torrelodones", subtitle:"Comunidad de Madrid", lat:40.576, lon:-3.929, elevation:845, mountain:false },
    { id:"luarca", name:"Luarca · Valdés", subtitle:"Asturias · Costa occidental", lat:43.545, lon:-6.535, elevation:20, mountain:false }
  ];
  var selected = 0;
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
    return "https://api.open-meteo.com/v1/forecast?latitude=" + place.lat +
      "&longitude=" + place.lon + "&elevation=" + place.elevation +
      "&current=" + current + "&hourly=" + hourly +
      "&forecast_days=3&timezone=Europe%2FMadrid&wind_speed_unit=kmh";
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
      '<a href="https://www.baqueira.es/webcams" target="_blank" rel="noopener">Baqueira-Beret ↗</a>' +
      '<a href="https://www.visitvaldaran.com/" target="_blank" rel="noopener">Val d’Aran ↗</a>' +
      '<a href="https://www.turismoasturias.es/" target="_blank" rel="noopener">Luarca · Valdés ↗</a>';
  }
  function refreshAll() {
    cache = {};
    showSelected(true);
  }
  byId("refresh").onclick = refreshAll;
  renderTabs();
  renderLinks();
  showSelected();
}());