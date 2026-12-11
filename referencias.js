/* Referencias del banco para adjuntar en ChatGPT.
   Solo funciona si existe kit/refs/indice.json (el kit vive en el computador y no se sube a GitHub).
   Elige las 2 ilustraciones del banco más parecidas a la escena y las ofrece para descargar o arrastrar al chat. */
(() => {
let indice = null;
const CAT = {
  'Seguro de carro': ['Movilidad'], Moto: ['Movilidad'], Asistencia: ['Movilidad'], 'Paseo en carretera': ['Movilidad', 'Viajes'],
  'Arriendo / hogar': ['Hogar'], Empresa: ['Empresas'], Mascota: ['Mascotas'], Viajes: ['Viajes'], Salud: ['Salud']
};
// palabras de la escena → palabras que aparecen en los nombres del banco
const CLAVES = [
  [/moto/, /moto/], [/carro|suv|sed[aá]n|camioneta|veh[ií]culo|parabrisas|cabina/, /carro|auto|vehicul|footer.?carro|varado|camping|cantando|banner.?home/],
  [/bici/, /bici/], [/gr[uú]a|varad|asistencia|pinchaz|llanta/, /grua|varado|asistencia|taller/], [/taller|mec[aá]nic/, /taller/],
  [/perro|gato|mascota|veterin/, /mascota|animal|perro|gato/], [/m[eé]dic|doctor|salud|consulta|hospital/, /medic|salud|consulta/],
  [/diente|odont/, /odont/], [/ojo|oftalm|gafas/, /oftam|oftalm/], [/vacun/, /vacun/], [/embaraz|mam[aá]|beb[eé]/, /matern|beb/],
  [/deporte|correr|gimnasio|pesas/, /deporte|pesas/], [/comida|aliment|cocina/, /aliment|cocina/], [/llave|arriendo|apartamento|casa|hogar/, /llave|arriendo|hogar|casa|balcon/],
  [/avi[oó]n|aeropuerto|viaj|maleta/, /avion|aeropuerto|viaje|destino/], [/playa|mar/, /playa/], [/camping|monta[nñ]a|carretera|paseo/, /camping|mirador|carretera|paseo/],
  [/cant|m[uú]sica/, /cantando/], [/lluvia/, /lluvia/], [/obra|construc|ingenier|casco/, /obra|ingenier/], [/soldad/, /soldad/], [/el[eé]ctric/, /electric/],
  [/computador|teletrabajo|oficina/, /teletrabajo|computador/], [/celular|tel[eé]fono|app/, /celular/], [/ni[nñ]o|ni[nñ]a|escuela|educaci/, /nino|niño|educacion/],
  [/abuel|adulto mayor|anciano/, /adulto mayor|abuel/], [/mensajer|domicil|entrega/, /mensajer/]
];
const sin = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
function elegir() {
  const M = window.Motor, S = M.S, F = M.F;
  const cats = CAT[S.prod] || [];
  const escena = sin([S.prod, F.acc, F.esc, S.pz && S.pz.v ? F.vtipo : '', S.fondo, M.FONDOS && M.FONDOS[S.fondo] && M.FONDOS[S.fondo].n, (S.pets || []).map(p => p.tipo).join(' ')].join(' '));
  const quiereSuelta = S.fam === 'spot';
  const conVehiculo = S.pz && S.pz.v;
  const puntos = indice.map(r => {
    const nom = sin(`${r.tema} ${r.nombre}`); // sin la categoría, para que las palabras distingan dentro de ella
    let p = 0;
    if (cats.some(c => sin(r.cat).includes(sin(c)))) p += 6;
    const suelta = r.suelta && r.ar < 1.5; // los banners que se desvanecen a blanco no son sueltas
    if (suelta === quiereSuelta) p += 2;
    if (!quiereSuelta && r.ar >= 1.6) p += 1;
    CLAVES.forEach(([e, n]) => { if (e.test(escena) && n.test(nom)) p += 4; });
    if (conVehiculo && /carro|moto|vehicul|varado|camping|cantando|grua/.test(nom)) p += 1;
    if (r.version === 'V2') p += .5;
    return {r, p};
  }).sort((a, b) => b.p - a.p);
  // dos de temas distintos
  const out = [];
  for (const x of puntos) { if (out.length === 2) break; if (!out.some(o => o.r.tema === x.r.tema && o.r.cat === x.r.cat)) out.push(x); }
  return out.map(x => x.r);
}
function tarjeta() {
  const refs = elegir();
  return `<div class="refs-banco">
    <p><b>Adjunta estas del banco</b> junto con el prompt: así ChatGPT copia el estilo de verdad.</p>
    <div class="rb-fila">${refs.map(r => `
      <figure>
        <img src="kit/refs/${r.id}.png" alt="${r.cat}: ${r.nombre}" draggable="true" loading="lazy">
        <figcaption>${r.cat} · ${r.nombre}</figcaption>
        <a class="btn linea" href="kit/refs/${r.id}.png" download="SURA referencia - ${r.cat} - ${r.nombre}.png">Descargar</a>
      </figure>`).join('')}</div>
    <p class="rb-nota">También puedes arrastrar la imagen directo al chat de ChatGPT.</p>
  </div>`;
}
window.refsBanco = caja => {
  if (!indice || !indice.length) return;
  const paso = caja.querySelector('.paso');
  if (!paso || paso.querySelector('.refs-banco')) return;
  const fila = paso.querySelector('.fila');
  fila.insertAdjacentHTML('beforebegin', tarjeta());
  // la lista de texto "Adjunta del banco" sobra cuando ya están las imágenes
  const ul = paso.querySelector('ul.refs'); if (ul) { const t = ul.previousElementSibling; if (t && /Adjunta del banco/.test(t.textContent)) t.remove(); ul.remove(); }
};
fetch('kit/refs/indice.json').then(r => r.ok ? r.json() : null).then(l => {
  if (!Array.isArray(l) || !l.length) return;
  indice = l;
  const caja = document.querySelector('#pasos');
  if (caja) window.refsBanco(caja);
}).catch(() => {});
})();
