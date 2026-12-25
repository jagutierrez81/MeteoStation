/* MeteoStation 0.6.1 — cámaras por localidad. JavaScript ES5 / Safari 12. */
(function () {
  "use strict";
  var tabs = document.getElementById("location-tabs");
  var panel = document.getElementById("webcams-panel");
  var content = document.getElementById("webcam-links");
  var desc = document.getElementById("webcams-description");
  var timer = null;
  var dgtBase = "https://etraffic.dgt.es/camarasEtraffic/895.jpg";
  if (!tabs || !panel || !content || !desc) return;
  var cameras = [];

  function stopTimer() {
    if (timer) { window.clearInterval(timer); timer = null; }
  }
  function dgtRefresh() {
    var image = document.getElementById("dgt-camera-image");
    if (image) image.src = dgtBase + "?t=" + new Date().getTime();
  }
  function startTimer() {
    stopTimer();
    dgtRefresh();
    timer = window.setInterval(dgtRefresh, 300000);
  }
  function safeLink(url, label, className) {
    return '<a class="' + (className || 'webcam-open-link') + '" href="' + url +
      '" target="_blank" rel="noopener">' + label + ' ↗</a>';
  }
  function setCameras(list, description) {
    cameras = list;
    desc.innerHTML = description;
    if (!list.length) {
      content.innerHTML = '<p class="webcam-empty">No hay una cámara pública específica disponible para esta localidad.</p>';
      return;
    }
    var html = '<div id="webcam-main-view" class="webcam-main-view"></div>' +
      '<div class="webcam-selector" role="group" aria-label="Seleccionar cámara">';
    var i;
    for (i = 0; i < list.length; i++) {
      html += '<button type="button" class="webcam-choice' + (i === 0 ? ' active' : '') +
        '" data-camera="' + i + '">' + list[i].name + '</button>';
    }
    html += '</div><div id="webcam-attribution" class="webcam-attribution"></div>';
    content.innerHTML = html;
    selectCamera(0);
    var buttons = content.getElementsByTagName("button");
    for (i = 0; i < buttons.length; i++) {
      buttons[i].onclick = function () {
        selectCamera(parseInt(this.getAttribute("data-camera"), 10));
      };
    }
  }
  function selectCamera(index) {
    if (!cameras[index]) return;
    var c = cameras[index];
    var view = document.getElementById("webcam-main-view");
    var credit = document.getElementById("webcam-attribution");
    var buttons = content.getElementsByTagName("button");
    var i;
    for (i = 0; i < buttons.length; i++) {
      buttons[i].className = "webcam-choice" + (i === index ? " active" : "");
    }
    stopTimer();
    if (c.type === "image") {
      view.innerHTML = '<div class="webcam-main webcam-image"><img id="dgt-camera-image" src="' +
        c.url + '?t=' + new Date().getTime() + '" alt="' + c.name + '"></div>';
      credit.innerHTML = c.credit;
      if (c.refresh) startTimer();
    } else {
      view.innerHTML = '<div class="webcam-external">' +
        '<div class="webcam-external-icon" aria-hidden="true">◉</div>' +
        '<h3>' + c.name + '</h3><p>' + c.message + '</p>' +
        safeLink(c.url, c.button, 'webcam-open-button') + '</div>';
      credit.innerHTML = c.credit || "";
    }
  }
  function render(index) {
    stopTimer();
    panel.style.display = "block";
    if (index === 0) {
      setCameras([
        {name:"Vielha",type:"external",url:"https://app.projecte4estacions.com/player.php?cam=vielha",
          message:"La cámara se abre en la página original de Projecte 4 Estacions.",button:"Ver cámara de Vielha"},
        {name:"Vilac",type:"external",url:"https://app.projecte4estacions.com/player.php?cam=vilac",
          message:"La cámara se abre en la página original de Projecte 4 Estacions.",button:"Ver cámara de Vilac"},
        {name:"Espitau de Vielha",type:"external",url:"https://app.projecte4estacions.com/player.php?cam=espitau-vielha",
          message:"La cámara se abre en la página original de Projecte 4 Estacions.",button:"Ver cámara de Espitau"}
      ],"Cámaras del entorno de Vielha y Val d’Aran. Por indicación de Projecte 4 Estacions, se abren en su página original y no se insertan aquí.");
    } else if (index === 1) {
      panel.style.display = "none"; content.innerHTML = ""; desc.innerHTML = "";
    } else if (index === 2) {
      setCameras([{
        name:"Webcams oficiales",type:"external",url:"https://www.baqueira.es/es/webcams",
        message:"Consulta las cámaras directamente en la web oficial de Baqueira-Beret.",
        button:"Abrir webcams de Baqueira"
      }],"Webcams oficiales de la estación, abiertas en la página de Baqueira-Beret.");
    } else if (index === 3) {
      setCameras([{
        name:"A-6 · km 30,300",type:"image",url:dgtBase,refresh:true,
        credit:"Fuente: Dirección General de Tráfico. Imagen actualizada automáticamente cada cinco minutos. " +
          safeLink("https://www.camarasdgt.es/madrid/a-6/km-30-300-a6/","Ficha de la cámara")
      }],"Cámara DGT de la A-6, km 30,300, en el entorno de Torrelodones.");
    } else if (index === 4) {
      setCameras([{
  name:"Panorámica de Luarca HD",
  type:"external",
  url:"https://www.webcamsdeasturias.com/asturias/comarca-vaqueira/valdes/luarca/panoramica-puerto-luarca-hd/193/",
  message:"Webcam HD desde el mirador de Luarca, con vistas al puerto, la villa, el faro y el mar Cantábrico.",
  button:"Ver panorámica de Luarca",
  credit:"Fuente: Webcams de Asturias, con la colaboración del Ayuntamiento de Valdés."
}],"Cámara panorámica HD de Luarca. Se abre en Safari para garantizar la compatibilidad con el iPad.");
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
