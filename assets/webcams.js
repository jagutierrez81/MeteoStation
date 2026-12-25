/* MeteoStation 0.4.5 — cámaras por localidad
 * JavaScript ES5 para Safari 12.5.8.
 * La cámara DGT es una imagen JPEG y se renueva cada cinco minutos.
 */
(function () {
  "use strict";

  var tabs = document.getElementById("location-tabs");
  var panel = document.getElementById("webcams-panel");
  var content = document.getElementById("webcam-links");
  var description = document.getElementById("webcams-description");
  var dgtBase = "https://etraffic.dgt.es/camarasEtraffic/895.jpg";
  var dgtTimer = null;

  if (!tabs || !panel || !content) return;

  function stopDgtRefresh() {
    if (dgtTimer) {
      window.clearInterval(dgtTimer);
      dgtTimer = null;
    }
  }

  function refreshDgtImage() {
    var image = document.getElementById("dgt-camera-image");
    if (image) {
      image.src = dgtBase + "?t=" + new Date().getTime();
    }
  }

  function startDgtRefresh() {
    stopDgtRefresh();
    refreshDgtImage();
    dgtTimer = window.setInterval(refreshDgtImage, 300000);
  }

  function link(url, label) {
    return '<a href="' + url + '" target="_blank" rel="noopener">' + label + ' ↗</a>';
  }

  function render(index) {
    stopDgtRefresh();
    panel.style.display = "block";

    if (index === 0) {
      description.innerHTML = "Cámaras del entorno de Vielha y Val d’Aran. Se mantienen los accesos de los operadores.";
      content.innerHTML =
        '<div class="webcam-group"><strong>Vielha y Val d’Aran</strong>' +
        link("https://meteoaran.com/es/webcams", "MeteoAran · cámaras del valle") +
        link("https://app.projecte4estacions.com/player.php?cam=vilac", "Vilac · Projecte 4 Estacions") +
        link("https://app.projecte4estacions.com/player.php?cam=espitau-vielha", "Espitau de Vielha · Projecte 4 Estacions") +
        '<p class="webcam-note">Los reproductores dependen de la disponibilidad y de las restricciones de cada operador.</p></div>';
    } else if (index === 1) {
      panel.style.display = "none";
      content.innerHTML = "";
      description.innerHTML = "";
    } else if (index === 2) {
      description.innerHTML = "Accesos a las cámaras oficiales y cámaras por cotas de la estación.";
      content.innerHTML =
        '<div class="webcam-group"><strong>Baqueira-Beret</strong>' +
        link("https://www.baqueira.es/webcams", "Webcams oficiales de Baqueira") +
        link("https://webcambaqueira.es/webcams-baqueira", "Cámaras por cotas · 1500/1800/2500 m") +
        '<p class="webcam-note">Se muestran como enlaces porque no se ha validado todavía una dirección de imagen o reproductor incrustable estable.</p></div>';
    } else if (index === 3) {
      description.innerHTML = "Cámara de tráfico de la DGT en la A-6, km 30,300. La imagen se solicita de nuevo cada cinco minutos.";
      content.innerHTML =
        '<div class="webcam-group webcam-live">' +
        '<strong>A-6 · km 30,300 · Torrelodones</strong>' +
        '<div class="webcam-image-wrap"><img id="dgt-camera-image" alt="Imagen de la cámara DGT de la A-6, km 30,300" /></div>' +
        '<div class="webcam-meta"><span>Fuente: Dirección General de Tráfico (DGT)</span><span>Actualización automática cada 5 min</span></div>' +
        link("https://www.camarasdgt.es/madrid/a-6/km-30-300-a6/", "Abrir ficha de la cámara DGT") +
        '<p class="webcam-note">La imagen puede tardar unos segundos en aparecer o no estar disponible temporalmente en el servidor de la DGT.</p>' +
        '</div>';
      startDgtRefresh();
    } else if (index === 4) {
      description.innerHTML = "Se muestra únicamente la cámara panorámica del puerto de Luarca, que es la que has comprobado que funciona.";
      content.innerHTML =
        '<div class="webcam-group"><strong>Luarca · panorámica del puerto</strong>' +
        link("https://www.turismoluarcavaldes.es/webcam-luarca/", "Ver cámara 1 · Turismo de Valdés") +
        '<p class="webcam-note">El reproductor se abre en la página del operador. No se incluyen las otras cámaras porque no funcionan correctamente.</p></div>';
    }
  }

  /* Estado inicial: Torrelodones ocupa el índice 3 en app.js. */
  render(3);

  /* El evento burbujea después del onclick que actualiza la localidad en app.js. */
  tabs.addEventListener("click", function (event) {
    var target = event.target;
    while (target && target !== tabs && target.tagName !== "BUTTON") {
      target = target.parentNode;
    }
    if (!target || target === tabs) return;
    var index = parseInt(target.getAttribute("data-index"), 10);
    if (!isNaN(index)) render(index);
  }, false);

  window.addEventListener("beforeunload", stopDgtRefresh, false);
}());
