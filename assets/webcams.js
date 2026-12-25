/* MeteoStation 0.6.0 — cámaras por localidad. JavaScript ES5 / Safari 12. */
(function () {
  "use strict";
  var tabs = document.getElementById("location-tabs");
  var panel = document.getElementById("webcams-panel");
  var content = document.getElementById("webcam-links");
  var desc = document.getElementById("webcams-description");
  var timer = null;
  var current = 3;
  var dgtBase = "https://etraffic.dgt.es/camarasEtraffic/895.jpg";
  if (!tabs || !panel || !content) return;

  var cameras = [];
  function stopTimer() { if (timer) { window.clearInterval(timer); timer = null; } }
  function dgtRefresh() {
    var image = document.getElementById("dgt-camera-image");
    if (image) image.src = dgtBase + "?t=" + new Date().getTime();
  }
  function startTimer() { stopTimer(); dgtRefresh(); timer = window.setInterval(dgtRefresh, 300000); }
  function safeLink(url, label) {
    return '<a href="' + url + '" target="_blank" rel="noopener">' + label + ' ↗</a>';
  }
  function showFrame(url, title, credit) {
    return '<div class="webcam-main"><iframe title="' + title + '" src="' + url + '" loading="lazy" allowfullscreen></iframe></div>' +
      '<p class="webcam-credit">' + credit + '</p>';
  }
  function setCameras(list, description) {
    cameras = list; desc.innerHTML = description;
    if (!list.length) { content.innerHTML = '<p class="webcam-empty">No hay una cámara pública específica disponible para esta localidad.</p>'; return; }
    var html = '<div id="webcam-main-view" class="webcam-main-view"></div><div class="webcam-selector" role="group" aria-label="Seleccionar cámara">';
    var i;
    for (i = 0; i < list.length; i++) {
      html += '<button type="button" class="webcam-choice' + (i === 0 ? ' active' : '') + '" data-camera="' + i + '">' + list[i].name + '</button>';
    }
    html += '</div><div id="webcam-attribution" class="webcam-attribution"></div>';
    content.innerHTML = html;
    selectCamera(0);
    var buttons = content.getElementsByTagName("button");
    for (i = 0; i < buttons.length; i++) {
      buttons[i].onclick = function () { selectCamera(parseInt(this.getAttribute("data-camera"), 10)); };
    }
  }
  function selectCamera(index) {
    if (!cameras[index]) return;
    var c = cameras[index], view = document.getElementById("webcam-main-view"), credit = document.getElementById("webcam-attribution");
    var buttons = content.getElementsByTagName("button"), i;
    for (i = 0; i < buttons.length; i++) {
      buttons[i].className = "webcam-choice" + (i === index ? " active" : "");
    }
    if (c.type === "image") {
      view.innerHTML = '<div class="webcam-main webcam-image"><img id="dgt-camera-image" src="' + c.url + '?t=' + new Date().getTime() + '" alt="' + c.name + '"></div>';
      credit.innerHTML = c.credit;
      if (c.refresh) startTimer(); else stopTimer();
    } else {
      stopTimer();
      view.innerHTML = showFrame(c.url, c.name, c.credit);
      credit.innerHTML = "";
    }
  }
  function render(index) {
    stopTimer(); current = index; panel.style.display = "block";
    if (index === 0) {
      setCameras([
        {name:"Vielha", type:"frame", url:"https://app.projecte4estacions.com/player.php?cam=vielha", credit:"Cámara propiedad de MeteoAran, en colaboración con Projecte 4 Estacions. Imágenes reproducidas desde su página original."},
        {name:"Vilac", type:"frame", url:"https://app.projecte4estacions.com/player.php?cam=vilac", credit:"Fuente: Projecte 4 Estacions. Se cita al propietario de la cámara y al proyecto."},
        {name:"Espitau de Vielha", type:"frame", url:"https://app.projecte4estacions.com/player.php?cam=espitau-vielha", credit:"Fuente: Projecte 4 Estacions. Se cita al propietario de la cámara y al proyecto."}
      ], "Cámaras del entorno de Vielha y Val d’Aran.");
    } else if (index === 1) {
      panel.style.display = "none"; content.innerHTML = ""; desc.innerHTML = "";
    } else if (index === 2) {
      setCameras([
        {name:"Webcams oficiales", type:"frame", url:"https://www.baqueira.es/es/webcams", credit:"Página oficial de Baqueira-Beret. Si el sitio impide la inserción, utiliza el enlace de apertura."}
      ], "Webcams oficiales de la estación. La página puede impedir su visualización dentro de MeteoStation.");
      var view = document.getElementById("webcam-attribution");
      if (view) view.innerHTML += safeLink("https://www.baqueira.es/es/webcams", "Abrir webcams oficiales de Baqueira");
    } else if (index === 3) {
      setCameras([{name:"A-6 · km 30,300", type:"image", url:dgtBase, refresh:true, credit:"Fuente: Dirección General de Tráfico. Imagen actualizada automáticamente cada cinco minutos. " + safeLink("https://www.camarasdgt.es/madrid/a-6/km-30-300-a6/", "Ficha de la cámara")}], "Cámara DGT de la A-6, km 30,300, en el entorno de Torrelodones.");
    } else if (index === 4) {
      setCameras([{name:"Puerto de Luarca", type:"frame", url:"https://v.angelcam.com/iframe?autoplay=1&v=1eyoz2x7r8", credit:"Cámara del puerto de Luarca. Fuente: " + safeLink("https://www.turismoluarcavaldes.es/webcam-luarca/", "Turismo de Valdés")}], "Cámara panorámica del puerto de Luarca mediante el reproductor Angelcam.");
    }
  }
  render(3);
  tabs.addEventListener("click", function (event) {
    var target = event.target;
    while (target && target !== tabs && target.tagName !== "BUTTON") target = target.parentNode;
    if (!target || target === tabs) return;
    var index = parseInt(target.getAttribute("data-index"), 10);
    if (!isNaN(index)) render(index);
  }, false);
  window.addEventListener("beforeunload", stopTimer, false);
}());