/**
 * Fotos de la boda · Natalia & Benjamín
 * Recibe las fotos que suben los invitados desde
 * https://boda-natalia-benjamin.vercel.app/fotos
 * y las guarda en una carpeta de tu Google Drive.
 *
 * No necesitas cambiar nada. La primera vez crea la carpeta
 * "Fotos boda Natalia y Benjamín" en tu Drive.
 */

var NOMBRE_CARPETA = 'Fotos boda Natalia y Benjamín';
var CLAVE = 'nb-30-01-2027';   // la misma que usa la página /fotos
var MAX_MB = 30;
var COMPARTIR_CON = 'carispinonatalia@gmail.com'; // si el script corre en otra cuenta, la carpeta se comparte con Natalia

function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.clave !== CLAVE) return responder({ ok: false, error: 'clave' });
    if (!/^image\//.test(d.tipo || '')) return responder({ ok: false, error: 'Solo se aceptan fotos' });

    var bytes = Utilities.base64Decode(d.datos);
    if (bytes.length > MAX_MB * 1024 * 1024) return responder({ ok: false, error: 'La foto es muy pesada' });

    var quien = String(d.nombre || '').replace(/[^\p{L}\p{N} ._-]/gu, '').trim().slice(0, 40) || 'Invitado';
    var ext = (String(d.archivo || '').split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'jpg';
    var fecha = Utilities.formatDate(new Date(), 'America/Santiago', 'yyyy-MM-dd HH.mm.ss');
    var nombreArchivo = fecha + ' - ' + quien + ' - ' + Utilities.getUuid().slice(0, 6) + '.' + ext;

    carpeta().createFile(Utilities.newBlob(bytes, d.tipo, nombreArchivo));
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  }
}

function doGet() {
  return responder({ ok: true, mensaje: 'Listo para recibir fotos' });
}

/** Ejecuta esta función una vez desde el editor para dar permisos y crear la carpeta. */
function autorizar() {
  var c = carpeta();
  Logger.log('Carpeta lista: ' + c.getName() + ' → ' + c.getUrl());
}

function carpeta() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('CARPETA_ID');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (e) {}
  }
  var c = DriveApp.createFolder(NOMBRE_CARPETA);
  props.setProperty('CARPETA_ID', c.getId());
  if (COMPARTIR_CON && Session.getEffectiveUser().getEmail() !== COMPARTIR_CON) {
    try { c.addEditor(COMPARTIR_CON); } catch (e) {}
  }
  return c;
}

function responder(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
