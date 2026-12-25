(function(){ "use strict";
var tabs=document.getElementById("location-tabs"),frame=document.getElementById("aemet-frame"),open=document.getElementById("aemet-open"),desc=document.getElementById("aemet-description");
if(!tabs||!frame||!open)return;
var zones=[
{url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy",name:"Valle de Arán · Lleida"},
{url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy",name:"Valle de Arán · Lleida"},
{url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=692501&w=hoy",name:"Valle de Arán · Lleida"},
{url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=722801&w=hoy",name:"Sierra de Madrid"},
{url:"https://www.aemet.es/es/eltiempo/prediccion/avisos?l=633301&w=hoy",name:"Litoral occidental asturiano"}];
function set(i){var z=zones[i]||zones[3];if(frame.getAttribute("src")!==z.url)frame.setAttribute("src",z.url);open.href=z.url;if(desc)desc.innerHTML="Ámbito consultado: "+z.name+". Información servida directamente por AEMET.";}
set(3);tabs.addEventListener("click",function(e){var t=e.target;while(t&&t!==tabs&&t.tagName!=="BUTTON")t=t.parentNode;if(!t||t===tabs)return;var i=parseInt(t.getAttribute("data-index"),10);if(!isNaN(i))set(i);},false);
}());