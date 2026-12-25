/* MeteoStation 0.6.0 — tarjetas AEMET alimentadas por JSON generado con GitHub Actions. */
(function () {
  "use strict";
  var tabs = document.getElementById("location-tabs");
  var panel = document.getElementById("aemet-panel");
  var status = document.getElementById("aemet-status");
  var cards = document.getElementById("aemet-cards");
  var description = document.getElementById("aemet-description");
  var open = document.getElementById("aemet-open");
  if (!tabs || !panel || !status || !cards) return;
  var zones = [
    {name:"Valle de Arán", code:"692501", url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy"},
    {name:"Valle de Arán", code:"692501", url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy"},
    {name:"Valle de Arán", code:"692501", url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy"},
    {name:"Sierra de Madrid", code:"722801", url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=722801&w=hoy"},
    {name:"Litoral occidental asturiano", code:"633301", url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=633301&w=hoy"}
  ];
  var selected = 3, refreshTimer = null;
  function escapeHtml(value) {
    return String(value === null || typeof value === "undefined" ? "" : value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  }
  function dateText(value) {
    if (!value) return "No especificado";
    var d = new Date(value);
    if (isNaN(d.getTime())) return value;
    function pad(n){return n<10?"0"+n:n;}
    return pad(d.getDate())+"/"+pad(d.getMonth()+1)+"/"+d.getFullYear()+" "+pad(d.getHours())+":"+pad(d.getMinutes());
  }
  function render(data, zone) {
    var alerts = data.alerts || [], html = "", i, a, severity;
    if (data.status !== "ok") {
      status.className = "aemet-status unavailable";
      status.innerHTML = "No se han podido consultar los avisos de AEMET. Último intento: " + escapeHtml(dateText(data.generated_at));
      cards.innerHTML = "";
      return;
    }
    for (i=0;i<alerts.length;i++) {
      a=alerts[i];
      if (a.zone_code !== zone.code) continue;
      severity = String(a.severity || "Unknown").toLowerCase();
      html += '<article class="aemet-card severity-' + escapeHtml(severity) + '"><div class="aemet-card-top"><span class="aemet-level">' + escapeHtml(a.level || "Aviso") + '</span><span class="aemet-severity">' + escapeHtml(a.severity || "Sin nivel") + '</span></div><h3>' + escapeHtml(a.event || "Fenómeno meteorológico") + '</h3><p class="aemet-area">' + escapeHtml(a.area || zone.name) + '</p>';
      if (a.description) html += '<p>' + escapeHtml(a.description) + '</p>';
      html += '<div class="aemet-validity">Desde ' + escapeHtml(dateText(a.onset)) + ' · Hasta ' + escapeHtml(dateText(a.expires)) + '</div>';
      if (a.instruction) html += '<p class="aemet-instruction">' + escapeHtml(a.instruction) + '</p>';
      html += '</article>';
    }
    if (html) {
      status.className = "aemet-status has-alerts";
      status.innerHTML = "Avisos activos o previstos para " + escapeHtml(zone.name) + ".";
      cards.innerHTML = html;
    } else {
      status.className = "aemet-status no-alerts";
      status.innerHTML = "Sin avisos activos para " + escapeHtml(zone.name) + ".";
      cards.innerHTML = "";
    }
  }
  function load() {
    var xhr = new XMLHttpRequest();
    xhr.open("GET", "data/alerts.json?t=" + new Date().getTime(), true);
    xhr.onreadystatechange = function () {
      if (xhr.readyState !== 4) return;
      var zone = zones[selected], data;
      if (xhr.status < 200 || xhr.status >= 300) {
        render({status:"unavailable",generated_at:""}, zone); return;
      }
      try { data = JSON.parse(xhr.responseText); }
      catch (e) { render({status:"unavailable",generated_at:""}, zone); return; }
      render(data, zone);
    };
    xhr.onerror = function () { render({status:"unavailable",generated_at:""}, zones[selected]); };
    xhr.send();
  }
  function setZone(index) {
    selected = index;
    var zone = zones[index] || zones[3];
    description.innerHTML = "Ámbito consultado: " + zone.name + ". Datos oficiales de AEMET.";
    open.href = zone.url;
    load();
  }
  setZone(selected);
  tabs.addEventListener("click", function (event) {
    var target=event.target;
    while(target && target!==tabs && target.tagName!=="BUTTON") target=target.parentNode;
    if(!target || target===tabs) return;
    var index=parseInt(target.getAttribute("data-index"),10);
    if(!isNaN(index)) setZone(index);
  }, false);
  refreshTimer = window.setInterval(load, 900000);
  window.addEventListener("beforeunload", function(){if(refreshTimer)window.clearInterval(refreshTimer);}, false);
}());