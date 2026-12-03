/* Utilidades compartidas por la guía (index.html) y el formulario (anadir.html). */
var R = (function(){
'use strict';

var TIPOS = { comer: 'Comer y beber', visitar: 'Para visitar', dormir: 'Para dormir' };
var CATEGORIAS = {
  comer: ['Bar de tapas', 'Taberna', 'Restaurante', 'Venta', 'Marisquería', 'Asador', 'Chiringuito', 'Cafetería', 'Churrería', 'Heladería', 'Bodega', 'Otro'],
  visitar: ['Monumento', 'Museo', 'Pueblo', 'Barrio', 'Naturaleza', 'Ruta a pie', 'Mirador', 'Playa', 'Castillo', 'Iglesia', 'Mercado', 'Otro'],
  dormir: ['Apartamento rural', 'Casa rural', 'Hotel', 'Hostal', 'Cortijo', 'Camping', 'Albergue', 'Otro']
};
var DIAS = ['lun', 'mar', 'mie', 'jue', 'vie', 'sab', 'dom'];
var DIA_NOMBRE = { lun: 'Lunes', mar: 'Martes', mie: 'Miércoles', jue: 'Jueves', vie: 'Viernes', sab: 'Sábado', dom: 'Domingo' };

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function norm(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
function slug(s){ return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 70); }

// Día de la semana como clave del horario (getDay: 0 = domingo)
function claveDia(d){ return DIAS[(d.getDay() + 6) % 7]; }
function minutos(hhmm){ var p = String(hhmm).split(':'); return (+p[0]) * 60 + (+(p[1] || 0)); }
function tramos(lista){
  return (lista || []).map(function(t){
    var p = String(t).split('-');
    if (p.length !== 2) return null;
    var a = minutos(p[0].trim()), b = minutos(p[1].trim());
    if (isNaN(a) || isNaN(b)) return null;
    if (b <= a) b += 1440;            // cierra después de medianoche
    return [a, b];
  }).filter(Boolean);
}

/* Estado a una hora dada: 'abierto', 'cerrado' o null (sin horario para hoy ni para ayer). */
function estado(sitio, ahora){
  var h = sitio.horario;
  if (!h || !Object.keys(h).length) return null;
  ahora = ahora || new Date();
  var m = ahora.getHours() * 60 + ahora.getMinutes();
  var hoy = claveDia(ahora);
  var ayer = DIAS[(DIAS.indexOf(hoy) + 6) % 7];
  if (!(hoy in h) && !(ayer in h)) return null;
  var abierto = tramos(h[hoy]).some(function(t){ return m >= t[0] && m < t[1]; }) ||
                tramos(h[ayer]).some(function(t){ return m + 1440 >= t[0] && m + 1440 < t[1]; });
  if (abierto) return 'abierto';
  return (hoy in h) ? 'cerrado' : null;
}

function precioTxt(n){ return n ? '€€€€'.slice(0, n) : ''; }
function estrellas(n){ return n ? '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n) : ''; }
// Rótulo del campo «pedir» según el tipo
function rotuloPedir(t){ return t === 'comer' ? 'Qué pedir' : t === 'dormir' ? 'Lo mejor' : 'No te pierdas'; }
function telHref(t){ return 'tel:' + String(t).replace(/[^\d+]/g, ''); }
function comoLlegar(s){
  if (s.lat == null) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([s.nombre, s.direccion, s.municipio].filter(Boolean).join(', '));
  return 'https://www.google.com/maps/dir/?api=1&destination=' + s.lat + ',' + s.lng;
}
function distanciaKm(a, b){
  var r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 12742 * Math.asin(Math.sqrt(x));
}
function kmTxt(k){ return k < 1 ? Math.round(k * 1000) + ' m' : (k < 10 ? k.toFixed(1).replace('.', ',') : Math.round(k)) + ' km'; }

return { TIPOS: TIPOS, CATEGORIAS: CATEGORIAS, DIAS: DIAS, DIA_NOMBRE: DIA_NOMBRE, esc: esc, norm: norm, slug: slug,
  claveDia: claveDia, estado: estado, precioTxt: precioTxt, estrellas: estrellas, telHref: telHref, rotuloPedir: rotuloPedir,
  comoLlegar: comoLlegar, distanciaKm: distanciaKm, kmTxt: kmTxt };
})();
