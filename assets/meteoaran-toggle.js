/* MeteoStation 0.4.4 — carga condicional de MeteoAran
 * Solo muestra y carga el iframe al seleccionar Vielha, Arròs o Baqueira-Beret.
 * Compatible con JavaScript ES5 / Safari 12.
 */
(function () {
  "use strict";

  var panel = document.getElementById("meteoaran-panel");
  var frame = document.getElementById("meteoaran-frame");
  var tabs = document.getElementById("location-tabs");
  var sourceUrl = "https://meteoaran.com/es/forecast/archive";

  if (!panel || !frame || !tabs) return;

  function setForLocation(index) {
    var isAran = index === 0 || index === 1 || index === 2;

    if (isAran) {
      panel.style.display = "block";
      panel.setAttribute("aria-hidden", "false");

      /* La página externa solo se solicita cuando se abre una localidad del Aran. */
      if (!frame.getAttribute("src")) {
        frame.setAttribute("src", sourceUrl);
      }
    } else {
      panel.style.display = "none";
      panel.setAttribute("aria-hidden", "true");

      /* Detiene la página externa al salir del Aran y evita mantenerla cargada. */
      if (frame.getAttribute("src")) {
        frame.removeAttribute("src");
      }
    }
  }

  /* Estado inicial: Torrelodones está seleccionado en app.js (índice 3). */
  setForLocation(3);

  /* El manejador de app.js actualiza la localidad en el botón; este listener
     se ejecuta después por propagación del clic. */
  tabs.addEventListener("click", function (event) {
    var target = event.target;
    while (target && target !== tabs && target.tagName !== "BUTTON") {
      target = target.parentNode;
    }
    if (!target || target === tabs) return;

    var index = parseInt(target.getAttribute("data-index"), 10);
    if (!isNaN(index)) {
      setForLocation(index);
    }
  }, false);
}());
