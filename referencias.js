/* Referencias del banco para adjuntar en ChatGPT.
   Solo funciona si existe kit/refs/indice.json. Con kit/refs/etiquetas.json (tipo, distancia, lugar, cielo y
   palabras de cada PNG, etiquetadas a mano) recomienda según toda la escena: una referencia para el tema y otra
   para la composición, con el porqué, y deja ver otras opciones. */
(() => {
let indice = null, etq = {}, pagina = 0, firma = '';
const CAT = {
  'Seguro de carro': ['Movilidad'], Moto: ['Movilidad'], Asistencia: ['Movilidad'], 'Paseo en carretera': ['Movilidad', 'Viajes'],
  'Arriendo / hogar': ['Hogar'], Empresa: ['Empresas'], Mascota: ['Mascotas'], Viajes: ['Viajes'], Salud: ['Salud']
};
// palabras de la escena → palabras que aparecen en los nombres y etiquetas del banco
const CLAVES = [
  [/moto/, /moto/], [/carro|suv|sed[aá]n|camioneta|veh[ií]culo|parabrisas|cabina/, /carro|auto|vehicul|footer.?carro|varado|camping|cantando|banner.?home/],
  [/bici/, /bici/], [/gr[uú]a|varad|asistencia|pinchaz|llanta/, /grua|varad|asistencia|taller|capo/], [/taller|mec[aá]nic/, /taller/],
  [/perro|gato|mascota|veterin/, /mascota|animal|perro|gato/], [/m[eé]dic|doctor|salud|consulta|hospital/, /medic|salud|consulta|hospital/],
  [/diente|odont/, /odont/], [/ojo|oftalm|gafas/, /oftam|oftalm/], [/vacun/, /vacun/], [/embaraz|mam[aá]|beb[eé]/, /matern|beb|embarazo/],
  [/deporte|correr|gimnasio|pesas/, /deporte|pesas|correr|ejercicio/], [/comida|aliment|cocina/, /aliment|cocina|comida/], [/llave|arriendo|apartamento|casa|hogar/, /llave|arriendo|hogar|casa|balcon|apartamento/],
  [/avi[oó]n|aeropuerto|viaj|maleta/, /avion|aeropuerto|viaje|destino|maleta/], [/playa|mar\b/, /playa|piscina|agua/], [/camping|monta[nñ]a|carretera|paseo/, /camping|mirador|carretera|paseo|montana/],
  [/cant|m[uú]sica/, /cantando|musica/], [/lluvia/, /lluvia/], [/obra|construc|ingenier|casco/, /obra|ingenier|construccion/], [/soldad/, /soldad/], [/el[eé]ctric/, /electric/],
  [/computador|teletrabajo|oficina/, /teletrabajo|computador/], [/celular|tel[eé]fono|app/, /celular/], [/ni[nñ]o|ni[nñ]a|escuela|educaci/, /nino|nina|educacion/],
  [/abuel|adulto mayor|anciano/, /adulto mayor|abuel/], [/mensajer|domicil|entrega/, /mensajer|entrega/], [/familia/, /familia|grupo/], [/choque|accidente/, /choque/], [/rob/, /robad/]
];
// lugares de la app que se parecen entre sí
const PARIENTE = {calle: 'ciudad', avenida: 'ciudad', aerea: 'ciudad', contrapicado: 'ciudad', rural: 'campo', atardecer: 'campo', playa: 'campo',
  cabina: 'carro', parabrisas: 'carro', frente: 'carro', interior: 'casa', marco: 'casa'};
const LUGAR = {calle: 'calle', avenida: 'avenida', aerea: 'ciudad desde arriba', contrapicado: 'fachadas desde abajo', rural: 'carretera rural', atardecer: 'naturaleza',
  playa: 'playa', cabina: 'dentro del carro', parabrisas: 'carro de frente', frente: 'carro de frente', interior: 'interior', marco: 'balcón o ventana'};
const CIELO = {dia: 'de día', atardecer: 'al atardecer', noche: 'de noche', blanco: 'cielo blanco'};
const DIST = {gpg: 'g', pg: 'g', pa: 'm', pm: 'm', pp: 'c', pd: 'c'};
const DIST_T = {g: 'cuerpo entero', m: 'medio cuerpo', c: 'de cerca'};
const sin = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const VACIAS = new Set('para como esta este estos estas entre sobre desde hasta donde cuando porque pero tiene tienen hace hacen persona personas escena ilustracion junto lado mientras'.split(' '));
const etiqueta = r => {
  const [t = '', d = '', l = '', c = '', w = ''] = (etq[r.id] || '').split('|');
  return {t: t || (r.suelta ? 's' : 'b'), d, l, c, w};
};
function escena() {
  const M = window.Motor, S = M.S, F = M.F;
  const crea = /^c_/.test(F.crea || '') ? F.crea : /^c_/.test(F.toma || '') ? F.toma : '';
  const dist = /^c_/.test(F.toma || '') ? '' : (F.toma || '');
  // el producto no empuja un vehículo que no está en la escena (Moto con camioneta, Seguro de carro sin vehículo)
  const vtR = S.pz && S.pz.v ? sin(F.vtipo || '') : '', motoR = /moto|scooter/.test(vtR);
  const prodR = (/^(Moto|Seguro de carro|Paseo en carretera|Asistencia)$/.test(S.prod) && !vtR) || (S.prod === 'Moto' && vtR && !motoR) || (/^(Seguro de carro|Paseo en carretera)$/.test(S.prod) && motoR) ? '' : S.prod;
  const texto = sin([prodR, F.acc, F.esc, S.pz && S.pz.v ? F.vtipo : '', S.fondo, (S.pets || []).map(p => p.tipo).join(' ')].join(' '));
  return {S, F, fam: S.fam, fondo: S.fam === 'spot' ? '' : S.fondo, cielo: S.fam === 'spot' ? '' : F.fundido && S.cielo === 'dia' ? 'blanco' : S.cielo,
    dist: S.fam === 'spot' ? '' : DIST[dist] || '', crea: S.fam === 'spot' ? '' : crea, texto,
    palabras: texto.split(/[^a-zñ]+/).filter(p => p.length > 3 && !VACIAS.has(p)),
    gente: !!(S.pz && S.pz.p), veh: S.pz && S.pz.v ? sin(F.vtipo) : '', n: S.n || 0, pets: (S.pets || []).length};
}
function puntuar(e) {
  const cats = CAT[e.S.prod] || [];
  return indice.map(r => {
    const g = etiqueta(r), nom = sin(`${r.tema} ${r.nombre} ${g.w}`);
    let tema = 0, comp = 0; const por = [];
    // tema: categoría, palabras de la acción, vehículo y mascotas
    if (cats.some(c => sin(r.cat).includes(sin(c)))) tema += 5;
    let clav = 0;
    CLAVES.forEach(([a, b]) => { if (a.test(e.texto) && b.test(nom)) clav++; });
    const sueltas = e.palabras.filter(p => nom.includes(p.slice(0, 5))).length;
    tema += clav * 4 + Math.min(sueltas, 3) * 2;
    if (e.veh) {
      const v = /moto/.test(e.veh) ? 'moto' : /bici/.test(e.veh) ? 'bici' : 'carro';
      if (nom.includes(v)) { tema += 3; por.push(`con ${v}`); }
      if (v === 'moto' && /carro|camioneta|camping|varado|cantando|cabina|parabrisas/.test(nom) && !/moto/.test(nom)) { tema -= 10; comp -= 4; }
      if (v === 'carro' && /moto/.test(nom)) { tema -= 10; comp -= 4; }
    } else if (/carro|moto/.test(g.w) && !cats.includes('Movilidad')) tema -= 2;
    if (e.pets && /perro|gato|mascota/.test(nom)) { tema += 3; por.push('con mascota'); }
    if (e.n >= 3 && /grupo|familia/.test(nom)) { tema += 1; por.push('en grupo'); }
    if (!e.gente && g.t === 's') tema -= 1;
    // escena con personas y sin vehículo: nada de carros ni motos en las referencias (ChatGPT los copia)
    if (e.gente && !e.veh && (/carro|moto|auto|vehicul|camping|varado|cantando|footer.?carro|grua|taxi|camion|carga|gasolin|parqueadero|peaje/.test(nom) || /^(cabina|parabrisas|frente)$/.test(g.l))) { tema -= 20; comp -= 20; }
    // composición: tipo de pieza, lugar, cielo, distancia y toma creativa
    if (e.fam === 'spot') { comp += g.t === 's' ? 4 : g.t === 'o' ? (e.gente ? 1 : 4) : -3; if (g.t !== 'b' && g.t !== 'v') por.push('suelta, sin fondo'); }
    else if (e.fam === 'vineta') { comp += g.t === 'v' ? 4 : g.t === 'b' ? 2 : -2; if (g.t === 'v') por.push('viñeta'); }
    else { comp += g.t === 'b' ? 4 : g.t === 'v' ? 1 : -3; }
    if (e.fondo && g.l) {
      if (g.l === e.fondo) { comp += 5; por.push(LUGAR[g.l] || g.l); }
      else if (PARIENTE[g.l] && PARIENTE[g.l] === PARIENTE[e.fondo]) { comp += 2; por.push(`lugar parecido: ${LUGAR[g.l] || g.l}`); }
    }
    if (e.cielo && g.c && g.c === e.cielo) { comp += e.cielo === 'noche' || e.cielo === 'atardecer' ? 4 : 1; if (e.cielo !== 'dia') por.push(CIELO[g.c]); }
    if (e.dist && g.d) { if (g.d === e.dist) { comp += 3; por.push(DIST_T[g.d]); } else if (e.dist === 'c' && g.d === 'g' || e.dist === 'g' && g.d === 'c') comp -= 1; }
    if (e.crea === 'c_contra' && g.l === 'contrapicado') { comp += 6; por.push('desde abajo'); }
    if (e.crea === 'c_contraluz' && g.c === 'atardecer') { comp += 3; por.push('luz de atardecer'); }
    if (e.crea === 'c_retrovisor' && g.l === 'cabina') { comp += 3; por.push('dentro del carro'); }
    if (e.crea === 'c_mascota' && /perro|gato/.test(nom)) comp += 2;
    if (/^c_(cenital|picado|aire)$/.test(e.crea) && g.d === 'g' && g.t !== 's') comp += 2;
    if (/^c_(ras|hombro|angular)$/.test(e.crea) && g.d !== 'g') comp += 1;
    if (r.version === 'V2') tema += .5;
    return {r, tema, comp, por};
  });
}
function elegir() {
  const e = escena(), p = puntuar(e);
  const distinta = (x, usados) => !usados.some(o => o.r.tema === x.r.tema && o.r.cat === x.r.cat);
  // 1: la que mejor cuenta el tema; 2: la que mejor muestra la composición (otro tema); luego el resto, en parejas
  const porTema = [...p].sort((a, b) => (b.tema + b.comp * .5) - (a.tema + a.comp * .5));
  const porComp = [...p].sort((a, b) => (b.comp + b.tema * .35) - (a.comp + a.tema * .35));
  const lista = [];
  const toma = (orden, rol) => { const x = orden.find(y => distinta(y, lista)); if (x) lista.push({...x, rol}); };
  for (let i = 0; i < 4; i++) { toma(porTema, 'tema'); toma(porComp, 'comp'); }
  return lista;
}
// recorte del banco a tamaño real para que ChatGPT vea de cerca cómo es el grano (kit/refs/grano-<cielo>.png)
function cieloGrano() {
  const S = window.Motor.S, F = window.Motor.F;
  if (S.fam === 'spot') return '';
  return /c_contraluz/.test((F.crea || '') + (F.toma || '')) ? 'atardecer' : (F.fundido && S.cielo === 'dia' ? 'blanco' : {dia: 1, atardecer: 1, noche: 1, blanco: 1}[S.cielo] ? S.cielo : 'dia');
}
const ROL = {tema: 'Tema', comp: 'Composición'};
const ICO_BAJAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m-5-5 5 5 5-5M5 20h14"/></svg>';
const figura = (rol, src, alt, por, nombre, cls = '') => `
      <figure class="rb-fig${cls ? ' ' + cls : ''}">
        <img src="${src}" alt="${alt}" draggable="true" loading="lazy">
        <figcaption><b>${rol}</b>${por ? `<span>${por}</span>` : ''}</figcaption>
        <a class="rb-bajar" href="${src}" download="${nombre}" aria-label="Descargar referencia de ${rol.toLowerCase()}" title="Descargar">${ICO_BAJAR}</a>
      </figure>`;
function tarjeta() {
  const lista = elegir(), pags = Math.max(1, Math.floor(lista.length / 2));
  if (pagina >= pags) pagina = 0;
  const refs = lista.slice(pagina * 2, pagina * 2 + 2), c = cieloGrano();
  const figs = refs.map(x => { const r = x.r, por = [...new Set(x.por)].slice(0, 3).join(', ');
    return figura(ROL[x.rol], `kit/refs/${r.id}.png`, `${r.cat}: ${r.nombre}`, por, `SURA referencia - ${r.cat} - ${r.nombre}.png`); });
  if (c) figs.push(figura('Grano', `kit/refs/grano-${c}.png`, 'Muestra de grano del banco: cielo y fondo con punteado, personas limpias', 'recorte a tamaño real', `SURA muestra de grano - ${c}.png`));
  const ru = typeof window.refUsuario === 'function' ? window.refUsuario() : null;
  const conRef = !!(ru && ru.usar && ru.url);
  if (conRef) figs.unshift(figura('Tu referencia', ru.url, 'Tu imagen de referencia', 'primero en ChatGPT', 'SURA-mi-referencia.jpg', 'es-ref-usr'));
  const tit = conRef ? 'Adjunta tu imagen y estas del banco, en el mismo mensaje' : (figs.length === 3 ? 'Adjunta estas 3 imágenes en el mismo mensaje' : 'Adjunta estas imágenes en el mismo mensaje');
  const nota = conRef ? 'Primero tu imagen, luego las del banco. Así ChatGPT sabe cuál es la guía de composición y cuál la de estilo.' : 'Arrástralas al chat o descárgalas. Con ellas ChatGPT copia el trazo, la paleta y el grano del banco.';
  return `<section class="e-paso refs-banco">
      <div class="rb-cab"><h4>${tit}</h4>
      ${pags > 1 ? `<button type="button" class="rb-otras" data-rb-otras>Otras opciones <span>${pagina + 1}/${pags}</span></button>` : ''}</div>
      <div class="rb-fila n${figs.length}">${figs.join('')}</div>
      <p class="e-nota">${nota}</p>
    </section>`;
}
window.refsBanco = caja => {
  if (!indice || !indice.length) return;
  // en varios pasos van en el primero que dibuja (no en el de ponerle nombre al chat)
  const paso = caja.querySelector('.paso:not([data-id="inicio"])');
  if (!paso || caja.querySelector('.refs-banco')) return;
  // si la escena cambió, vuelve a la primera pareja
  const M = window.Motor, f = JSON.stringify([M.S.prod, M.S.fam, M.S.fondo, M.S.cielo, M.F.fundido, M.F.toma, M.F.crea, M.F.acc, M.S.pz, M.F.vtipo, (M.S.pets || []).length, M.S.n]);
  if (f !== firma) { firma = f; pagina = 0; }
  // en la entrega de un solo paso va como paso 2; en varios pasos, debajo del botón del primero
  const texto = paso.querySelector('.e-refs-texto'), despues = paso.querySelector('.e-despues');
  if (texto) { texto.insertAdjacentHTML('beforebegin', tarjeta()); texto.remove(); }
  else if (despues) despues.insertAdjacentHTML('beforebegin', tarjeta());
  else paso.querySelector('.fila').insertAdjacentHTML('afterend', tarjeta());
  // la lista de texto "Adjunta del banco" sobra cuando ya están las imágenes
  const ul = paso.querySelector('ul.refs'); if (ul) { const t = ul.previousElementSibling; if (t && /Adjunta del banco/.test(t.textContent)) t.remove(); ul.remove(); }
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-rb-otras]'); if (!b) return;
  const viejo = b.closest('.refs-banco'); pagina++;
  viejo.insertAdjacentHTML('afterend', tarjeta()); const nuevo = viejo.nextElementSibling; viejo.remove();
  const otro = nuevo.querySelector('[data-rb-otras]'); if (otro) otro.focus();
});
Promise.all([
  fetch('kit/refs/indice.json').then(r => r.ok ? r.json() : null),
  fetch('kit/refs/etiquetas.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
]).then(([l, e]) => {
  if (!Array.isArray(l) || !l.length) return;
  indice = l; etq = e || {};
  const caja = document.querySelector('#pasos');
  if (caja) window.refsBanco(caja);
}).catch(() => {});
})();
