{
const M = window.Motor, S = M.S, F = M.F;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const leerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const BORRADOR = 'sura-v2-borrador', BIBLIO = 'sura-v2-biblioteca';

const CIELO_T = {dia:'de día',atardecer:'al atardecer',blanco:'con el cielo fundido a blanco',noche:'de noche'};
const FAM_T = {spot:'una ilustración suelta',vineta:'una escena en viñeta',banner:'un banner completo'};
const TXT_T = {'':'sin texto','mitad izquierda':'a la izquierda','parte superior':'arriba','mitad derecha':'a la derecha'};
const LIB_T = {'en la mitad izquierda':'a la izquierda','en el centro':'al centro','en la mitad derecha':'a la derecha'};
const tomaTxt = () => { const d = distTm(), c = creaTm(); return c ? (d ? TOMAS[d][0] + ', ' + TOMAS[c][0] : TOMAS[c][0]) : TOMAS[d][0]; };
const ph = (n, cls = '') => `<i class="ph-duotone ph-${n}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;
const opIco = n => `<span class="op-ico">${ph(n)}</span>`;
const VEH_ICO = {'sedán':'car','hatchback':'car','SUV':'car-profile','camioneta pick-up':'truck','van familiar':'van','moto urbana':'motorcycle','moto scooter':'moped','grúa de plataforma':'truck-trailer'};
const PET_ICO = {perro:'dog',gato:'cat',loro:'bird',conejo:'rabbit'};
const FONDO_ICO = {calle:'house-line',avenida:'buildings',aerea:'map-trifold',rural:'mountains',playa:'umbrella',atardecer:'sun-horizon',contrapicado:'city',marco:'frame-corners',interior:'armchair',cabina:'steering-wheel',frente:'car-simple',parabrisas:'users-three'};
const CREA_ICO = {
  c_contra:'arrow-fat-up', c_picado:'arrow-fat-down', c_cenital:'crosshair', c_ras:'plant',
  c_hombro:'users', c_marco:'frame-corners', c_aire:'wind', c_capas:'stack',
  c_friso:'arrows-horizontal', c_mascota:'paw-print', c_ojopez:'aperture', c_velocidad:'lightning',
  c_inclinada:'compass', c_angular:'arrows-out', c_forzada:'scales', c_retrovisor:'car-simple',
  c_planeta:'globe-hemisphere-west', c_isometrica:'cube', c_contraluz:'sun-horizon', c_radial:'asterisk'
};
function creaIco(k) { return ph(CREA_ICO[k] || 'camera'); }
const BARBAS = ['sin barba', 'barba de tres días', 'barba corta', 'barba completa', 'bigote', 'candado'];
const PELOS = [['', 'Libre'], 'negro', 'castaño oscuro', 'castaño claro', 'rubio', 'pelirrojo', 'gris', 'teñido de aqua', 'teñido de coral'];
const ACCES = ['gafas de sol', 'gorra', 'sombrero', 'pañoleta en la cabeza', 'aretes', 'collar', 'reloj', 'audífonos de diadema', 'bufanda'];
const ESTILOS_ROPA = [['', 'Libre'], 'casual', 'deportivo', 'elegante', 'de oficina', 'de trabajo', 'playero'];
const conBarba = p => p.gen !== 'mujer' && !/bebé|niño/.test(p.edad);
const FEM = /moto|grúa|van|camioneta/;
const sinHex = t => t.replace(/ \(#.*\)/, '');
const hexDe = t => (t.match(/#[0-9A-F]{6}/i) || [t === 'blanco' ? '#FFFFFF' : '#0332C6'])[0];
const vehTxt = () => S.pz.v ? `${FEM.test(F.vtipo) ? 'una' : 'un'} ${F.vtipo} ${sinHex(F.vcolor)}` : 'ningún vehículo';
const genteTxt = () => {
  const p = S.pz.p ? (S.n === 1 ? '1 persona' : S.n + ' personas') : '';
  const m = S.pz.p && S.pets.length ? (S.pets.length === 1 ? `${/gata|loro|conejo/.test(S.pets[0].tipo) ? 'un' : 'un'} ${S.pets[0].tipo}` : S.pets.length + ' mascotas') : '';
  return [p, m].filter(Boolean).join(' con ') || 'nadie';
};
const emoTxt = () => S.emo.length ? S.emo.join(' y ') : 'calidez';

/* ---------- imagen de referencia del usuario (solo local, IndexedDB + memoria) ---------- */
const REF_MAX_BYTES = 15 * 1024 * 1024;
const REF_MAX_LADO = 1600;
const REF_DB_NOM = 'sura-compositor-ref', REF_DB_STORE = 'imagenes', REF_DB_KEY = 'actual';
const REF_FMT_BTN = {banner: 'Banner 2:1', '16:9': '16:9', '1:1': '1:1', '4:5': '4:5', '9:16': '9:16'};
let refUrl = '', refMem = null, refAbierto = false, refError = '';
function refPonerUrl(blob) {
  if (refUrl && refUrl.startsWith('blob:')) { try { URL.revokeObjectURL(refUrl); } catch (e) {} }
  refMem = blob || null;
  refUrl = !blob ? '' : typeof blob === 'string' ? blob : URL.createObjectURL(blob);
}
function refDBAbrir() {
  return new Promise((ok, mal) => {
    if (typeof indexedDB === 'undefined') return mal(new Error('sin idb'));
    const req = indexedDB.open(REF_DB_NOM, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(REF_DB_STORE)) db.createObjectStore(REF_DB_STORE);
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => mal(req.error);
  });
}
async function refDBGuardar(val) {
  try {
    const db = await refDBAbrir();
    await new Promise((ok, mal) => {
      const tx = db.transaction(REF_DB_STORE, 'readwrite');
      tx.objectStore(REF_DB_STORE).put(val, REF_DB_KEY);
      tx.oncomplete = () => { db.close(); ok(); };
      tx.onerror = () => { db.close(); mal(tx.error); };
    });
  } catch (e) { /* respaldo solo en memoria (refMem) */ }
}
async function refDBLeer() {
  try {
    const db = await refDBAbrir();
    return await new Promise((ok, mal) => {
      const tx = db.transaction(REF_DB_STORE, 'readonly');
      const r = tx.objectStore(REF_DB_STORE).get(REF_DB_KEY);
      r.onsuccess = () => { db.close(); ok(r.result || null); };
      r.onerror = () => { db.close(); mal(r.error); };
    });
  } catch (e) { return refMem; }
}
async function refDBBorrar() {
  try {
    const db = await refDBAbrir();
    await new Promise((ok, mal) => {
      const tx = db.transaction(REF_DB_STORE, 'readwrite');
      tx.objectStore(REF_DB_STORE).delete(REF_DB_KEY);
      tx.oncomplete = () => { db.close(); ok(); };
      tx.onerror = () => { db.close(); mal(tx.error); };
    });
  } catch (e) {}
}
function formatoMasCercano(w, h) {
  if (!w || !h) return 'banner';
  const r = w / h;
  let best = 'banner', bestD = 1e9;
  Object.entries(AR).forEach(([k, [aw, ah]]) => {
    const d = Math.abs(Math.log(r) - Math.log(aw / ah));
    if (d < bestD) { bestD = d; best = k; }
  });
  return best;
}
window.refUsuario = () => (F.ref && F.ref.usar && refUrl)
  ? {usar: true, toma: REF_TOMAS[F.ref.toma] ? F.ref.toma : 'todo', url: refUrl, ancho: F.ref.ancho, alto: F.ref.alto}
  : null;
function pintarRef() {
  const sec = $('#refSec'), tog = $('#refToggle'), sub = $('#refSub'), badge = $('#refBadge'), cuerpo = $('#refCuerpo');
  if (!sec || !tog || !cuerpo) return;
  const activa = !!(F.ref && F.ref.usar);
  const toma = activa && REF_TOMAS[F.ref.toma] ? F.ref.toma : 'todo';
  sec.classList.toggle('activa', activa);
  tog.setAttribute('aria-expanded', String(refAbierto));
  if (badge) {
    badge.hidden = !activa;
    if (activa) badge.textContent = `Activa · ${REF_TOMAS[toma].n}`;
  }
  if (sub) {
    sub.textContent = activa
      ? `${F.ref.ancho}×${F.ref.alto} px · ChatGPT toma ${REF_TOMAS[toma].n.toLowerCase()}`
      : 'Sube una foto, boceto o captura como guía para ChatGPT';
  }
  cuerpo.hidden = !refAbierto;
  if (!refAbierto) return;

  const errHtml = refError ? `<p class="ref-err" role="alert" aria-live="polite">${ph('warning-circle')}<span>${esc(refError)}</span></p>` : '';
  if (!activa) {
    cuerpo.innerHTML = `
      <button type="button" class="ref-drop" id="refDrop">
        ${ph('upload-simple')}
        <b>Suelta tu imagen aquí o elige un archivo</b>
        <span>Foto, boceto a mano o captura · JPG, PNG o WEBP (hasta 15 MB)</span>
      </button>
      ${errHtml}
      <p class="ref-priv">${ph('lock-simple')}<span>Tu imagen se queda en este equipo; no se sube a ningún lado.</span></p>`;
    return;
  }

  const sug = formatoMasCercano(F.ref.ancho, F.ref.alto);
  const orient = F.ref.alto > F.ref.ancho * 1.05 ? 'vertical' : F.ref.ancho > F.ref.alto * 1.05 ? 'horizontal' : 'cuadrada';
  const sugHtml = sug && sug !== F.fmt
    ? `<div class="ref-aviso-fmt"><span>Tu imagen es ${orient} (${F.ref.ancho}×${F.ref.alto}). El formato más cercano es <b>${esc(M.FMTN[sug])}</b>.</span><button type="button" data-ref-fmt="${sug}">Usar ${esc(REF_FMT_BTN[sug] || sug)}</button></div>`
    : '';
  const miniHtml = refUrl
    ? `<img class="ref-mini" src="${refUrl}" alt="Miniatura de tu imagen de referencia">`
    : `<div class="ref-mini" aria-hidden="true"></div>`;

  cuerpo.innerHTML = `
    <div class="ref-prev">
      ${miniHtml}
      <div class="ref-prev-info">
        <div class="ref-prev-meta"><b>Imagen de referencia cargada</b><span>${F.ref.ancho}×${F.ref.alto} px</span></div>
        <div class="ref-prev-acc">
          <button type="button" class="btn linea" data-ref-cambiar>${ph('arrows-clockwise')}Cambiar</button>
          <button type="button" class="btn linea btn-quitar" data-ref-quitar>${ph('trash')}Quitar</button>
        </div>
      </div>
    </div>
    ${errHtml}
    <p class="ref-priv">${ph('lock-simple')}<span>Tu imagen se queda en este equipo; no se sube a ningún lado.</span></p>
    <div class="ref-toma-sec">
      <span class="lbl">¿Qué debe tomar ChatGPT de tu imagen?</span>
      <div class="chips" role="group" aria-label="Qué tomar de tu imagen de referencia">
        ${Object.entries(REF_TOMAS).map(([k, o]) => `<button type="button" data-ref-toma="${k}" aria-pressed="${toma === k}">${esc(o.n)}</button>`).join('')}
      </div>
      <p class="ref-toma-desc">${esc(REF_TOMAS[toma].d)}</p>
    </div>
    ${sugHtml}
    <label class="ref-calco-row">
      <span>${ph('stack')}Ver mi imagen encima</span>
      <input type="checkbox" class="ref-switch" id="refCalco" ${F.ref.calco ? 'checked' : ''} aria-label="Ver mi imagen encima del tablero al 35 % de opacidad">
    </label>`;
}
async function cargarRefArchivo(archivo) {
  if (!archivo) return;
  refError = '';
  const tipoOk = /^image\/(jpeg|png|webp)$/i.test(archivo.type || '') || (!archivo.type && /\.(jpe?g|png|webp)$/i.test(archivo.name || ''));
  if (!tipoOk) {
    refError = 'Ese archivo no es una imagen. Usa JPG, PNG o WEBP.';
    refAbierto = true;
    pintarRef();
    return;
  }
  if (archivo.size > REF_MAX_BYTES) {
    refError = 'La imagen pesa más de 15 MB.';
    refAbierto = true;
    pintarRef();
    return;
  }
  const tmpUrl = URL.createObjectURL(archivo);
  try {
    const img = await cargarImg(tmpUrl);
    const ow = img.naturalWidth || img.width, oh = img.naturalHeight || img.height;
    if (!ow || !oh) throw new Error('vacía');
    const k = Math.min(1, REF_MAX_LADO / Math.max(ow, oh));
    const nw = Math.max(1, Math.round(ow * k)), nh = Math.max(1, Math.round(oh * k));
    const c = document.createElement('canvas');
    c.width = nw; c.height = nh;
    const g = c.getContext('2d');
    g.fillStyle = '#FFFFFF';
    g.fillRect(0, 0, nw, nh);
    g.drawImage(img, 0, 0, nw, nh);
    const blob = await new Promise(res => {
      if (typeof c.toBlob === 'function') c.toBlob(b => res(b || c.toDataURL('image/jpeg', .85)), 'image/jpeg', .85);
      else res(c.toDataURL('image/jpeg', .85));
    });
    refPonerUrl(blob);
    await refDBGuardar(blob);
    const prevToma = F.ref && REF_TOMAS[F.ref.toma] ? F.ref.toma : 'todo';
    const prevCalco = !!(F.ref && F.ref.calco);
    refAbierto = true;
    cambio(() => { F.ref = {usar: true, toma: prevToma, ancho: ow, alto: oh, calco: prevCalco}; });
    aviso('Imagen de referencia lista');
  } catch (e) {
    refError = 'Ese archivo no es una imagen. Usa JPG, PNG o WEBP.';
    refAbierto = true;
    pintarRef();
  } finally {
    URL.revokeObjectURL(tmpUrl);
  }
}
async function quitarRef(notificar = true) {
  refError = '';
  refPonerUrl(null);
  await refDBBorrar();
  if (notificar) {
    cambio(() => { delete F.ref; });
    aviso('Imagen de referencia quitada');
  } else {
    delete F.ref;
  }
}

/* ---------- estado, historial y borrador ---------- */
const CAMPOS_S = ['prod','fam','modo','entrega','pz','fondo','cielo','n','people','pets','pal','emo'];
const foto = () => JSON.stringify({S: Object.fromEntries(CAMPOS_S.map(k => [k, S[k]])), F: {...F}});
const poner = txt => { const o = JSON.parse(txt); Object.assign(S, JSON.parse(JSON.stringify(o.S))); Object.assign(F, o.F); if (!('ref' in o.F)) delete F.ref; if (!('sol' in o.F)) F.sol = null; if (!('fundido' in o.F)) F.fundido = false; normCielo(); S.done = {}; };
const hist = [];
function cambio(fn) { hist.push(foto()); if (hist.length > 60) hist.shift(); fn(); normCielo(); sincronizar(); pintar(); }
function deshacer() { if (!hist.length) return; poner(hist.pop()); pintar(); aviso('Cambio deshecho'); }
function sincronizar() {
  S.pz.e = S.fam !== 'spot';
  if (!S.pz.p) S.pets = [];
  while (S.people.length < S.n) S.people.push(M.persona(S.people.length));
  S.people.length = S.n;
  if (!S.pal.length) S.pal = [...M.PROD[S.prod].pal];
}
function aplicarProducto(nombre) {
  const t = M.PROD[nombre];
  S.prod = nombre; S.fondo = t.f; S.cielo = t.c;
  F.esc = t.lugar || M.FONDOS[t.f].lugar; F.acc = t.acc; S.pal = [...t.pal];
  S.pz = {p: true, e: S.fam !== 'spot', v: !!t.veh}; S.done = {};
  if (t.veh) F.vtipo = t.veh;
  S.pets = nombre === 'Mascota' ? [M.mascota()] : [];
  S.n = t.acc ? M.contarGente() : 1;
  S.people = [];
}

/* ---------- la frase ---------- */
const ficha = (k, txt, cls = '') => `<span role="button" tabindex="0" class="ficha ${cls}" data-k="${k}" aria-haspopup="dialog" aria-expanded="false">${esc(txt)}</span>`;
const fraseAntes = {};
const cieloTxt = () => {
  const base = F.sol && /^(dia|atardecer)$/.test(S.cielo) ? `${CIELO_T[S.cielo]}, ${SOL_NIVEL[solPos().nivel].frase}` : CIELO_T[S.cielo];
  return F.fundido ? `${base}, fundido a blanco` : base;
};
function pintarFrase() {
  const choque = M.choqueTexto(), gente = !!M.avisoGente();
  let h = `Quiero ${ficha('fam', FAM_T[S.fam])} donde ${F.acc.trim() ? ficha('acc', F.acc.trim()) : ficha('acc', 'escribe qué pasa', 'vacia')}. `;
  h += S.fam !== 'spot' ? `Pasa en ${ficha('fondo', FONDO_ART[S.fondo])}, ${ficha('cielo', cieloTxt())}. ` : `Va sobre ${ficha('fondo', 'fondo blanco')}, sin escenario. `;
  h += `Aparecen ${ficha('gente', genteTxt(), gente ? 'alerta' : '')} y ${ficha('veh', vehTxt())}. `;
  if (S.fam !== 'spot') h += `La toma es ${ficha('toma', tomaTxt())}. `;
  h += `La luz es ${ficha('luz', LUZ[F.luz || ''][0])}. `;
  if (S.pz.p) h += `Se siente ${ficha('emo', emoTxt())}. `;
  h += F.texto ? `El texto va ${ficha('texto', TXT_T[F.texto], choque ? 'alerta' : '')} y la acción, ${ficha('libre', LIB_T[F.libre], choque ? 'alerta' : '')}. `
               : `Va ${ficha('texto', 'sin espacio para texto')} y la acción, ${ficha('libre', LIB_T[F.libre])}. `;
  h += `Formato ${ficha('fmt', M.FMTN[F.fmt].replace(/^(Banner|Horizontal|Cuadrado|Vertical|Historia)/, s => s.toLowerCase()))}.`;
  $('#frase').innerHTML = h;
  document.querySelectorAll('#frase .ficha').forEach(f => { const k = f.dataset.k, t = f.textContent; if (fraseAntes[k] != null && fraseAntes[k] !== t) { f.classList.add('cambio'); setTimeout(() => f.classList.remove('cambio'), 900); } fraseAntes[k] = t; });

  const av = [];
  const g = M.avisoGente();
  if (g) av.push(`<div class="aviso"><span>${esc(g)}</span><button data-fix="gente">Usar ${M.contarGente()} ${M.contarGente() === 1 ? 'persona' : 'personas'}</button></div>`);
  if (S.pz.p && !S.pz.v && accMencionaVeh()) av.push('<div class="aviso"><span>La acción habla de un vehículo, pero la escena no tiene ninguno.</span><button data-fix="accion">Cambiar la acción</button><button data-fix="veh">Agregar el vehículo</button></div>');
  if (choque) av.push(`<div class="aviso"><span>El texto y la acción quedan del mismo lado. ChatGPT los va a montar uno encima del otro.</span><button data-fix="lado">Mover la acción</button></div>`);
  if (!S.pz.p && !S.pz.v && S.fam !== 'spot' && !F.recurso) av.push(`<div class="aviso"><span>La escena no tiene personas ni vehículo: saldrá solo el lugar.</span><button data-fix="persona">Agregar una persona</button></div>`);
  $('#avisos').innerHTML = av.join('');
  const fa = $('#fraseAviso');
  if (fa) {
    const kFa = F.ref && F.ref.usar ? F.ref.toma || 'todo' : '';
    const verFa = kFa === 'todo' || kFa === 'personaje';
    fa.hidden = !verFa;
    if (verFa) fa.innerHTML = `${ph('info')}<span>${kFa === 'todo' ? 'Con tu imagen como guía, ChatGPT tomará las personas, cómo se ven y el lugar de la referencia.' : 'La persona 1 se verá como la de tu imagen: cabello, barba, piel, ropa y accesorios.'}</span>`;
  }
  document.querySelectorAll('#prods button').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === S.prod));
}

/* ---------- el lienzo ---------- */
const AR = {banner:[2,1],'16:9':[16,9],'1:1':[1,1],'4:5':[4,5],'9:16':[9,16]};
const POS = {'en la mitad izquierda':27,'en el centro':50,'en la mitad derecha':73};
const ZONA = {'mitad izquierda':'left:0;top:0;bottom:0;width:42%','mitad derecha':'right:0;top:0;bottom:0;width:42%','parte superior':'left:0;right:0;top:0;height:30%'};
const glifoP = (c, k) => `<svg viewBox="0 0 20 40" style="height:${k*34}px"><circle cx="10" cy="7" r="5.2" fill="${c}"/><path d="M3 38V21c0-5 3-8 7-8s7 3 7 8v17" fill="#0332C6"/></svg>`;
const glifoM = `<svg viewBox="0 0 30 22" style="height:18px"><path d="M4 20v-7c0-4 4-6 9-6h7l3-4 3 1-1 5c2 1 2 4 1 5v6M9 20v-4M21 20v-4" fill="none" stroke="#031163" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const glifoV = c => /moto/.test(F.vtipo)
  ? `<svg viewBox="0 0 60 36"><circle cx="12" cy="26" r="8" fill="none" stroke="#031163" stroke-width="3"/><circle cx="48" cy="26" r="8" fill="none" stroke="#031163" stroke-width="3"/><path d="M12 26 24 14h14l10 12M30 14l-4-6h8" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
  : `<svg viewBox="0 0 80 36"><path d="M4 26v-8l10-3 10-9h28l12 9 12 3v8z" fill="${c}" stroke="#031163" stroke-width="2" stroke-linejoin="round"/><path d="M27 9h22l8 7H21z" fill="#80ACFF"/><circle cx="20" cy="27" r="6.5" fill="#031163"/><circle cx="62" cy="27" r="6.5" fill="#031163"/><circle cx="20" cy="27" r="2.5" fill="#fff"/><circle cx="62" cy="27" r="2.5" fill="#fff"/></svg>`;
const FAMSVG = {
  spot: opIco('user-focus'),
  vineta: opIco('selection-background'),
  banner: opIco('panorama')
};
const pielHex = n => (M.PIEL.find(x => x[0] === n) || M.PIEL[1])[1];
const pasajeros = () => S.pz.p ? S.people.filter(p => p.en === 'v').map(p => ({p, piel: pielHex(p.piel)})) : [];
const figVeh = (tipo = F.vtipo, color = hexDe(F.vcolor), pas = pasajeros()) => Fig.vehiculo(tipo, color, pas);
const fg = (f, alto) => `<span class="fg"${f.ir ? ` role="button" tabindex="0" data-ir="${f.ir}" aria-label="Editar ${esc(f.nom || '')}"` : ''} style="height:${alto}%;aspect-ratio:${f.ar}">${f.svg}</span>`;
// Grupo de la acción a escala real: la pieza más alta ocupa todo el alto del grupo
function grupo(lista) {
  if (!lista.length) return {html: '', ancho: 0};
  const max = Math.max(...lista.map(f => f.m));
  const ancho = lista.reduce((t, f) => t + f.ar * f.m / max, 0) + .08 * (lista.length - 1);
  const sep = (.08 / ancho * 100).toFixed(2);
  return {html: lista.map((f, i) => fg(f, 100 * f.m / max).replace('style="', `style="margin-left:${i ? sep : 0}%;`)).join(''), ancho};
}
// Al elegir "Dentro del carro": hay carro, las personas van adentro y la frase habla de ir en el carro.
function entrarCabina() {
  S.pz.v = true; S.pz.p = true; S.pz.e = true;
  if (/moto|grúa/.test(F.vtipo)) F.vtipo = 'SUV';
  if (S.n < 2) S.n = 2;
  S.pets = [];
  S.people.forEach(p => { p.en = 'v'; });
  if (!/viaj|manej|conduc|\ben (el|su) carro\b/.test(F.acc || '')) F.acc = 'dos amigos conversan mientras viajan en el carro';
}
// Al elegir "Carro de frente": hay carro visto de frente y las personas van adentro.
function entrarFrente() {
  S.pz.v = true; S.pz.p = true; S.pz.e = true;
  if (/moto|grúa/.test(F.vtipo)) F.vtipo = 'SUV';
  F.vvista = 'frontal';
  S.people.forEach(p => { p.en = 'v'; });
  S.pets.forEach(m => { m.donde = 'sentado con arnés'; });
  if (!/viaj|manej|conduc|paseo|cant|\ben (el|su) carro\b/.test(F.acc || '')) F.acc = S.fondo === 'parabrisas' ? (S.n === 1 ? 'una persona canta mientras maneja su carro' : 'dos amigos cantan felices mientras viajan en el carro') : (S.n >= 3 ? 'una familia sale de paseo en su carro' : S.n === 2 ? 'una pareja sale de paseo en su carro' : 'una persona sale de paseo en su carro');
}
// dibujo de cada toma creativa sobre el tablero (viewBox 0–100, líneas blancas)
function efectoToma(k, x) {
  const sv = (d, cls = '') => `<svg class="efecto ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${d}</svg>`;
  const L = 'fill="none" stroke="#fff" vector-effect="non-scaling-stroke"';
  const ray = (n, cx, cy, r0, r1) => Array.from({length: n}, (_, i) => { const a = i / n * Math.PI * 2; return `M${(cx + Math.cos(a) * r0).toFixed(1)} ${(cy + Math.sin(a) * r0).toFixed(1)} L${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)}`; }).join(' ');
  switch (k) {
    case 'c_ojopez': return {frente: sv(`<path d="M-5 70 Q50 30 105 70 M-5 86 Q50 52 105 86 M14 -5 Q-6 50 14 105 M86 -5 Q106 50 86 105" ${L} stroke-width="1.2" stroke-dasharray="4 4" opacity=".7"/>`, 'burbuja')};
    case 'c_velocidad': { const a = Math.max(4, x - 30); return {atras: sv(`<path d="M${a - 26} 52 H${a} M${a - 34} 60 H${a + 4} M${a - 22} 68 H${a + 2} M${a - 30} 76 H${a} M${a - 18} 84 H${a + 4}" ${L} stroke-width="2" stroke-linecap="round" opacity=".85"/>`)}; }
    case 'c_radial': return {atras: sv(`<path d="${ray(28, x, 62, 14, 90)}" ${L} stroke-width="1" opacity=".55"/>`)};
    case 'c_angular': return {atras: sv(`<path d="M${x} 60 L-5 105 M${x} 60 L105 105 M${x} 60 L-5 -5 M${x} 60 L105 -5" ${L} stroke-width="1" stroke-dasharray="3 4" opacity=".7"/>`)};
    case 'c_contraluz': return {};
    case 'c_planeta': return {atras: sv(`<ellipse cx="50" cy="118" rx="44" ry="62" ${L} stroke-width="1.5"/><ellipse cx="50" cy="118" rx="36" ry="52" ${L} stroke-width="1" stroke-dasharray="3 4" opacity=".6"/>`)};
    case 'c_marco': return {frente: sv('<path d="M0 0 H100 V100 H0Z M13 12 V90 H87 V12Z" fill="#fff" fill-rule="evenodd" opacity=".28"/><path d="M13 12 V90 H87 V12Z" fill="none" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>')};
    case 'c_retrovisor': return {frente: sv('<path d="M0 0 H100 V100 H0Z M22 18 H78 Q92 18 92 50 Q92 82 78 82 H22 Q8 82 8 50 Q8 18 22 18Z" fill="#fff" fill-rule="evenodd" opacity=".3"/><path d="M22 18 H78 Q92 18 92 50 Q92 82 78 82 H22 Q8 82 8 50 Q8 18 22 18Z" fill="none" stroke="#fff" stroke-width="3" vector-effect="non-scaling-stroke"/>')};
    case 'c_hombro': return {frente: sv('<path d="M-4 104 Q-2 62 14 60 Q8 52 10 42 Q14 28 26 30 Q38 32 36 46 Q34 56 28 60 Q44 64 46 104Z" fill="#fff" opacity=".42"/>')};
    case 'c_capas': return {frente: sv('<rect x="2" y="34" width="22" height="72" rx="5" fill="#fff" opacity=".42"/><path d="M7 34 V26 H19 V34" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" opacity=".6"/>')};
    case 'c_forzada': return {frente: sv('<circle cx="18" cy="42" r="12" fill="none" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke" opacity=".55"/><path d="M26 52 L40 70 M34 62 L39 58 M37 66 L42 62" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linecap="round" opacity=".55"/>')};
    case 'c_ras': return {frente: sv('<path d="M-2 102 Q4 66 9 102 Q14 58 20 102 Q25 74 30 102 Q36 62 41 102 Q46 80 50 102 M60 102 Q66 70 71 102 Q77 60 83 102 Q88 76 93 102 Q98 64 104 102" fill="#fff" opacity=".42"/>')};
    case 'c_friso': return {frente: sv('<path d="M0 22 H100 M0 88 H100" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke" stroke-dasharray="6 4" opacity=".7"/>')};
    case 'c_cenital': return {frente: sv('<circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="3 5" opacity=".5"/><path d="M50 4 V14 M50 86 V96 M4 50 H14 M86 50 H96" stroke="#fff" stroke-width="1.5" vector-effect="non-scaling-stroke"/>')};
    default: return {};
  }
}
const esClaro = hx => {
  const m = String(hx || '').match(/^#?([0-9a-f]{6})$/i);
  if (!m) return false;
  const n = parseInt(m[1], 16);
  return (.299 * ((n >> 16) & 255) + .587 * ((n >> 8) & 255) + .114 * (n & 255)) > 178;
};
const sinMov = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FASE_SUJ = new Map();
const faseDe = k => {
  if (!FASE_SUJ.has(k)) FASE_SUJ.set(k, {idle: (-Math.random() * 3.6).toFixed(2) + 's', ojo: (-Math.random() * 5.4).toFixed(2) + 's'});
  return FASE_SUJ.get(k);
};

// Escenarios vectoriales arquitectónicos limpios (astros persistentes para transición suave entre cielos)
function escenarioSvg(id) {
  const astros = `<g class="st-astros">
    <g class="st-astro-dia"><rect x="38" y="24" width="44" height="10" rx="5" fill="#fff" opacity=".82"/><rect x="52" y="18" width="26" height="10" rx="5" fill="#fff" opacity=".82"/><rect x="184" y="34" width="38" height="8" rx="4" fill="#fff" opacity=".78"/></g>
    <g class="st-astro-atardecer"><circle cx="160" cy="84" r="28" fill="var(--st-sun)" opacity=".65"/></g>
    <g class="st-astro-noche"><circle cx="52" cy="24" r="1.4" fill="#fff" opacity=".7"/><circle cx="118" cy="18" r="1.1" fill="#fff" opacity=".6"/><circle cx="196" cy="26" r="1.3" fill="#fff" opacity=".65"/><circle cx="232" cy="16" r="1" fill="#fff" opacity=".5"/><circle cx="274" cy="30" r="1.2" fill="#fff" opacity=".6"/></g>
  </g>`;
  let d = '';
  switch (id) {
    case 'calle':
      d = `${astros}
        <path d="M0 94 Q60 80 120 90 T240 86 T320 92 V160 H0 Z" fill="var(--st-far)"/>
        <g fill="var(--st-mid)">
          <path d="M0 102 V50 L24 38 L48 50 V102 Z"/><path d="M48 100 V62 L68 54 L88 62 V100 Z"/><path d="M88 96 V72 H116 V96 Z"/>
          <path d="M320 102 V46 L292 34 L264 46 V102 Z"/><path d="M264 100 V60 L244 52 L224 60 V100 Z"/><path d="M224 96 V74 H198 V96 Z"/>
        </g>
        <g fill="var(--st-win)">
          <rect x="12" y="58" width="10" height="12" rx="1.5"/><rect x="28" y="58" width="10" height="12" rx="1.5"/>
          <rect x="60" y="68" width="8" height="10" rx="1.5"/><rect x="280" y="54" width="10" height="12" rx="1.5"/>
          <rect x="296" y="54" width="10" height="12" rx="1.5"/><rect x="238" y="66" width="8" height="10" rx="1.5"/>
        </g>
        <circle cx="128" cy="86" r="11" fill="var(--st-near)" opacity=".55"/><circle cx="192" cy="86" r="10" fill="var(--st-near)" opacity=".55"/>
        <rect x="0" y="94" width="320" height="66" fill="var(--st-ground)"/>
        <polygon points="140,94 180,94 268,160 52,160" fill="var(--st-road)"/>
        <line x1="160" y1="96" x2="160" y2="158" stroke="var(--st-line)" stroke-width="2" stroke-dasharray="6 7" stroke-linecap="round"/>`;
      break;
    case 'avenida':
      d = `${astros}
        <g fill="var(--st-far)">
          <rect x="116" y="34" width="22" height="62" rx="2"/><rect x="144" y="24" width="28" height="72" rx="2"/><rect x="178" y="40" width="24" height="56" rx="2"/>
        </g>
        <g fill="var(--st-mid)">
          <rect x="0" y="26" width="44" height="76" rx="2"/><rect x="48" y="42" width="36" height="58" rx="2"/><rect x="88" y="58" width="26" height="40" rx="2"/>
          <rect x="276" y="22" width="44" height="80" rx="2"/><rect x="236" y="38" width="36" height="62" rx="2"/><rect x="206" y="56" width="26" height="42" rx="2"/>
        </g>
        <g fill="var(--st-win)">
          <rect x="10" y="36" width="24" height="4" rx="1"/><rect x="10" y="46" width="24" height="4" rx="1"/><rect x="10" y="56" width="24" height="4" rx="1"/>
          <rect x="56" y="52" width="20" height="4" rx="1"/><rect x="56" y="62" width="20" height="4" rx="1"/>
          <rect x="286" y="32" width="24" height="4" rx="1"/><rect x="286" y="42" width="24" height="4" rx="1"/><rect x="286" y="52" width="24" height="4" rx="1"/>
          <rect x="244" y="48" width="20" height="4" rx="1"/><rect x="244" y="58" width="20" height="4" rx="1"/>
        </g>
        <rect x="0" y="92" width="320" height="68" fill="var(--st-ground)"/>
        <polygon points="126,92 194,92 308,160 12,160" fill="var(--st-road)"/>
        <line x1="148" y1="94" x2="112" y2="158" stroke="var(--st-line)" stroke-width="1.6" stroke-dasharray="6 6"/>
        <line x1="172" y1="94" x2="208" y2="158" stroke="var(--st-line)" stroke-width="1.6" stroke-dasharray="6 6"/>`;
      break;
    case 'aerea':
      d = `${astros}
        <rect x="0" y="34" width="320" height="126" fill="var(--st-ground)"/>
        <path d="M0 36 Q80 24 160 34 T320 30 V42 H0 Z" fill="var(--st-far)"/>
        <g fill="var(--st-mid)" opacity=".75">
          <rect x="14" y="50" width="76" height="42" rx="6"/><rect x="106" y="50" width="108" height="36" rx="6"/><rect x="230" y="50" width="76" height="42" rx="6"/>
          <rect x="14" y="106" width="66" height="44" rx="6"/><rect x="240" y="106" width="66" height="44" rx="6"/>
        </g>
        <path d="M0 98 H320 M98 40 V160 M222 40 V160" stroke="var(--st-road)" stroke-width="12"/>
        <path d="M0 98 H320 M98 40 V160 M222 40 V160" stroke="var(--st-line)" stroke-width="1.4" stroke-dasharray="5 6"/>
        <circle cx="160" cy="126" r="20" fill="var(--st-near)" opacity=".32"/>`;
      break;
    case 'rural':
      d = `${astros}
        <path d="M0 92 L58 54 L122 82 L194 46 L266 78 L320 58 V160 H0 Z" fill="var(--st-far)"/>
        <path d="M0 100 Q90 74 176 94 T320 88 V160 H0 Z" fill="var(--st-mid)"/>
        <path d="M0 106 Q110 92 210 104 T320 98 V160 H0 Z" fill="var(--st-ground)"/>
        <path d="M150 94 C166 106 112 122 104 160 L214 160 C196 124 172 108 164 94 Z" fill="var(--st-road)"/>
        <path d="M157 96 C168 108 152 126 158 158" fill="none" stroke="var(--st-line)" stroke-width="2" stroke-dasharray="6 6" stroke-linecap="round"/>`;
      break;
    case 'playa':
      d = `${astros}
        <rect x="0" y="76" width="320" height="36" fill="var(--st-mid)"/>
        <path d="M0 106 Q80 98 160 108 T320 104 V160 H0 Z" fill="var(--st-ground)"/>
        <path d="M0 107 Q80 99 160 109 T320 105" fill="none" stroke="var(--st-line)" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="0" y="132" width="320" height="28" fill="var(--st-road)"/>
        <line x1="0" y1="146" x2="320" y2="146" stroke="var(--st-line)" stroke-width="1.6" stroke-dasharray="8 8"/>
        <g fill="var(--st-near)" opacity=".6">
          <path d="M22 130 Q26 94 34 68" stroke="var(--st-near)" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M34 68 Q12 62 4 76 Q18 74 34 68 M34 68 Q54 60 64 74 Q48 72 34 68 M34 68 Q22 50 10 54 Q24 58 34 68"/>
          <path d="M298 130 Q294 96 286 72" stroke="var(--st-near)" stroke-width="4" fill="none" stroke-linecap="round"/>
          <path d="M286 72 Q308 66 316 80 Q302 78 286 72 M286 72 Q266 64 256 78 Q272 76 286 72"/>
        </g>`;
      break;
    case 'atardecer':
      d = `${astros}<circle cx="160" cy="84" r="30" fill="var(--st-sun)" opacity=".88"/>
        <path d="M0 98 Q64 72 126 88 T244 80 T320 94 V160 H0 Z" fill="var(--st-far)"/>
        <path d="M0 108 Q96 88 186 104 T320 98 V160 H0 Z" fill="var(--st-mid)"/>
        <path d="M0 116 Q130 108 320 118 V160 H0 Z" fill="var(--st-ground)"/>`;
      break;
    case 'contrapicado':
      d = `${astros}
        <polygon points="0,0 74,0 104,132 0,148" fill="var(--st-mid)"/>
        <polygon points="320,0 246,0 216,132 320,148" fill="var(--st-mid)"/>
        <polygon points="0,42 46,24 66,136 0,152" fill="var(--st-near)" opacity=".65"/>
        <polygon points="320,38 274,22 254,136 320,152" fill="var(--st-near)" opacity=".65"/>
        <rect x="0" y="128" width="320" height="32" fill="var(--st-ground)"/>`;
      break;
    case 'marco':
      d = `${astros}
        <path d="M24 98 Q100 78 180 94 T296 86 V140 H24 Z" fill="var(--st-far)"/>
        <rect x="24" y="102" width="272" height="44" fill="var(--st-ground)"/>
        <path d="M0 0 H320 V160 H0 Z M26 16 V136 H294 V16 Z" fill="var(--st-near)" fill-rule="evenodd" opacity=".88"/>
        <line x1="26" y1="118" x2="294" y2="118" stroke="var(--st-near)" stroke-width="3" opacity=".7"/>`;
      break;
    case 'interior':
      d = `<rect x="0" y="0" width="320" height="106" fill="var(--st-ground)" opacity=".75"/>
        <rect x="206" y="20" width="76" height="58" rx="4" fill="var(--st-win)" stroke="var(--st-mid)" stroke-width="2"/>
        <line x1="244" y1="20" x2="244" y2="78" stroke="var(--st-mid)" stroke-width="1.5"/>
        <line x1="206" y1="49" x2="282" y2="49" stroke="var(--st-mid)" stroke-width="1.5"/>
        <polygon points="206,78 282,78 228,160 124,160" fill="var(--st-win)" opacity=".45"/>
        <rect x="0" y="106" width="320" height="54" fill="var(--st-road)"/>
        <line x1="0" y1="106" x2="320" y2="106" stroke="var(--st-mid)" stroke-width="2"/>`;
      break;
    case 'cabina':
      d = `${astros}
        <path d="M16 90 Q100 72 190 86 T304 82 V118 H16 Z" fill="var(--st-far)"/>
        <polygon points="136,88 184,88 224,126 96,126" fill="var(--st-road)"/>
        <path d="M0 0 H320 V160 H0 Z M30 20 Q160 10 290 20 L306 112 Q160 100 14 112 Z" fill="var(--st-near)" fill-rule="evenodd"/>
        <rect x="132" y="22" width="56" height="12" rx="6" fill="var(--st-near)"/>
        <path d="M0 112 Q160 98 320 112 V160 H0 Z" fill="var(--st-near)"/>`;
      break;
    case 'frente':
      d = `${astros}
        <path d="M0 90 Q80 74 160 88 T320 82 V160 H0 Z" fill="var(--st-far)"/>
        <rect x="0" y="88" width="320" height="72" fill="var(--st-ground)"/>
        <polygon points="134,88 186,88 290,160 30,160" fill="var(--st-road)"/>
        <line x1="160" y1="90" x2="160" y2="158" stroke="var(--st-line)" stroke-width="2" stroke-dasharray="6 7"/>`;
      break;
    case 'parabrisas':
      d = `${astros}
        <rect x="0" y="82" width="320" height="78" fill="var(--st-ground)"/>
        <path d="M58 148 L78 52 Q160 38 242 52 L262 148 Z" fill="var(--st-near)" opacity=".28"/>
        <path d="M84 62 Q160 50 236 62 L248 118 Q160 112 72 118 Z" fill="var(--st-win)" stroke="var(--st-near)" stroke-width="3"/>`;
      break;
    default:
      d = `${astros}<rect x="0" y="96" width="320" height="64" fill="var(--st-ground)"/>`;
  }
  return `<svg class="st-svg" viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${d}</svg>`;
}

/* Esqueleto persistente del tablero jugable: cielo tocable, sol arrastrable, 6 casillas y fichas Phosphor */
const CIELOS_CICLO = ['dia', 'atardecer', 'noche'];
const SLOTS_TAB = [
  {id: 'bg-izq', row: 0, col: 0, x: 22, y: 66, libre: 'en la mitad izquierda', toma: 'gpg', txt: 'Fondo · Izq'},
  {id: 'bg-cen', row: 0, col: 1, x: 50, y: 66, libre: 'en el centro',          toma: 'gpg', txt: 'Fondo · Centro'},
  {id: 'bg-der', row: 0, col: 2, x: 78, y: 66, libre: 'en la mitad derecha',   toma: 'gpg', txt: 'Fondo · Der'},
  {id: 'fg-izq', row: 1, col: 0, x: 22, y: 88, libre: 'en la mitad izquierda', toma: '',    txt: 'Frente · Izq'},
  {id: 'fg-cen', row: 1, col: 1, x: 50, y: 88, libre: 'en el centro',          toma: '',    txt: 'Frente · Centro'},
  {id: 'fg-der', row: 1, col: 2, x: 78, y: 88, libre: 'en la mitad derecha',   toma: '',    txt: 'Frente · Der'}
];

// colores del tablero según la altura del sol (y en %): de arriba, más claro; abajo, ocaso
const SOL_TONOS = [
  [22, {c1: '#CFE4FF', c2: '#EBF3FF', c3: '#F8FAFF', far: '#BBD3F6', mid: '#92B6EC', near: '#5E87D4', ground: '#E5EEFA', road: '#C6D6EE', sun: '#FFE58F'}],
  [34, {c1: '#BCD8FF', c2: '#FBEFD2', c3: '#FFE9B8', far: '#C4CBEA', mid: '#9AA6DE', near: '#6B7CC4', ground: '#F1E9DE', road: '#D2CBD8', sun: '#FFD65C'}],
  [45, {c1: '#F5896B', c2: '#FDBB84', c3: '#FFE8BA', far: '#D98E86', mid: '#A3657A', near: '#6B4466', ground: '#EAC8B7', road: '#BC9395', sun: '#FF7F5C'}],
  [58, {c1: '#D9535A', c2: '#F58A5A', c3: '#FFCB80', far: '#A8637E', mid: '#6F4470', near: '#43305F', ground: '#C0949C', road: '#86657F', sun: '#FF5A4F'}]
];
const mezclaHex = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function tonosSol(y) {
  const n = SOL_TONOS.length;
  if (y <= SOL_TONOS[0][0]) return SOL_TONOS[0][1];
  for (let i = 1; i < n; i++) if (y <= SOL_TONOS[i][0]) {
    const [y0, a] = SOL_TONOS[i - 1], [y1, b] = SOL_TONOS[i], k = (y - y0) / (y1 - y0);
    return Object.fromEntries(Object.keys(a).map(c => [c, mezclaHex(a[c], b[c], k)]));
  }
  return SOL_TONOS[n - 1][1];
}
function aplicarSolTablero(L, pos) {
  const norm = (pos.x - 50) / 46, baja = (pos.y - SOL_LIM.y0) / (SOL_LIM.y1 - SOL_LIM.y0);
  const vivo = pos.fijo && S.fam !== 'spot' && /^(dia|atardecer)$/.test(S.cielo || 'dia');
  L.style.setProperty('--sol-x', pos.x.toFixed(2) + '%');
  L.style.setProperty('--sol-y', pos.y.toFixed(2) + '%');
  L.style.setProperty('--sh-dx', (-norm * (10 + baja * 26)).toFixed(1) + 'px');
  L.style.setProperty('--sh-skew', (norm * (16 + baja * 30)).toFixed(1) + 'deg');
  L.style.setProperty('--sh-sx', (1 + Math.abs(norm) * .2 + (pos.fijo ? baja * .4 : 0)).toFixed(2));
  L.classList.toggle('sol-vivo', vivo);
  const t = vivo ? tonosSol(pos.y) : null;
  ['c1', 'c2', 'c3', 'sun'].forEach(c => t ? L.style.setProperty('--sol-' + c, t[c]) : L.style.removeProperty('--sol-' + c));
  ['far', 'mid', 'near', 'ground', 'road'].forEach(c => t ? L.style.setProperty('--st-' + c, t[c]) : L.style.removeProperty('--st-' + c));
  const b = L.querySelector('.luz-foco');
  if (b) b.dataset.nivel = S.cielo === 'noche' ? 'Luna' : S.cielo === 'blanco' ? 'Luz' : SOL_NIVEL[pos.nivel].n;
}
// deja el sol donde se soltó y pone el cielo que le toca a esa altura
function dejarSol(x, y) {
  x = Math.max(SOL_LIM.x0, Math.min(SOL_LIM.x1, x)); y = Math.max(SOL_LIM.y0, Math.min(SOL_LIM.y1, y));
  cambio(() => {
    F.sol = {x: +x.toFixed(1), y: +y.toFixed(1)};
    if (/^(dia|atardecer)$/.test(S.cielo || 'dia')) S.cielo = y >= SOL_BAJO ? 'atardecer' : 'dia';
    if (!F.luz) F.luz = 'integrada';
  });
  aviso(S.cielo === 'noche' ? 'Luna en su lugar' : S.cielo === 'blanco' ? 'Dirección de la luz cambiada' : 'Luz: ' + SOL_NIVEL[solPos().nivel].n.toLowerCase());
}

function asegurarLienzo(L) {
  if (L._dom) return L._dom;
  L.innerHTML = `<div class="escena t-normal">
      <div class="lienzo-cielo" aria-hidden="true"><i class="c-dia"></i><i class="c-atardecer"></i><i class="c-noche"></i><i class="c-blanco"></i><i class="c-sol"></i></div>
      <div class="lienzo-stage"></div>
      <div class="fundido-tab" aria-hidden="true"></div>
      <button type="button" class="cielo-tap" data-sky-tap aria-label="Toca el cielo para cambiar entre día, atardecer y noche" title="Toca para cambiar el cielo"></button>
      <div class="spot-piso" aria-hidden="true"></div>
      <div class="regla-tercios" aria-hidden="true"></div>
      <div class="slots-capa" aria-hidden="true">${SLOTS_TAB.map(s => `<div class="slot-tab${s.row === 0 ? ' is-back' : ''}" data-slot="${s.id}"><span>${s.txt}</span></div>`).join('')}</div>
      <div class="ef-atras" aria-hidden="true"></div>
      <div class="accion"><div class="suj-fila"></div><span class="suj-sombra" aria-hidden="true"></span></div>
      <div class="ef-frente" aria-hidden="true"></div>
      <div class="fx-puf" aria-hidden="true"></div>
    </div>
    <img class="ref-calco" alt="" aria-hidden="true" hidden>
    <div class="zona-txt" hidden></div>
    <button type="button" class="luz-foco" data-sol-drag aria-label="Sol: arrástralo o muévelo con las flechas. Más abajo, más atardecer" title="Arrastra: más abajo, más atardecer"></button>`;
  const hud = $('#lienzoHud');
  L._dom = {
    escena: L.querySelector('.escena'),
    stage: L.querySelector('.lienzo-stage'),
    luz: L.querySelector('.luz-foco'),
    efAtras: L.querySelector('.ef-atras'),
    efFrente: L.querySelector('.ef-frente'),
    accion: L.querySelector('.accion'),
    fila: L.querySelector('.suj-fila'),
    fx: L.querySelector('.fx-puf'),
    calco: L.querySelector('.ref-calco'),
    zt: L.querySelector('.zona-txt'),
    hudIzq: hud?.querySelector('.hud-izq'),
    hudDer: hud?.querySelector('.hud-der'),
    fondoSig: '', efSig: '', hudSig: '', luzIco: '', listo: false
  };
  return L._dom;
}

function pufEnTablero(L, xPct, yPct) {
  if (sinMov() || !L._dom) return;
  const d = document.createElement('div');
  d.className = 'puf-burst';
  d.style.left = xPct + '%';
  d.style.top = yPct + '%';
  d.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
  L._dom.fx.appendChild(d);
  setTimeout(() => d.remove(), 300);
}

function reconciliarSujetos(fila, items, x, animado) {
  const quieto = !animado || sinMov();
  const activos = new Map();
  const prevLeft = new Map();
  fila.querySelectorAll(':scope > .sujeto[data-ir]').forEach(el => {
    if (el.dataset.exiting === '1') return;
    activos.set(el.dataset.ir, el);
    if (!quieto) prevLeft.set(el.dataset.ir, el.getBoundingClientRect().left);
  });

  const deseados = new Set(items.map(it => it.ir));
  activos.forEach((el, ir) => {
    if (deseados.has(ir)) return;
    activos.delete(ir);
    clearTimeout(el._tEnt);
    if (quieto) { el.remove(); return; }
    const ox = el.offsetLeft;
    el.dataset.exiting = '1';
    el.tabIndex = -1;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = ox + 'px';
    el.classList.remove('entrando', 'ent-der', 'selPz', 'anim-drop');
    el.classList.add('saliendo');
    el._tSal = setTimeout(() => { el.remove(); }, 210);
  });

  const orden = [];
  items.forEach(it => {
    let el = activos.get(it.ir);
    const esNuevo = !el;
    if (esNuevo) {
      el = document.createElement('button');
      el.type = 'button';
      el.dataset.ir = it.ir;
      const f = faseDe(it.ir);
      el.style.setProperty('--fase', f.idle);
    }
    const mantener = ['selPz', 'entrando', 'ent-der', 'salta', 'anim-drop', 'anim-celebrate', 'is-dragging'].filter(c => el.classList.contains(c));
    el.className = it.cls + (mantener.length ? ' ' + mantener.join(' ') : '');
    el.setAttribute('aria-label', it.label);
    if (it.title) el.title = it.title; else el.removeAttribute('title');
    if (el.dataset.sig !== it.sig) {
      el.innerHTML = it.html;
      el.dataset.sig = it.sig;
    }
    if (esNuevo && !quieto) {
      el.classList.add('anim-drop');
      clearTimeout(el._tEnt);
      el._tEnt = setTimeout(() => { el.classList.remove('anim-drop'); }, 460);
    }
    orden.push(el);
  });

  orden.forEach((el, idx) => {
    const ref = [...fila.children].filter(n => n.dataset.exiting !== '1')[idx] || null;
    if (el !== ref) fila.insertBefore(el, ref);
  });

  if (!quieto) {
    orden.forEach(el => {
      const antes = prevLeft.get(el.dataset.ir);
      if (antes == null) return;
      const dx = antes - el.getBoundingClientRect().left;
      if (Math.abs(dx) < 2) return;
      if (el._flipAnim) el._flipAnim.cancel();
      if (typeof el.animate === 'function') {
        el._flipAnim = el.animate(
          [{transform: `translateX(${dx.toFixed(1)}px)`}, {transform: 'translateX(0)'}],
          {duration: 280, easing: 'cubic-bezier(.22, 1, .36, 1)'}
        );
      }
    });
  }
}

const PLUMBOB_SVG = '<svg class="suj-plumbob" viewBox="0 0 18 26" aria-hidden="true"><polygon points="9,1 17,13 9,25 1,13" fill="#E2E92D" stroke="#031163" stroke-width="2"/></svg>';

function pintarLienzo() {
  const [w, h] = AR[F.fmt];
  const L = $('#lienzo');
  const D = asegurarLienzo(L);
  const fo = M.FONDOS[S.fondo];
  const cielo = S.cielo || 'dia';
  const famCls = S.fam === 'spot' ? 'es-spot' : (S.fam === 'vineta' ? 'es-vineta ' : '') + 'cielo-' + cielo;
  const keepShow = L.classList.contains('show-slots') ? ' show-slots' : '';
  L.className = 'lienzo ' + famCls + keepShow;
  aplicarSolTablero(L, solPos());
  L.classList.toggle('con-fundido', !!F.fundido && S.fam !== 'spot');
  L.style.aspectRatio = `${w}/${h}`;
  L.style.maxWidth = h > w ? `min(100%, max(220px, calc(48vh * ${w / h})))` : '';
  $('#lienzoMarco')?.classList.toggle('es-vertical', h > w);

  const tm = distTm(), cr = creaTm();
  const choque = M.choqueTexto();

  if (D.fondoSig !== S.fondo) {
    D.stage.innerHTML = escenarioSvg(S.fondo);
    D.fondoSig = S.fondo;
  }

  const escTomaCls = 'escena t-' + (cr || 'normal');
  if (D.escena.className !== escTomaCls) D.escena.className = escTomaCls;

  const verCalco = !!(F.ref && F.ref.usar && F.ref.calco && refUrl);
  if (D.calco) {
    D.calco.hidden = !verCalco;
    if (verCalco && D.calco.getAttribute('src') !== refUrl) D.calco.src = refUrl;
    else if (!verCalco && D.calco.hasAttribute('src')) D.calco.removeAttribute('src');
  }

  if (F.texto) {
    D.zt.hidden = false;
    D.zt.className = 'zona-txt' + (choque ? ' alerta' : '');
    D.zt.style.cssText = ZONA[F.texto];
    const ztHtml = `<b>${choque ? ph('warning') : ''}Texto aquí</b><i></i><i></i><i></i>`;
    if (D.zt.innerHTML !== ztHtml) D.zt.innerHTML = ztHtml;
  } else {
    D.zt.hidden = true;
  }

  const palRopa = (S.pal || []).filter(c => !/^#(FFFFFF|F[0-9A-F]{5})$/i.test(c));
  const colPersona = i => palRopa[i % palRopa.length] || ['#0332C6', '#00AEB8', '#FF7768', '#031163'][i % 4];

  // Fichas modernas minimalistas con íconos Phosphor Duotone y colores reales (sin muñecos SVG)
  const items = [];
  const totalSuj = (S.pz.v ? 1 : 0) + (S.pz.p ? S.n + S.pets.length : 0);
  if (S.pz.v) {
    const colorV = hexDe(F.vcolor);
    const claroV = esClaro(colorV);
    const nomV = cap(F.vtipo);
    const subV = sinHex(F.vcolor);
    items.push({
      ir: 'veh',
      esVeh: true,
      cls: `sujeto suj-veh${claroV ? ' es-claro' : ''} fg`,
      label: `${nomV} ${subV} (${LIB_T[F.libre] || 'al centro'}) — arrastra para mover o toca para editar`,
      title: `${nomV} ${subV}`,
      sig: `v|${F.vtipo}|${colorV}|${totalSuj >= 4 ? 1 : 0}`,
      html: `${PLUMBOB_SVG}<span class="chip-card chip-veh" style="background:${colorV}"><span class="chip-ico">${ph(VEH_ICO[F.vtipo] || 'car-profile')}</span><span class="chip-txt"><b>${esc(nomV)}</b><small>${esc(subV)}</small></span></span>`
    });
  }
  if (S.pz.p) {
    S.people.forEach((p, i) => {
      const ropa = colPersona(i);
      const piel = pielHex(p.piel);
      const pIco = p.incl === 'silla de ruedas' ? 'wheelchair' : p.edad === 'bebé' ? 'baby' : p.en === 'v' ? 'steering-wheel' : 'user';
      const nom = totalSuj >= 4 ? `P${i + 1}` : `Persona ${i + 1}`;
      const sub = p.en === 'v' ? 'En carro' : (p.emo && p.emo !== 'según la escena' ? cap(p.emo) : (p.gen !== 'no especificado' ? cap(p.gen) : cap(p.edad)));
      items.push({
        ir: 'p' + i,
        cls: `sujeto suj-per${esClaro(ropa) ? ' ropa-clara' : ''} fg`,
        label: `Persona ${i + 1} (${sub}, ${LIB_T[F.libre] || 'al centro'}) — arrastra para mover o toca para editar`,
        title: `Persona ${i + 1} · ${sub} · piel ${p.piel}`,
        sig: `p|${pIco}|${piel}|${ropa}|${nom}|${sub}`,
        html: `${PLUMBOB_SVG}<span class="chip-card chip-per"><span class="chip-ava" style="background:${ropa}">${ph(pIco)}<i class="chip-piel" style="background:${piel}"></i></span><span class="chip-txt"><b>${esc(nom)}</b><small>${esc(sub)}</small></span></span>`
      });
    });
    S.pets.forEach((m, i) => {
      const colM = Fig.PCOL[m.col] || '#D9935A';
      const claroM = esClaro(colM);
      items.push({
        ir: 'm' + i,
        cls: `sujeto suj-pet${claroM ? ' es-claro' : ''} fg`,
        label: `${cap(m.tipo)} (${m.tam}, ${LIB_T[F.libre] || 'al centro'}) — arrastra para mover o toca para editar`,
        title: `${cap(m.tipo)} · ${m.tam} · ${m.col}`,
        sig: `m|${m.tipo}|${colM}|${m.tam}`,
        html: `${PLUMBOB_SVG}<span class="chip-card chip-pet"><span class="chip-ava" style="background:${colM}">${ph(PET_ICO[m.tipo] || 'paw-print')}</span><span class="chip-txt"><b>${esc(cap(m.tipo))}</b><small>${esc(cap(m.tam))}</small></span></span>`
      });
    });
  }

  // Posición horizontal y escala automática para que 1..6 fichas quepan en escritorio (1440) y móvil (375)
  const baseX = POS[F.libre] || 50;
  const esLado = baseX !== 50;
  const boardW = L.clientWidth || (innerWidth <= 640 ? 330 : 490);
  const maxRowW = (esLado ? .50 : .88) * boardW;
  const estW = (S.pz.v ? 110 : 0) + (S.pz.p ? S.n * (totalSuj >= 4 ? 74 : 92) + S.pets.length * 82 : 0) + Math.max(0, totalSuj - 1) * 7;
  let fit = Math.max(.46, Math.min(1, maxRowW / Math.max(1, estW)));
  if (F.fmt === '9:16' && totalSuj >= 2) fit = Math.min(fit, .72);
  const lim = esLado ? Math.max(24, Math.min(30, Math.round((estW * fit / 2 / boardW) * 100) + 5)) : 22;
  const x = baseX === 50 ? 50 : Math.min(100 - lim, Math.max(lim, baseX));

  const escCls = /^(gpg|c_planeta|c_isometrica|c_aire)$/.test(tm || cr) ? ' esc-lejos'
    : /^(pp|pd)$/.test(tm) ? ' esc-muy-cerca'
    : /^(pa|pm|c_hombro|c_angular)$/.test(tm || cr) ? ' esc-cerca' : '';
  const luzCls = F.luz ? ` con-luz${F.luz === 'marcada' ? ' luz-fuerte' : ''}` : '';

  D.accion.hidden = !items.length;
  D.accion.className = `accion${escCls}${luzCls}`;
  D.accion.style.left = x + '%';
  D.accion.style.setProperty('--fit-s', fit.toFixed(3));
  reconciliarSujetos(D.fila, items, x, D.listo);

  // Sol / Luna arrastrable: siempre disponible en escenas con cielo
  const verSol = S.fam !== 'spot';
  D.luz.className = `luz-foco${F.sol ? ' fija' : ''}${verSol ? ' ver' : ''}${F.luz ? ' activa' : ''}${F.luz === 'marcada' ? ' fuerte' : ''}`;
  const icoLuz = cielo === 'noche' ? 'moon' : 'sun';
  if (D.luzIco !== icoLuz) { D.luz.innerHTML = ph(icoLuz); D.luzIco = icoLuz; }

  const efSig = cr ? `${cr}|${x}` : '';
  if (D.efSig !== efSig) {
    const ef = cr ? efectoToma(cr, x) : {};
    D.efAtras.innerHTML = ef.atras || '';
    D.efFrente.innerHTML = ef.frente || '';
    D.efSig = efSig;
  }

  // HUD interactivo superior (Lugar · Cielo · Luz + Cámara rápida · Formato)
  const luzCorta = F.luz === 'integrada' ? 'Luz integrada' : F.luz === 'marcada' ? 'Luz marcada' : '';
  const camNom = cr === 'c_contra' ? 'Abajo' : cr === 'c_picado' ? 'Arriba' : tm === 'pm' ? 'Cerca' : tm === 'gpg' ? 'Lejos' : (tm || cr) ? cap(tomaTxt()).slice(0, 12) : 'Cámara';
  const cieloHud = F.sol && /^(dia|atardecer)$/.test(cielo) ? SOL_NIVEL[solPos().nivel].n : cap(CIELO_T[cielo]);
  const hudSig = [S.fam, S.fondo, cieloHud, tm, cr, luzCorta, F.fmt].join('|');
  if (D.hudSig !== hudSig && D.hudIzq && D.hudDer) {
    D.hudIzq.innerHTML = [
      `<button type="button" class="hud-chip" data-hud="${S.fam === 'spot' ? 'fam' : 'fondo'}">${ph(S.fam === 'spot' ? 'selection-background' : (FONDO_ICO[S.fondo] || 'map-pin'))}<span>${esc(S.fam === 'spot' ? 'Fondo blanco' : fo.n)}</span></button>`,
      S.fam !== 'spot' ? `<button type="button" class="hud-chip" data-hud="cielo">${ICO_CIELO[cielo]}<span>${esc(cieloHud)}</span></button>` : '',
      luzCorta ? `<button type="button" class="hud-chip" data-hud="luz">${ph('sun-dim')}<span>${esc(luzCorta)}</span></button>` : ''
    ].filter(Boolean).join('');
    D.hudDer.innerHTML = [
      S.fam !== 'spot' ? `<button type="button" class="hud-chip hud-cam" data-cam-ciclo title="Toca para alternar ángulo de cámara">${ph('camera')}<span>${esc(camNom)}</span></button>` : ''
    ].filter(Boolean).join('');
    D.hudSig = hudSig;
  }

  D.listo = true;
  L.setAttribute('aria-label', `Tablero interactivo: ${FAM_T[S.fam]}, ${M.FMTN[F.fmt]}`);
  if (typeof marcarSel === 'function' && selPz) requestAnimationFrame(marcarSel);
  $('#pie').textContent = S.fam === 'spot'
    ? 'Arrastra fichas para moverlas o tócalas para editarlas.'
    : 'Arrastra el sol o las fichas · toca el cielo para cambiarlo.';
  pintarBarraLienzo();
}
function pintarBarraLienzo() {
  const bar = $('#lienzoBar');
  if (!bar) return;
  const fmts = [['banner','Banner'],['16:9','16:9'],['1:1','1:1'],['4:5','4:5'],['9:16','9:16']];
  const pal = S.pal.length ? `<button type="button" class="bar-pal" data-palbtn title="Paleta SURA activa — clic para editar" aria-label="Editar paleta de colores">${S.pal.slice(0, 6).map(c => `<i style="background:${c}"></i>`).join('')}</button>` : '';
  bar.innerHTML = fmts.map(([v, t]) => `<button type="button" data-qfmt="${v}" aria-pressed="${F.fmt === v}">${t}</button>`).join('') + pal;
}

/* ---------- pasos para ChatGPT ---------- */
let pasoVisto = null, tCtaOk = null;
function actualizarCtaPrincipal(pasos) {
  const bHero = $('#bCopiarHero'), bMov = $('#bmCopiar'), meta = $('#ctaMeta');
  const conRef = !!(F.ref && F.ref.usar);
  if (!pasos.length) {
    if (bHero) { bHero.disabled = true; bHero.querySelector('span').textContent = 'Copiar prompt'; }
    if (bMov) { bMov.disabled = true; bMov.querySelector('span').textContent = 'Copiar prompt'; }
    if (meta) meta.textContent = 'Agrega personas, lugar o vehículo para empezar.';
    return;
  }
  const uno = pasos.length === 1;
  const sig = uno ? 0 : Math.max(0, pasos.findIndex(p => !S.done[p.id]));
  const lbl = uno ? (pasos[0].btn || 'Copiar prompt') : `Copiar paso ${sig + 1} de ${pasos.length}`;
  if (bHero) { bHero.disabled = false; bHero.dataset.sig = String(sig); if (!bHero.classList.contains('copiado')) bHero.querySelector('span').textContent = lbl; }
  if (bMov) { bMov.disabled = false; bMov.dataset.sig = String(sig); if (!bMov.classList.contains('copiado')) bMov.querySelector('span').textContent = uno ? 'Copiar prompt' : `Paso ${sig + 1}/${pasos.length}`; }
  if (meta) {
    if (uno) meta.textContent = conRef ? 'Pégalo en ChatGPT con tu imagen + referencias del banco' : 'Pégalo en un chat nuevo junto con las referencias';
    else meta.textContent = `${pasos.filter(p => S.done[p.id]).length} de ${pasos.length} pasos listos`;
  }
}
function confirmarCopiaCta() {
  clearTimeout(tCtaOk);
  const btns = [$('#bCopiarHero'), $('#bmCopiar')].filter(Boolean);
  btns.forEach(b => { b.classList.add('copiado'); const sp = b.querySelector('span'); if (sp) sp.textContent = '¡Prompt copiado!'; });
  tCtaOk = setTimeout(() => {
    btns.forEach(b => b.classList.remove('copiado'));
    actualizarCtaPrincipal(M.pasos());
  }, 1800);
}
function pintarPasos() {
  const pasos = M.pasos();
  actualizarCtaPrincipal(pasos);
  const caja = $('#pasos');
  if (!pasos.length) { caja.innerHTML = '<div class="paso"><p>Agrega personas, un fondo o un vehículo para armar el prompt.</p></div>'; return; }
  const uno = pasos.length === 1;
  caja.className = uno ? '' : 'pasos';
  const ICO_COPIAR = ph('copy');
  const conRef = !!(F.ref && F.ref.usar);
  const btnRefArr = conRef ? '<button class="btn linea" data-refarreglo>Copiar arreglo: más parecida a mi referencia</button>' : '';
  const despues = `<div class="e-acciones"><button class="btn linea" data-check>Copiar check</button>${S.fam !== 'spot' ? '<button class="btn linea" data-grano>Copiar arreglo de grano</button>' : ''}${btnRefArr}</div>
        <p class="e-nota">Pega <b>check</b> en el mismo chat para que revise la imagen: no puede hacerlo en el mismo mensaje en que dibuja.${S.fam !== 'spot' ? ' Si salió lisa o con grano en las personas, pega el arreglo de grano.' : ''}</p>`;
  if (uno) {
    const p = pasos[0];
    caja.innerHTML = `
    <div class="paso entrega ${S.done[p.id] ? 'hecho' : ''}">
      <section class="e-paso e-copiar-sec">
        <h4>Pega el prompt en un chat nuevo de ChatGPT</h4>
        <div class="fila">
          <button class="btn linea" data-copiar="0">${ICO_COPIAR}${esc(p.btn)}</button>
          ${p.alt ? `<button class="btn linea" data-alt="0">${esc(p.alt[0])}</button>` : ''}
        </div>
      </section>
      ${p.refs ? `<section class="e-paso e-refs-texto"><h4>${conRef ? 'Adjunta tu imagen y estas del banco, en el mismo mensaje' : 'Adjunta en el mismo mensaje estas ilustraciones del banco'}</h4><ul class="refs">${conRef ? '<li><b>Tu imagen de referencia</b> (primero en ChatGPT)</li>' : ''}${p.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>${conRef ? '<p class="e-nota">Primero tu imagen, luego las del banco. Así ChatGPT sabe cuál es la guía de composición y cuál la de estilo.</p>' : ''}</section>` : ''}
      <section class="e-paso e-despues">
        <h4>Cuando salga la imagen</h4>
        ${despues}
      </section>
    </div>`;
    if (window.refsBanco) window.refsBanco(caja); // referencias del banco (solo con el kit)
    caja.insertAdjacentHTML('beforeend', `<label class="soltar-atajo" tabindex="0"><input type="file" accept="image/*" class="solo-lector" data-atajo-img>${ph('image')}<div><b>¿Ya tienes la imagen de ChatGPT?</b> <span>Suéltala aquí o pega con Ctrl+V para revisarla.</span></div></label>`);
    return;
  }
  caja.innerHTML = `<p class="resumen">${esc(M.resumen())}</p>` + pasos.map((p, i) => `
    <div class="paso ${S.done[p.id] ? 'hecho' : ''}" data-id="${p.id}">
      <h3><span class="n">${S.done[p.id] ? '✓' : i + 1}</span>${esc(p.t)}</h3>
      <p>${esc(p.d)}</p>
      ${p.refs ? `<p><b>Adjunta del banco:</b></p><ul class="refs">${p.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
      <div class="fila">
        <button class="btn prim" data-copiar="${i}">${ICO_COPIAR}${esc(p.btn)}</button>
        ${p.alt ? `<button class="btn linea" data-alt="${i}">${esc(p.alt[0])}</button>` : ''}
      </div>
      ${p.id === 'inicio' ? '' : `<div class="e-despues-mini">${(() => { let d = /^(r|u)$/.test(p.id) ? despues : despues.replace(/<button class="btn linea" data-refarreglo>[^<]*<\/button>/, ''); if (/^(p|v)$/.test(p.id)) d = d.replace(/<button class="btn linea" data-grano>[^<]*<\/button>/, '').replace(/ Si salió lisa[^<]*/, ''); return d; })()}</div>`}
    </div>`).join('');
  if (window.refsBanco) window.refsBanco(caja); // referencias del banco (solo con el kit local)
  caja.insertAdjacentHTML('beforeend', `<label class="soltar-atajo" tabindex="0"><input type="file" accept="image/*" class="solo-lector" data-atajo-img>${ph('image')}<div><b>¿Ya tienes la imagen de ChatGPT?</b> <span>Suéltala aquí o pega con Ctrl+V para revisarla.</span></div></label>`);
}
async function copiar(texto, msj) {
  try { await navigator.clipboard.writeText(texto); aviso(msj || 'Copiado'); }
  catch (e) {
    const t = document.createElement('textarea'); t.value = texto; t.style.position = 'fixed'; t.style.opacity = 0;
    document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (x) {}
    t.remove(); aviso(ok ? (msj || 'Copiado') : 'No se pudo copiar. Abre «Ver el prompt completo» y cópialo a mano.');
  }
}

/* ---------- revisión ---------- */
let revi = null; // {piezas, pieza, estado, probs:Set, nota}
const zonaSoltar = (compacta) => `<label class="soltar${compacta ? ' compacta' : ''}" tabindex="0">
    <input type="file" accept="image/*" id="revImg" class="solo-lector">
    ${ph('cloud-arrow-up')}
    <b>${compacta ? '¿Ya tienes la imagen? Suéltala aquí para revisarla' : 'Suelta aquí la imagen que te dio ChatGPT'}</b>
    <span>o haz clic para elegirla · también puedes pegarla con Ctrl+V</span>
  </label>`;
function pintarComparacion(r) {
  const [w, h] = AR[F.fmt];
  const res = r.analisis || [];
  const ic = {ok: '✓', ojo: '!', info: 'i'};
  return `<div class="comparar">
      <div class="comp-marcos" style="--ar:${w}/${h}">
        <figure><div class="lienzo comp-boceto" aria-hidden="true">${$('#lienzo').innerHTML}</div><figcaption>Tu boceto</figcaption></figure>
        <figure class="comp-img${r.encima ? ' encima' : ''}"><img src="${r.foto}" alt="Imagen que entregó ChatGPT"><div class="lienzo comp-capa" aria-hidden="true">${$('#lienzo').innerHTML}</div><figcaption>La imagen</figcaption></figure>
      </div>
      <div class="comp-barra">
        <button class="btn linea chico" data-encima aria-pressed="${!!r.encima}">${r.encima ? 'Quitar el boceto encima' : 'Poner el boceto encima'}</button>
        <button class="btn suave chico" data-otraimg>Cambiar imagen</button>
        <button class="btn linea chico" data-expandir aria-expanded="${!!r.ex}">Expandir el fondo</button>
      </div>
      ${r.ex ? panelExpandir(r.ex) : ''}
      ${res.length ? `<ul class="chequeo">${res.map(x => `<li class="${x.t}"><i aria-hidden="true">${ic[x.t]}</i><div><b>${esc(x.tit)}</b><span>${x.txt}</span></div></li>`).join('')}</ul>` : '<p class="nota">Revisando la imagen…</p>'}
    </div>`;
}
function pintarRevision() {
  const caja = $('#revision'), dot = $('#dotRevisar');
  if (dot) dot.hidden = !(revi && (revi.foto || Object.keys(S.done).length));
  if (!revi) { caja.innerHTML = `<div class="revi"><h3>Revisar imagen terminada</h3>${zonaSoltar(false)}<p class="nota">Sube o pega la imagen que generó ChatGPT para compararla con tu boceto, revisar paleta y espacio de texto, o expandir el fondo.</p></div>`; return; }
  const r = revi;
  let h = `<div class="revi"><h3>¿Cómo salió en ChatGPT?</h3>`;
  h += r.foto ? pintarComparacion(r) : zonaSoltar(false);
  if (r.piezas.length > 1) h += `<div class="chips">${r.piezas.map(p => `<button data-pieza="${esc(p)}" aria-pressed="${p === r.pieza}">${esc(p)}</button>`).join('')}</div>`;
  if (r.estado === 'guardado') h += `<p class="nota">Guardado. ${F.learnOn ? 'Lo tendremos en cuenta en los próximos prompts.' : ''}</p>`;
  else if (r.estado !== 'mal') h += `<div class="fila" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn prim" data-rev="ok">Salió bien</button><button class="btn linea" data-rev="mal">Hay que corregir</button></div>`;
  else {
    h += `<p class="nota">Marca lo que falló. Te armo un prompt corto que corrige solo eso.</p>
      <div class="chips">${M.PROB.map(p => `<button data-prob="${p[0]}" aria-pressed="${r.probs.has(p[0])}">${esc(p[1])}</button>`).join('')}</div>
      <textarea id="revNota" placeholder="Otra cosa que corregir (opcional)">${esc(r.nota)}</textarea>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn prim" data-rev="corregir" ${r.probs.size || r.nota.trim() ? '' : 'disabled'}>Copiar corrección</button><button class="btn linea" data-rev="cancelar">Cancelar</button></div>`;
  }
  h += `<label><input type="checkbox" id="learnOn" ${F.learnOn ? 'checked' : ''}> Usar lo aprendido en los próximos prompts</label></div>`;
  caja.innerHTML = h;
  if (r.ex) dibujarEx();
}

/* ---------- imagen terminada: leer, revisar y guardar ---------- */
const cargarImg = src => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
function reducir(img, ancho, calidad) {
  const c = document.createElement('canvas'), k = Math.min(1, ancho / img.naturalWidth);
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', calidad);
}
const RAZON = r => { const t = [[2,1,'2:1'],[16,9,'16:9'],[1,1,'1:1'],[4,5,'4:5'],[9,16,'9:16'],[3,2,'3:2'],[2,3,'2:3']].map(([a, b, n]) => [Math.abs(a / b - r), n]).sort((x, y) => x[0] - y[0])[0]; return t[0] < .04 ? t[1] : r.toFixed(2) + ':1'; };
function analizar(img) {
  const out = [];
  // formato
  const [w, h] = AR[F.fmt], pedido = w / h, real = img.naturalWidth / img.naturalHeight;
  const dif = Math.abs(real - pedido) / pedido;
  out.push(dif < .03 ? {t: 'ok', tit: 'Formato', txt: `Es ${RAZON(real)}, como pediste.`}
    : {t: 'ojo', tit: 'Formato', txt: `La imagen es ${RAZON(real)} y pediste ${M.FMTN[F.fmt]}. Al recortarla se puede perder parte de la escena.`});
  // muestreo
  const W = 96, H = Math.max(8, Math.round(W / real));
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(img, 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const pal = M.PAL.map(([n, hx]) => [n, hx, [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16))]);
  const lum = new Float32Array(W * H);
  let enPal = 0, contados = 0; const fuera = {};
  for (let i = 0; i < W * H; i++) {
    const R = d[i * 4], G = d[i * 4 + 1], B = d[i * 4 + 2];
    lum[i] = .2126 * R + .7152 * G + .0722 * B;
    if (R > 236 && G > 236 && B > 236) continue;           // blanco de fondo: no cuenta
    contados++;
    let mejor = 1e9;
    for (const [, , [r2, g2, b2]] of pal) { const rm = (R + r2) / 2, dd = (2 + rm / 256) * (R - r2) ** 2 + 4 * (G - g2) ** 2 + (2 + (255 - rm) / 256) * (B - b2) ** 2; if (dd < mejor) mejor = dd; }
    if (Math.sqrt(mejor) < 95) enPal++;
    else { const k = [R, G, B].map(v => v >> 5).join(','); fuera[k] = (fuera[k] || 0) + 1; }
  }
  const pct = contados ? Math.round(enPal / contados * 100) : 100;
  const top = Object.entries(fuera).sort((a, b) => b[1] - a[1]).slice(0, 4).filter(([, n]) => n / (contados || 1) > .015)
    .map(([k]) => '#' + k.split(',').map(v => ((+v << 5) + 16).toString(16).padStart(2, '0')).join(''));
  const muestras = top.map(c => `<i class="sw-mini" style="background:${c}" title="${c}"></i>`).join('');
  out.push(pct >= 80 ? {t: 'ok', tit: 'Paleta', txt: `El ${pct} % del color está en la paleta SURA.`}
    : {t: 'ojo', tit: 'Paleta', txt: `Solo el ${pct} % del color está en la paleta SURA.${top.length ? ` Colores que se salen: <span class="sws-mini">${muestras}</span>` : ''}`});
  // detalle (bordes) por zona
  const borde = new Float32Array(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; borde[i] = Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + W] - lum[i - W]); }
  const media = (x0, x1, y0, y1) => { let t = 0, n = 0; for (let y = Math.floor(y0 * H); y < Math.ceil(y1 * H); y++) for (let x = Math.floor(x0 * W); x < Math.ceil(x1 * W); x++) { t += borde[y * W + x] || 0; n++; } return t / (n || 1); };
  const total = media(0, 1, 0, 1) || 1;
  if (F.texto) {
    const z = {'mitad izquierda': [0, .42, 0, 1], 'mitad derecha': [.58, 1, 0, 1], 'parte superior': [0, 1, 0, .3]}[F.texto];
    const rel = media(...z) / total;
    out.push(rel < .6 ? {t: 'ok', tit: 'Espacio para texto', txt: `La zona ${esc(TXT_T[F.texto])} quedó despejada.`}
      : {t: 'ojo', tit: 'Espacio para texto', txt: `La zona ${esc(TXT_T[F.texto])} tiene bastante detalle. El texto puede quedar difícil de leer.`});
  }
  // dónde quedó la acción: centro de masa del detalle
  let sx = 0, st = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = borde[y * W + x]; sx += v * x; st += v; }
  const cx = st ? sx / st / W * 100 : 50, quiero = POS[F.libre];
  const lado = v => v < 40 ? 'a la izquierda' : v > 60 ? 'a la derecha' : 'al centro';
  out.push(Math.abs(cx - quiero) < 15 ? {t: 'ok', tit: 'Acción', txt: `Quedó ${lado(cx)}, donde la pediste.`}
    : {t: 'ojo', tit: 'Acción', txt: `Pediste la acción ${lado(quiero)} y el peso de la imagen quedó ${lado(cx)}.`});
  out.push({t: 'info', tit: 'Lo que no se puede medir', txt: 'Estilo, rostros, placas y número de personas: revísalos tú y márcalos abajo si algo falló.'});
  return out;
}
async function recibirImagen(archivo) {
  if (!archivo || !/^image\//.test(archivo.type)) return aviso('Ese archivo no es una imagen.');
  const url = URL.createObjectURL(archivo);
  try {
    const img = await cargarImg(url);
    if (!revi) { const p = M.pasos().find(x => x.rev); revi = {piezas: p ? p.rev : ['escena'], pieza: p ? p.rev[p.rev.length - 1] : 'escena', estado: '', probs: new Set(), nota: ''}; }
    revi.foto = reducir(img, 900, .85);
    revi.grande = reducir(img, 1600, .92);
    revi.analisis = analizar(img);
    // miniatura para Mis ilustraciones
    const lista = biblio(), nombre = M.nombreChat();
    if (!lista.some(x => x.nombre === nombre)) guardarEnBiblio();
    const l2 = biblio(), it = l2.find(x => x.nombre === nombre);
    if (it) { it.foto = reducir(img, 240, .72); guardarLS(BIBLIO, l2); }
    pintarRevision();
    cambiarTab('revisar');
    $('#revision').scrollIntoView({behavior: 'smooth', block: 'nearest'});
    aviso('Imagen guardada en Mis ilustraciones');
  } catch (e) { aviso('No se pudo leer la imagen.'); }
  finally { URL.revokeObjectURL(url); }
}

/* ---------- prompt completo ---------- */
let tabActiva = 'entregar';
function cambiarTab(tab) {
  tabActiva = tab;
  if (selPz) { selPz = null; marcarSel(); }
  document.querySelectorAll('.estudio-tabs [role="tab"]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  $('#panelEntregar').hidden = tab !== 'entregar';
  $('#panelRevisar').hidden = tab !== 'revisar';
  $('#panelPrompt').hidden = tab !== 'prompt';
  const c = $('#prompt');
  c.hidden = tab !== 'prompt';
  $('#bVer')?.setAttribute('aria-expanded', tab === 'prompt');
  if (tab === 'prompt') pintarPrompt();
}
function pintarPrompt() {
  const caja = $('#prompt');
  if (caja.hidden) return;
  const pasos = M.pasos();
  if (!pasos.length) { caja.innerHTML = '<p class="nota">Agrega personas, un fondo o un vehículo para ver el prompt.</p>'; return; }
  const i = pasos.findIndex(p => p.k);
  const sel = Math.min(pasoVisto ?? Math.max(0, i), pasos.length - 1);
  const txt = M.promptDe(pasos[sel]);
  const tabs = pasos.length > 1 ? `<div class="chips">${pasos.map((p, j) => `<button data-verpaso="${j}" aria-pressed="${j === sel}">Paso ${j + 1}</button>`).join('')}</div>` : '';
  const cab = `<div class="prompt-cab"><b>Prompt completo</b><button type="button" class="btn linea chico" data-copiarprompt="${sel}">Copiar texto</button></div>`;
  caja.innerHTML = cab + tabs + M.grupos(txt).map(b => { const g = M.GRP[b.g] || {n: '', c: '#AEB5DD'}; return `<div class="bloque" style="--c:${g.c}"><b>${esc(g.n)}</b><pre>${esc(b.t)}</pre></div>`; }).join('');
}

/* ---------- afinar ---------- */
const opt = (lista, val) => lista.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(cap(t))}</option>`; }).join('');
const sel = (lbl, path, lista, val) => `<label class="campo">${lbl}<select data-path="${path}">${opt(lista, val)}</select></label>`;
const txt = (lbl, path, val, ph = '') => `<label class="campo">${lbl}<input data-path="${path}" value="${esc(val)}" placeholder="${esc(ph)}"></label>`;
let abiertos = new Set();
const opcion = o => Array.isArray(o) ? o : [o, o];
const seg = (lbl, path, lista, val) => `<div class="campo"><span class="lbl" aria-hidden="true">${lbl}</span><div class="seg" role="group" aria-label="${esc(lbl)}">${lista.map(o => { const [v, t] = opcion(o); return `<button type="button" data-path="${path}" data-v="${esc(v)}" aria-pressed="${v === val}">${esc(cap(t))}</button>`; }).join('')}</div></div>`;
const chs = (lbl, path, lista, val) => `<div class="campo"><span class="lbl" aria-hidden="true">${lbl}</span><div class="chips" role="group" aria-label="${esc(lbl)}">${lista.map(o => { const [v, t] = opcion(o); return `<button type="button" data-path="${path}" data-v="${esc(v)}" aria-pressed="${v === val}">${esc(cap(t))}</button>`; }).join('')}</div></div>`;
const ICO_PROD = {
  'Seguro de carro': ph('car-profile'),
  Moto: ph('motorcycle'),
  Asistencia: ph('wrench'),
  'Arriendo / hogar': ph('house-line'),
  Empresa: ph('buildings'),
  Mascota: ph('paw-print'),
  Viajes: ph('airplane-tilt'),
  'Paseo en carretera': ph('mountains'),
  Salud: ph('heartbeat'),
  Libre: ph('sparkle')
};
const ICO_CIELO = {
  dia: ph('sun'),
  atardecer: ph('sun-horizon'),
  blanco: ph('cloud'),
  noche: ph('moon-stars')
};
const ICO_DET = {
  gente: ph('users-three'),
  veh: ph('car-profile'),
  color: ph('palette'),
  acabado: ph('sliders-horizontal')
};
let detAbierto = '';
let entActiva = 'p0';
function abrirDet(tab) {
  detAbierto = detAbierto === tab ? '' : tab;
  pintarAfinar();
}
function pintarAfinar() {
  const nav = $('#detNav'), panelDet = $('#afinar');
  if (!nav || !panelDet) return;
  const nGente = (S.pz.p ? S.n : 0) + S.pets.length;
  const tabs = [
    ['gente', 'Personas y mascotas', nGente ? String(nGente) : '0'],
    ['veh', 'Vehículo', S.pz.v ? cap(F.vtipo) : 'No'],
    ['color', 'Colores', `${S.pal.length}`],
    ['acabado', 'Acabado y modo', F.estilo === 'A' ? 'Limpio' : 'Editorial']
  ];
  nav.innerHTML = tabs.map(([id, nom, val]) => `<button type="button" class="det-pill" role="tab" data-det="${id}" aria-selected="${detAbierto === id}">${ICO_DET[id]}<span>${nom}</span><em>${esc(val)}</em></button>`).join('');

  if (!detAbierto) { panelDet.hidden = true; panelDet.innerHTML = ''; return; }
  panelDet.hidden = false;

  const cab = (tit, sub) => `<div class="dp-cab"><div><h3>${tit}</h3><p>${sub}</p></div><button type="button" class="x" data-cerrardet aria-label="Cerrar detalles">×</button></div>`;
  let h = '';
  if (detAbierto === 'gente') {
    const ents = [
      ...(S.pz.p ? S.people.map((p, i) => ({id: 'p' + i, tipo: 'p', i, nom: `Persona ${i + 1}`, col: pielHex(p.piel)})) : []),
      ...(S.pz.p ? S.pets.map((m, i) => ({id: 'm' + i, tipo: 'm', i, nom: cap(m.tipo), col: Fig.PCOL[m.col] || '#D9935A'})) : [])
    ];
    if (!ents.some(e => e.id === entActiva)) entActiva = ents[0]?.id || '';
    const act = ents.find(e => e.id === entActiva);
    let editor = '';
    if (!S.pz.p || !act) {
      editor = `<div class="vacio"><p style="margin:0 0 12px">No hay personas en la escena.</p><button type="button" class="btn prim chico" data-addp>+ Agregar persona</button></div>`;
    } else if (act.tipo === 'p') {
      const i = act.i, p = S.people[i];
      const pIco = p.incl === 'silla de ruedas' ? 'wheelchair' : p.edad === 'bebé' ? 'baby' : 'user';
      editor = `
        <div class="perfil-card" id="t-p${i}">
          <div class="perfil-ava">${ph(pIco)}<i class="perfil-dot" style="background:${pielHex(p.piel)}"></i></div>
          <div class="perfil-info"><b>Persona ${i + 1}</b><span>${refManda(i) ? 'Como en tu imagen' : `${esc(cap(p.gen === 'no especificado' ? 'persona' : p.gen))} · ${esc(p.edad)} · piel ${esc(p.piel)} · ${esc(p.cab)}`}</span></div>
          <button type="button" class="perfil-del" data-quitarp="${i}" aria-label="Quitar persona ${i + 1}">${ph('trash')}Quitar</button>
        </div>
        <div class="editor-fields">
          ${refManda(i) ? refPjAviso() : `${refTomaPj(i) ? refPjNota() : ''}
          ${seg('Género', `p.${i}.gen`, M.GEN, p.gen)}
          ${seg('Edad', `p.${i}.edad`, M.EDAD, p.edad)}
          <div class="campo"><span class="lbl">Tono de piel <strong>${esc(p.piel)}</strong></span><div class="piel" role="group" aria-label="Tono de piel">${M.PIEL.map(([n, c]) => `<button type="button" style="background:${c}" data-piel="${i}" data-v="${n}" aria-pressed="${p.piel === n}" title="${n}" aria-label="Piel ${n}"></button>`).join('')}</div></div>
          ${seg('Complexión', `p.${i}.cuerpo`, M.CUERPO, p.cuerpo)}
          ${chs('Cabello', `p.${i}.cab`, M.CAB, p.cab)}
          ${chs('Color de cabello', `p.${i}.pelo`, PELOS, p.pelo || '')}
          ${conBarba(p) ? chs('Barba', `p.${i}.barba`, BARBAS, p.barba || 'sin barba') : ''}
          <div class="campo"><span class="lbl" aria-hidden="true">Accesorios</span><div class="chips" role="group" aria-label="Accesorios">${ACCES.map(a => `<button type="button" data-accp="${i}" data-v="${esc(a)}" aria-pressed="${(p.acc || []).includes(a)}">${esc(cap(a))}</button>`).join('')}</div></div>
          ${chs('Estilo de ropa', `p.${i}.estilo`, ESTILOS_ROPA, p.estilo || '')}`}
          ${chs('Emoción individual', `p.${i}.emo`, ['según la escena', ...M.EMO], p.emo)}
          ${chs('Inclusión', `p.${i}.incl`, M.INCL, p.incl)}
          ${S.pz.v ? seg('Dónde está', `p.${i}.en`, [['', 'Según la acción'], ['v', /moto/.test(F.vtipo) ? 'En la moto' : 'Dentro del vehículo'], ['fuera', 'Afuera']], p.en || '') : ''}
          ${refManda(i) ? '' : txt('Ropa específica (opcional)', `p.${i}.ropa`, p.ropa, 'chaqueta coral, gorra')}
        </div>`;
    } else {
      const i = act.i, m = S.pets[i];
      editor = `
        <div class="perfil-card" id="t-m${i}">
          <div class="perfil-ava">${ph(PET_ICO[m.tipo] || 'paw-print')}<i class="perfil-dot" style="background:${Fig.PCOL[m.col] || '#D9935A'}"></i></div>
          <div class="perfil-info"><b>${esc(cap(m.tipo))}</b><span>Tamaño ${esc(m.tam)} · ${esc(m.col)} · ${esc(m.donde)}</span></div>
          <button type="button" class="perfil-del" data-quitarpet="${i}" aria-label="Quitar mascota">${ph('trash')}Quitar</button>
        </div>
        <div class="editor-fields">
          ${seg('Animal', `m.${i}.tipo`, M.PTIPO, m.tipo)}
          ${seg('Tamaño', `m.${i}.tam`, M.PTAM, m.tam)}
          <div class="campo"><span class="lbl">Pelaje <strong>${esc(m.col)}</strong></span><div class="piel" role="group" aria-label="Color de mascota">${M.PCOL.map(c => `<button type="button" style="background:${Fig.PCOL[c] || '#ccc'}" data-path="m.${i}.col" data-v="${esc(c)}" aria-pressed="${m.col === c}" title="${esc(c)}" aria-label="${esc(c)}"></button>`).join('')}</div></div>
          ${chs('Dónde va', `m.${i}.donde`, M.PDONDE, m.donde)}
        </div>`;
    }
    h = cab('Personas y mascotas', 'Selecciona un personaje para editar sus detalles en vivo') + `
      <div class="ent-bar">
        ${ents.map(e => `<button type="button" class="ent-pill" data-ent="${e.id}" aria-pressed="${e.id === entActiva}"><i class="dot-p" style="background:${e.col}"></i>${esc(e.nom)}</button>`).join('')}
        ${S.n < 8 ? '<button type="button" class="ent-add" data-addp>+ Persona</button>' : ''}
        ${S.pz.p ? '<button type="button" class="ent-add" data-addpet>+ Mascota</button>' : ''}
      </div>${editor}`;
  } else if (detAbierto === 'veh') {
    h = cab('Vehículo', 'Tipo, color, vista, estado y formato de placa') + `
      <div class="toggle-row">
        <div><b>Vehículo en escena</b><span>${S.pz.v ? `${cap(F.vtipo)} ${sinHex(F.vcolor)}` : 'Sin vehículo por ahora'}</span></div>
        <button type="button" class="btn ${S.pz.v ? 'linea' : 'prim'} chico" data-toggle-veh>${S.pz.v ? 'Quitar vehículo' : 'Agregar vehículo'}</button>
      </div>`;
    if (S.pz.v) {
      h += `<div class="perfil-card" id="t-veh"><div class="perfil-ava">${ph(VEH_ICO[F.vtipo] || 'car-profile')}<i class="perfil-dot" style="background:${hexDe(F.vcolor)}"></i></div><div class="perfil-info"><b>${esc(cap(F.vtipo))}</b><span>${esc(sinHex(F.vcolor))} · vista ${esc(F.vvista)} · ${/moto|scooter/i.test(F.vtipo) && !motoPlacaVisible() ? 'sin placa a la vista' : 'placa ' + (F.pais === 'co' ? 'Colombia' : 'Chile')}</span></div></div>
        <div class="campo"><span class="lbl">Tipo de vehículo</span><div class="vtipos">${M.VTIPO.map(v => `<button type="button" data-path="F.vtipo" data-v="${esc(v)}" aria-pressed="${F.vtipo === v}"><span class="vt" aria-hidden="true">${ph(VEH_ICO[v] || 'car-profile')}</span>${esc(cap(v))}</button>`).join('')}</div></div>
        <div class="campo"><span class="lbl">Color <strong>${esc(sinHex(F.vcolor))}</strong></span><div class="piel">${M.VCOL.map(c => `<button type="button" style="background:${hexDe(c)}" data-path="F.vcolor" data-v="${esc(c)}" aria-pressed="${F.vcolor === c}" title="${esc(sinHex(c))}" aria-label="${esc(sinHex(c))}"></button>`).join('')}</div></div>
        ${seg('Vista', 'F.vvista', M.VVISTA, F.vvista)}
        ${/moto|scooter/i.test(F.vtipo) ? '' : chs('Estado', 'F.vestado', /gr[uú]a/i.test(F.vtipo) ? M.VEST.filter(x => !/maletas/.test(x)) : M.VEST, F.vestado)}
        <div class="campo"><span class="lbl">Placa</span><div class="placas">${Object.entries(PLACA).map(([k, [n, t]]) => `<button type="button" data-path="F.pais" data-v="${k}" aria-pressed="${F.pais === k}"><span class="placa ${k}">${n}${k === 'cl' ? '<small aria-hidden="true">CHILE</small>' : ''}</span>${t}</button>`).join('')}</div><p class="nota">${/moto|scooter/i.test(F.vtipo) ? (motoPlacaVisible() ? 'Las motos solo llevan placa atrás: con esta vista sí se ve. ' : 'Las motos solo llevan placa atrás: con esta vista no se ve y el prompt pide la moto sin placa. ') : ''}El prompt inventa la placa con el formato del país. Nunca sale «ABC 123».</p></div>`;
    }
  } else if (detAbierto === 'color') {
    h = cab('Paleta de colores SURA', 'Lo ideal son 5 a 7 colores con azul dominante y 1 o 2 acentos cálidos') + `
      <div class="paleta">${M.PAL.map(([n, c]) => `<button type="button" class="sw" style="background:${c}" data-pal="${c}" aria-pressed="${S.pal.includes(c)}" title="${n} ${c}" aria-label="${n}"></button>`).join('')}</div>
      <div><button type="button" class="btn linea chico" data-palreset>Volver a la paleta del producto</button></div>`;
  } else if (detAbierto === 'acabado') {
    const modos = [['rapido', 'Una imagen con referencias del banco', 'Lo más rápido: 1 mensaje + 2 o 3 referencias del banco.'],
      ['uno', 'Una imagen sin adjuntar nada', 'Un solo prompt largo con todas las reglas de estilo.'],
      ['tres', 'Piezas por separado y luego unirlas', 'Personajes, fondo y vehículo aparte y después la escena final.'],
      ['pasos', 'Pieza por pieza, un prompt cada una', 'Más control, más pasos.']];
    h = cab('Acabado, extras y modo ChatGPT', 'Personaliza textura, detalles del escenario y cómo generar en ChatGPT') + `
      <div class="acabados">${M.ESTILOS.map(([v, t]) => `<button type="button" data-path="F.estilo" data-v="${v}" aria-pressed="${F.estilo === v}"><i aria-hidden="true" class="muestra m-${v}"></i><b>${esc(t)}</b><span>${v === 'A' ? 'El principal del banco' : 'Solo cuando se pide'}</span></button>`).join('')}</div>
      ${chs('Recurso especial', 'F.recurso', M.RECURSOS, F.recurso)}
      <div class="rejilla">
        ${S.pz.e ? txt('Lugar exacto', 'F.esc', F.esc, M.FONDOS[S.fondo].lugar) : ''}
        ${S.pz.e ? txt('Un detalle especial', 'F.temporada', F.temporada, 'luces de Navidad, lluvia suave') : ''}
        ${txt('Otros detalles', 'F.extra', F.extra, 'una maleta naranja')}
        ${txt('Nombre del chat', 'F.nombre', F.nombre, M.nombreChat())}
      </div>
      <div class="campo"><span class="lbl">Cómo trabajar con ChatGPT</span><div class="modos">${modos.map(m => `<button type="button" class="modo" data-modo="${m[0]}" aria-pressed="${S.modo === m[0]}"><div><b>${m[1]}</b><span>${m[2]}</span></div></button>`).join('')}</div></div>
      ${S.modo === 'tres' ? seg('Cómo entrega las piezas', 'S.entrega', [['juntas', 'Todas en un mensaje'], ['galeria', 'Una por mensaje'], ['hoja', 'En una sola hoja']], S.entrega) : ''}
      ${S.modo !== 'rapido' ? `<label class="campo" style="display:flex;gap:8px;align-items:center;color:inherit"><input type="checkbox" data-path="F.refs" ${F.refs ? 'checked' : ''} style="width:auto;min-height:0"> También adjunto ilustraciones del banco</label>` : ''}`;
  }
  panelDet.innerHTML = h;
}

/* ---------- popovers de la frase ---------- */
const pop = $('#pop');
let fichaAbierta = null;
const CREA_GRUPOS = [
  ['Ángulo de cámara', ['c_contra', 'c_picado', 'c_cenital', 'c_ras', 'c_inclinada', 'c_isometrica']],
  ['Lente', ['c_ojopez', 'c_angular', 'c_radial', 'c_planeta']],
  ['Encuadre', ['c_hombro', 'c_marco', 'c_retrovisor', 'c_capas', 'c_forzada', 'c_aire', 'c_friso', 'c_mascota']],
  ['Movimiento y luz', ['c_velocidad', 'c_contraluz']]
];
function creaSeccion() {
  const disp = new Set(creativasDisp()), act = CREATIVAS[creaTm()];
  const visor = k => `<button type="button" class="visor-crea" data-set-crea="${k}" aria-pressed="${creaTm() === k}" aria-label="${esc(cap(TOMAS[k][0]) + '. ' + TOMAS[k][1])}" title="${esc(TOMAS[k][1])}"><span class="vc-cuadro" aria-hidden="true">${creaIco(k)}</span><span class="vc-nom">${esc(cap(TOMAS[k][0]))}</span></button>`;
  return `<section class="crea-sec" aria-label="Tomas creativas">
    <div class="crea-cab"><h4>Tomas creativas</h4><button type="button" class="crea-azar" data-toma-azar>${ph('dice-three')}Sorpréndeme</button></div>
    <p class="crea-lee" aria-live="polite">${act ? `<b>${esc(cap(act[0]))}.</b> ${esc(act[1])} Se suma a la distancia de arriba; toca otra vez para quitarla.` : 'Se suma a la distancia de arriba: por ejemplo, plano general en ojo de pez.'}</p>
    ${CREA_GRUPOS.map(([g, ks]) => { const l = ks.filter(k => disp.has(k)); return l.length ? `<div class="crea-grupo" role="group" aria-label="${g}"><h5>${g}</h5><div class="crea-rejilla">${l.map(visor).join('')}</div></div>` : ''; }).join('')}
  </section>`;
}

const op = (attr, val, act, tit, desc = '', ico = '') => `<button class="op" data-${attr}="${esc(val)}" aria-pressed="${act}">${ico}<div><b>${esc(tit)}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</div></button>`;
const ratio = (w, h) => { const k = 26 / Math.max(w, h); return `<svg viewBox="0 0 44 30"><rect x="${22 - w * k / 2}" y="${15 - h * k / 2}" width="${w * k}" height="${h * k}" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; };
function contenidoPop(k) {
  switch (k) {
    case 'fam': return `<div class="ops">${Object.entries(M.FAMD).map(([v, [t, d]]) => op('set-fam', v, S.fam === v, t, d, FAMSVG[v])).join('')}</div>`;
    case 'acc': {
      const ideas = (S.pz.v ? M.ACC_V.map(a => a.replace('{v}', /moto/.test(F.vtipo) ? 'moto' : 'carro')) : M.ACC_N);
      return `<textarea id="accTxt" placeholder="una pareja va de paseo en su carro">${esc(F.acc)}</textarea>
        <h4>Ideas rápidas</h4><div class="ideas">${ideas.map(a => `<button data-idea="${esc(a)}">${esc(cap(a))}</button>`).join('')}</div>
        <div class="pie-pop"><button class="btn prim chico" data-listo>Listo</button></div>`;
    }
    case 'fondo': return `<div class="fondos"><button data-set-blanco aria-pressed="${S.fam === 'spot'}" title="Personas u objetos sobre blanco, sin piso, cielo ni escenario."><span class="ph ph-blanco">${ph('selection-slash')}</span><span>Fondo blanco</span></button>${Object.entries(M.FONDOS).map(([v, f]) => `<button data-set-fondo="${v}" aria-pressed="${S.fam !== 'spot' && S.fondo === v}" title="${esc(f.d)}"><span class="ph ph-stage cielo-${esc(S.cielo || 'dia')}">${escenarioSvg(v, S.cielo || 'dia')}</span><span>${esc(f.n)}</span></button>`).join('')}</div>`;
    case 'cielo': return `<div class="cielo-grid">${Object.entries(M.CIELO).filter(([v]) => v !== 'blanco').map(([v, c]) => `<button type="button" class="cielo-card" data-set-cielo="${v}" aria-pressed="${S.cielo === v}"><span class="cielo-sw csw-${v}">${ICO_CIELO[v] || ''}</span><span>${esc(c.n)}</span></button>`).join('')}</div><p class="nota">También puedes arrastrar el sol en el tablero: más abajo, más atardecer.</p>${F.sol ? `<div class="pie-pop"><button class="btn linea chico" data-sol-auto>Quitar posición del sol</button></div>` : ''}<h4>Parte de arriba</h4><div class="ops">${op('set-fundido', '', !F.fundido, 'Sin fundido', 'El cielo llega con su color hasta el borde de arriba.', opIco('square'))}${op('set-fundido', '1', !!F.fundido, 'Fundido a blanco', 'La parte de arriba se disuelve en blanco. Sirve de día, al atardecer y de noche.', opIco('gradient'))}</div>`;
    case 'gente': return `<h4>Personas</h4><div class="conta"><button data-n="-1" aria-label="Una persona menos">−</button><b>${S.pz.p ? S.n : 0}</b><button data-n="1" aria-label="Una persona más">+</button><span class="nota">Exactamente las que aparecen. Ni una más.</span></div>
      ${S.pz.p ? `<h4>Mascotas</h4><div class="chips">${M.PTIPO.map(t => `<button data-addpet="${t}">+ ${t}</button>`).join('')}${S.pets.length ? `<button data-quitarpets>Sin mascotas</button>` : ''}</div>` : ''}
      <p class="nota">Edad, piel, cabello y ropa de cada uno están en «Afinar detalles».</p>`;
    case 'veh': return `<div class="ops dos">${op('set-veh', '', !S.pz.v, 'Sin vehículo', '', opIco('prohibit'))}${M.VTIPO.map(v => op('set-veh', v, S.pz.v && F.vtipo === v, cap(v), '', opIco(VEH_ICO[v] || 'car-profile'))).join('')}</div>
      ${S.pz.v ? `<h4>Color</h4><div class="sws">${M.VCOL.map(c => `<button class="sw" style="background:${hexDe(c)}" data-set-vcolor="${esc(c)}" aria-pressed="${F.vcolor === c}" title="${esc(c)}" aria-label="${esc(sinHex(c))}"></button>`).join('')}</div>` : ''}`;
    case 'emo': return `<p class="nota">Puedes elegir varias emociones para la escena.</p><div class="chips">${M.EMO.map(e => `<button data-emo="${e}" aria-pressed="${S.emo.includes(e)}">${e}</button>`).join('')}</div>
      <p class="nota">Las emociones difíciles se dibujan contenidas y con la ayuda en camino.</p>`;
    case 'texto': return `<div class="ops dos">${M.TXT.map(([v, t]) => op('set-texto', v, F.texto === v, t)).join('')}</div>`;
    case 'toma': return `<h4>Distancia</h4><div class="ops">${Object.entries(TOMAS).filter(([v]) => !CREATIVAS[v]).map(([v, [t, d]]) => op('set-toma', v, distTm() === v, cap(t), d, tomaIco(v))).join('')}</div>
      ${creaSeccion()}`;
    case 'fundido': return `<div class="ops">${op('set-fundido', '', !F.fundido, 'Sin fundido', 'El cielo llega con su color hasta el borde de arriba.', opIco('square'))}${op('set-fundido', '1', !!F.fundido, 'Fundido a blanco', 'La parte de arriba se disuelve en blanco. Sirve de día, al atardecer y de noche.', opIco('gradient'))}</div>`;
    case 'luz': return `<div class="ops">${Object.entries(LUZ).map(([v, [t, d]]) => op('set-luz', v, (F.luz || '') === v, cap(t), d, luzIco(v))).join('')}</div><p class="nota">Siempre en formas planas, como el banco: nada de brillos, degradados de render ni sombras en la cara.</p>`;
    case 'libre': return `<div class="ops">${M.LIB.map(([v, t]) => op('set-libre', v, F.libre === v, t)).join('')}</div>`;
    case 'fmt': return `<div class="ops">${Object.entries(M.FMTN).map(([v, t]) => op('set-fmt', v, F.fmt === v, t, '', ratio(...AR[v]))).join('')}</div>`;
  }
  return '';
}
const POP_TIT = {fam:'Tipo de ilustración',acc:'¿Qué pasa en la escena?',fondo:'¿Dónde pasa?',cielo:'Cielo',fundido:'Parte de arriba',gente:'Personas y mascotas',veh:'Vehículo',emo:'Emoción',texto:'Espacio para el texto',toma:'Toma y ángulo de cámara',luz:'Luz y sombra',libre:'Posición de la acción',fmt:'Formato'};
const envolverPop = (k, html) => `<div class="pop-cab"><h4>${esc(POP_TIT[k] || 'Editar')}</h4><button type="button" class="x" data-listo aria-label="Cerrar">×</button></div><div class="pop-cuerpo">${html}</div>`;
function abrirPop(btn) {
  cerrarPop();
  fichaAbierta = btn.dataset.k;
  btn.setAttribute('aria-expanded', 'true');
  pop.classList.toggle('pop-ancho', fichaAbierta === 'toma' || fichaAbierta === 'fondo');
  pop.innerHTML = envolverPop(fichaAbierta, contenidoPop(fichaAbierta));
  pop.hidden = false;
  colocarPop(btn);
  (pop.querySelector('textarea') || pop.querySelector('[aria-pressed=true]') || pop.querySelector('.pop-cuerpo button'))?.focus({preventScroll: true});
}
function colocarPop(btn) {
  if (innerWidth <= 640) { pop.style.left = ''; pop.style.top = ''; return; }
  const r = btn.getClientRects()[0] || btn.getBoundingClientRect();
  const w = pop.offsetWidth, h = pop.offsetHeight, pad = 12, padTop = 72;
  const left = Math.max(pad, Math.min(r.left, innerWidth - w - pad));
  const abajo = innerHeight - r.bottom - pad;
  const arriba = r.top - padTop;
  let top;
  if (h <= abajo || abajo >= arriba) top = Math.min(r.bottom + 8, innerHeight - h - pad);
  else top = Math.max(padTop, r.top - h - 8);
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(Math.max(padTop, top)) + 'px';
}
function refrescarPop() {
  if (!fichaAbierta) return;
  const b = document.querySelector(`.ficha[data-k="${fichaAbierta}"]`);
  if (!b) return cerrarPop();
  b.setAttribute('aria-expanded', 'true');
  const cuerpo = pop.querySelector('.pop-cuerpo'), sc = cuerpo ? cuerpo.scrollTop : 0;
  const foco = document.activeElement?.dataset; const clave = foco && Object.keys(foco)[0];
  pop.classList.toggle('pop-ancho', fichaAbierta === 'toma' || fichaAbierta === 'fondo');
  pop.innerHTML = envolverPop(fichaAbierta, contenidoPop(fichaAbierta));
  const nuevoCuerpo = pop.querySelector('.pop-cuerpo'); if (nuevoCuerpo) nuevoCuerpo.scrollTop = sc;
  colocarPop(b);
  if (clave) pop.querySelector(`[data-${clave.replace(/[A-Z]/g, m => '-' + m.toLowerCase())}="${CSS.escape(foco[clave])}"]`)?.focus({preventScroll: true});
}
function cerrarPop(devolverFoco) {
  if (pop.hidden) return;
  pop.hidden = true;
  const b = fichaAbierta && document.querySelector(`.ficha[data-k="${fichaAbierta}"]`);
  b?.setAttribute('aria-expanded', 'false');
  if (devolverFoco) b?.focus();
  fichaAbierta = null;
}

/* ---------- panel lateral ---------- */
const panel = $('#panel'), velo = $('#velo');
function abrirPanel(html) { panel.innerHTML = html; panel.hidden = velo.hidden = false; panel.querySelector('button')?.focus(); }
function cerrarPanel() { panel.hidden = velo.hidden = true; }
const biblio = () => leerLS(BIBLIO, []);
function panelBiblio() {
  const lista = biblio(), log = M.LOG;
  const ok = log.filter(x => x.estado === 'ok').length, mal = log.filter(x => x.estado === 'mal').length;
  const cuenta = {}; log.filter(x => x.estado === 'mal').forEach(x => x.probs.forEach(p => cuenta[p] = (cuenta[p] || 0) + 1));
  const top = Object.entries(cuenta).sort((a, b) => b[1] - a[1]).slice(0, 5), max = top[0]?.[1] || 1;
  abrirPanel(`<div class="cab"><div><h2>Mis ilustraciones</h2><p class="nota">Se guardan en este navegador cada vez que copias un prompt.</p></div><button class="x" data-cerrar aria-label="Cerrar">×</button></div>
    ${lista.length ? lista.map(it => `<div class="item"><div class="mini${it.foto ? ' real' : ''}" style="${it.foto || it.img ? `background-image:url('${it.foto || it.img}')` : ''}"></div><div><b>${esc(it.nombre)}</b><span>${esc(it.fecha)} · ${esc(it.frase)}</span></div><div class="fila"><button class="btn linea" data-abrir="${it.id}">Abrir</button><button class="x" data-borrar="${it.id}" aria-label="Borrar ${esc(it.nombre)}">×</button></div></div>`).join('')
      : `<div class="vacio">Todavía no hay ilustraciones. Arma una escena y copia el prompt: aparecerá aquí.</div>`}
    <h2 style="font-size:22px;margin-top:36px">Qué tan bien salen</h2>
    ${log.length ? `<p><span class="cifra">${Math.round(ok / (ok + mal || 1) * 100)}%</span> salieron bien (${ok} de ${ok + mal} revisiones).</p>
      ${top.length ? `<p class="nota">Errores que más se repiten</p>${top.map(([p, n]) => `<div class="barra"><span>${esc(M.PROB.find(x => x[0] === p)[1])}</span><em>${n}</em><div style="grid-column:1/-1"><i style="width:${n / max * 100}%"></i></div></div>`).join('')}` : ''}
      <p style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px"><button class="btn linea" data-copiarapr>Copiar aprendizajes</button><button class="btn suave" data-borrarlog>Borrar revisiones</button></p>`
    : `<div class="vacio">Cuando marques cómo salió una imagen, aquí verás qué errores se repiten. Esos errores se suman solos a los próximos prompts.</div>`}`);
}
function panelGpt() {
  abrirPanel(`<div class="cab"><div><h2>Instrucciones para ChatGPT</h2><p class="nota">Se pegan una sola vez en tu proyecto de ChatGPT.</p></div><button class="x" data-cerrar aria-label="Cerrar">×</button></div>
    <ol><li>En ChatGPT abre tu proyecto de ilustraciones SURA.</li><li>Entra a <b>Instrucciones</b> (o «Personalizar proyecto»), borra el texto anterior y pega este.</li><li>Sube también la guía v4, la Guía de fondos y el Manual de Ilustración SURA.</li><li>Vuelve a pegarlas si el compositor cambia.</li></ol>
    <p><button class="btn prim" data-copiargpt>Copiar instrucciones</button></p><pre>${esc(M.GPT)}</pre>`);
}
function guardarEnBiblio() {
  const lista = biblio(), nombre = M.nombreChat();
  const fo = M.FONDOS[S.fondo];
  const it = {id: Date.now().toString(36), nombre, fecha: new Date().toLocaleDateString('es-CO', {day: 'numeric', month: 'short'}), frase: `${S.prod}, ${S.fam !== 'spot' ? fo.n.toLowerCase() : 'sin fondo'}`, img: S.fam !== 'spot' ? fo.img || '' : '', estado: foto()};
  const previo = lista.findIndex(x => x.nombre === nombre);
  if (previo >= 0) lista.splice(previo, 1);
  lista.unshift(it); guardarLS(BIBLIO, lista.slice(0, 60)); contarBiblio();
}
const contarBiblio = () => { $('#nBiblio').textContent = biblio().length || ''; };

/* ---------- pintar todo ---------- */
function pintar(conAfinar = true) {
  pintarFrase(); pintarRef(); pintarLienzo(); pintarPasos(); pintarRevision(); pintarPrompt();
  if (conAfinar) pintarAfinar();
  refrescarPop();
  $('#bDeshacer').disabled = !hist.length;
  guardarLS(BORRADOR, foto());
}
let tAviso;
function aviso(t) { const el = $('#toast'); el.textContent = t; el.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('ver'), 2400); }

/* ---------- eventos ---------- */
$('#prods').innerHTML = Object.keys(M.PROD).map(p => `<button type="button" data-p="${esc(p)}"><span class="p-ico" aria-hidden="true">${ICO_PROD[p] || ICO_PROD.Libre}</span><span>${esc(p)}</span></button>`).join('');
$('#prods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) cambio(() => aplicarProducto(b.dataset.p)); });
$('#detNav')?.addEventListener('click', e => { const b = e.target.closest('[data-det]'); if (b) abrirDet(b.dataset.det); });
$('#frase').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.ficha')) { e.preventDefault(); e.target.click(); } });
$('#frase').addEventListener('click', e => { const b = e.target.closest('.ficha'); if (!b) return; e.stopPropagation(); if (fichaAbierta === b.dataset.k) cerrarPop(); else abrirPop(b); });
$('#avisos').addEventListener('click', e => {
  const f = e.target.closest('[data-fix]')?.dataset.fix; if (!f) return;
  if (f === 'accion') { const b = document.querySelector('#frase .ficha[data-k="acc"]'); if (b) abrirPop(b); return; }
  cambio(() => {
    if (f === 'gente') { S.n = M.contarGente(); S.pz.p = true; }
    if (f === 'lado') F.libre = /izquierda/.test(F.texto) ? 'en la mitad derecha' : /derecha/.test(F.texto) ? 'en la mitad izquierda' : 'en el centro';
    if (f === 'persona') { S.pz.p = true; S.n = Math.max(1, S.n); }
    if (f === 'veh') S.pz.v = true;
  });
});
pop.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('listo' in d) return cerrarPop(true);
  if (d.idea) { cambio(() => { F.acc = d.idea; const n = M.contarGente(); S.n = n; S.pz.p = true; }); return; }
  if (d.setFam) return cambio(() => { S.fam = d.setFam; });
  if ('setBlanco' in d) return cambio(() => { if (S.fam !== 'spot') F.famAntes = S.fam; S.fam = 'spot'; });
  if (d.setFondo) return cambio(() => { if (S.fam === 'spot') S.fam = F.famAntes && F.famAntes !== 'spot' ? F.famAntes : 'banner'; const ant = M.FONDOS[S.fondo].lugar; if (!F.esc.trim() || F.esc === ant || Object.values(M.FONDOS).some(x => x.lugar === F.esc)) F.esc = M.FONDOS[d.setFondo].lugar; S.fondo = d.setFondo; if (d.setFondo === 'atardecer') S.cielo = 'atardecer'; if (d.setFondo === 'cabina') entrarCabina(); if (d.setFondo === 'frente' || d.setFondo === 'parabrisas') entrarFrente(); });
  if (d.setCielo) return cambio(() => { S.cielo = d.setCielo; });
  if ('solAuto' in d) return cambio(() => { F.sol = null; });
  if (d.n) return cambio(() => { const n = (S.pz.p ? S.n : 0) + +d.n; if (n <= 0) { S.pz.p = false; S.n = 1; } else { S.pz.p = true; S.n = Math.min(8, n); } });
  if (d.addpet) return cambio(() => { const m = M.mascota(); m.tipo = d.addpet; S.pets.push(m); });
  if ('quitarpets' in d) return cambio(() => { S.pets = []; });
  if ('setVeh' in d) return cambio(() => { if (!d.setVeh) S.pz.v = false; else { S.pz.v = true; F.vtipo = d.setVeh; } });
  if (d.setVcolor) return cambio(() => { F.vcolor = d.setVcolor; });
  if (d.emo) return cambio(() => { S.emo = S.emo.includes(d.emo) ? S.emo.filter(x => x !== d.emo) : [...S.emo, d.emo]; });
  if ('setTexto' in d) return cambio(() => { F.texto = d.setTexto; });
  if (d.setLibre) return cambio(() => { F.libre = d.setLibre; });
  if (d.setFmt) return cambio(() => { F.fmt = d.setFmt; });
  if ('setToma' in d) return cambio(() => { if (CREATIVAS[F.toma]) F.crea = F.toma; F.toma = d.setToma; });
  if ('setCrea' in d) return cambio(() => { const c = creaTm(); if (CREATIVAS[F.toma]) F.toma = ''; F.crea = c === d.setCrea ? '' : d.setCrea; });
  if ('setFundido' in d) return cambio(() => { F.fundido = !!d.setFundido; });
  if ('setLuz' in d) return cambio(() => { F.luz = d.setLuz; });
  if ('tomaAzar' in d) { const l = creativasDisp().filter(k => k !== creaTm()); return cambio(() => { if (CREATIVAS[F.toma]) F.toma = ''; F.crea = l[Math.floor(Math.random() * l.length)]; }); }
});
let tAcc;
pop.addEventListener('input', e => {
  if (e.target.id !== 'accTxt') return;
  if (!tAcc) hist.push(foto());
  clearTimeout(tAcc); tAcc = setTimeout(() => { tAcc = null; }, 800);
  F.acc = e.target.value; pintarFrase(); pintarLienzo(); pintarPasos(); pintarPrompt(); guardarLS(BORRADOR, foto());
  $('#bDeshacer').disabled = false;
  document.querySelector('.ficha[data-k="acc"]')?.setAttribute('aria-expanded', 'true');
});
pop.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'accTxt' && !e.shiftKey) { e.preventDefault(); cerrarPop(true); } });
document.addEventListener('click', e => {
  if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.ficha') && !e.target.closest('#lienzo') && !e.target.closest('#lienzoHud')) cerrarPop();
  if (selPz && !e.target.closest('#lienzo') && !e.target.closest('#herrDock')) { selPz = null; marcarSel(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!pop.hidden) cerrarPop(true); else if (!panel.hidden) cerrarPanel(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); deshacer(); }
});
addEventListener('resize', () => {
  if (fichaAbierta) colocarPop(document.querySelector(`.ficha[data-k="${fichaAbierta}"]`));
  pintarLienzo();
});
addEventListener('scroll', () => { if (fichaAbierta) colocarPop(document.querySelector(`.ficha[data-k="${fichaAbierta}"]`)); }, {passive: true});

// Afinar: selects, inputs y botones
const ponerRuta = (path, v) => {
  const [a, i, k] = path.split('.');
  if (a === 'p') S.people[+i][k] = v;
  else if (a === 'm') S.pets[+i][k] = v;
  else if (a === 'F') F[i] = v;
  else if (a === 'S') S[i] = v;
};
$('#afinar').addEventListener('change', e => {
  const p = e.target.dataset.path; if (!p) return;
  const v = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
  if (e.target.tagName === 'SELECT' || e.target.type === 'checkbox') cambio(() => ponerRuta(p, v));
});
let tInp;
$('#afinar').addEventListener('input', e => {
  const p = e.target.dataset.path; if (!p || (e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') || e.target.type === 'checkbox') return;
  if (!tInp) hist.push(foto());
  clearTimeout(tInp); tInp = setTimeout(() => { tInp = null; }, 800);
  ponerRuta(p, e.target.value); pintar(false);
});
$('#afinar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cerrardet' in d) { detAbierto = ''; pintarAfinar(); return; }
  if ('refManual' in d) return cambio(() => { F.ref = {...F.ref, manual: true}; });
  if ('refAuto' in d) return cambio(() => { F.ref = {...F.ref, manual: false}; });
  if (d.ent) { entActiva = d.ent; pintarAfinar(); return; }
  if ('toggleVeh' in d) return cambio(() => { S.pz.v = !S.pz.v; if (!S.pz.v) S.people.forEach(p => { if (p.en === 'v') p.en = ''; }); });
  if (d.idea) return cambio(() => { F.acc = d.idea; const n = M.contarGente(); S.n = n; S.pz.p = true; });
  if (d.setFam) return cambio(() => { S.fam = d.setFam; });
  if ('setBlanco' in d) return cambio(() => { if (S.fam !== 'spot') F.famAntes = S.fam; S.fam = 'spot'; });
  if (d.setFondo) return cambio(() => { if (S.fam === 'spot') S.fam = F.famAntes && F.famAntes !== 'spot' ? F.famAntes : 'banner'; const ant = M.FONDOS[S.fondo].lugar; if (!F.esc.trim() || F.esc === ant || Object.values(M.FONDOS).some(x => x.lugar === F.esc)) F.esc = M.FONDOS[d.setFondo].lugar; S.fondo = d.setFondo; if (d.setFondo === 'atardecer') S.cielo = 'atardecer'; if (d.setFondo === 'cabina') entrarCabina(); if (d.setFondo === 'frente' || d.setFondo === 'parabrisas') entrarFrente(); });
  if (d.setCielo) return cambio(() => { S.cielo = d.setCielo; });
  if ('solAuto' in d) return cambio(() => { F.sol = null; });
  if (d.emo) return cambio(() => { S.emo = S.emo.includes(d.emo) ? S.emo.filter(x => x !== d.emo) : [...S.emo, d.emo]; });
  if (d.setFmt) return cambio(() => { F.fmt = d.setFmt; });
  if ('setToma' in d) return cambio(() => { if (CREATIVAS[F.toma]) F.crea = F.toma; F.toma = d.setToma; });
  if ('setCrea' in d) return cambio(() => { const c = creaTm(); if (CREATIVAS[F.toma]) F.toma = ''; F.crea = c === d.setCrea ? '' : d.setCrea; });
  if ('setFundido' in d) return cambio(() => { F.fundido = !!d.setFundido; });
  if ('setLuz' in d) return cambio(() => { F.luz = d.setLuz; });
  if ('tomaAzar' in d) { const l = creativasDisp().filter(k => k !== creaTm()); return cambio(() => { if (CREATIVAS[F.toma]) F.toma = ''; F.crea = l[Math.floor(Math.random() * l.length)]; }); }
  if (d.path && d.v !== undefined) return cambio(() => ponerRuta(d.path, d.v));
  if (d.piel) cambio(() => { S.people[+d.piel].piel = d.v; });
  if (d.accp) cambio(() => { const p = S.people[+d.accp], a = p.acc || []; p.acc = a.includes(d.v) ? a.filter(x => x !== d.v) : [...a, d.v]; });
  if ('addp' in d) cambio(() => { S.pz.p = true; S.n = Math.min(8, S.n + 1); entActiva = 'p' + (S.n - 1); });
  if (d.quitarp) cambio(() => { S.people.splice(+d.quitarp, 1); S.n = S.people.length; if (!S.n) { S.pz.p = false; S.n = 1; } entActiva = 'p0'; });
  if ('addpet' in d) cambio(() => { S.pets.push(M.mascota()); entActiva = 'm' + (S.pets.length - 1); });
  if (d.quitarpet) cambio(() => { S.pets.splice(+d.quitarpet, 1); entActiva = 'p0'; });
  if (d.pal) cambio(() => { S.pal = S.pal.includes(d.pal) ? S.pal.filter(c => c !== d.pal) : [...S.pal, d.pal]; if (!S.pal.length) S.pal = [d.pal]; });
  if ('palreset' in d) cambio(() => { S.pal = [...M.PROD[S.prod].pal]; });
  if (d.modo) cambio(() => { S.modo = d.modo; S.done = {}; pasoVisto = null; });
});
$('#lienzoBar')?.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('palbtn' in d) { detAbierto = 'color'; pintarAfinar(); $('#afinar')?.scrollIntoView({behavior: 'smooth', block: 'center'}); return; }
  if (d.qfmt) return cambio(() => { F.fmt = d.qfmt; });
  if (d.qlib) return cambio(() => { F.libre = d.qlib; });
  if ('qtxt' in d) return cambio(() => { F.texto = d.qtxt; });
});
document.querySelector('.estudio-tabs')?.addEventListener('click', e => {
  const b = e.target.closest('[role="tab"]'); if (b) cambiarTab(b.dataset.tab);
});
$('#bTema')?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('sura-tema', next); } catch (e) {}
  aviso(next === 'dark' ? 'Tema oscuro activado' : 'Tema claro activado');
});

// Pasos y copia
$('#pasos').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const pasos = M.pasos();
  if ('check' in b.dataset) return copiar('check', 'Copiado. Pégalo en el chat cuando salga la imagen.');
  if ('grano' in b.dataset) return copiar(granoArreglo(), 'Copiado. Pégalo en el mismo chat de la imagen.');
  if ('refarreglo' in b.dataset) return copiar(refArreglo(), 'Copiado. Pégalo en el mismo chat de la imagen.');
  if (b.dataset.alt) { const p = pasos[+b.dataset.alt]; return copiar(p.alt[1](), 'Nombre copiado'); }
  const p = pasos[+b.dataset.copiar]; if (!p) return;
  const texto = M.promptDe(p);
  copiar(texto, pasos.length === 1 ? 'Prompt copiado. Pégalo en ChatGPT.' : `Paso ${+b.dataset.copiar + 1} copiado`);
  confirmarCopiaCta();
  if (!sinMov()) document.querySelectorAll('#lienzo .sujeto').forEach((el, idx) => { setTimeout(() => { el.classList.remove('anim-celebrate'); void el.offsetWidth; el.classList.add('anim-celebrate'); setTimeout(() => el.classList.remove('anim-celebrate'), 760); }, idx * 55); });
  S.done[p.id] = true;
  if (p.rev) revi = {piezas: p.rev, pieza: p.rev[p.rev.length - 1], estado: '', probs: new Set(), nota: ''};
  if (p.id === pasos.find(x => x.k)?.id || pasos.length === 1) guardarEnBiblio();
  pintarPasos(); pintarRevision(); guardarLS(BORRADOR, foto());
});
$('#revision').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !revi) return; const d = b.dataset;
  if ('encima' in d) revi.encima = !revi.encima;
  if ('expandir' in d) { revi.ex = revi.ex ? null : {fmt: F.fmt, lado: F.texto === 'mitad izquierda' ? 'der' : F.texto === 'mitad derecha' ? 'izq' : 'centro', tam: 80, texto: true}; pintarRevision(); if (revi.ex) document.querySelector('.expandir')?.scrollIntoView({behavior: 'smooth', block: 'nearest'}); return; }
  if (d.exfmt) { revi.ex.fmt = d.exfmt; pintarRevision(); return; }
  if (d.exlado) { revi.ex.lado = d.exlado; pintarRevision(); return; }
  if ('exbajar' in d) return bajarBase();
  if ('excopiar' in d) return copiar(promptExpandir(), 'Prompt copiado. Pégalo en ChatGPT junto con la imagen base.');
  if ('otraimg' in d) { revi.foto = null; revi.analisis = null; pintarRevision(); return $('#revImg')?.click(); }
  if (d.pieza) { revi.pieza = d.pieza; revi.estado = ''; }
  if (d.rev === 'ok') { M.registrar(revi.pieza, 'ok', [], ''); revi.estado = 'guardado'; aviso('Anotado: salió bien'); }
  if (d.rev === 'mal') revi.estado = 'mal';
  if (d.rev === 'cancelar') revi.estado = '';
  if (d.prob) revi.probs.has(d.prob) ? revi.probs.delete(d.prob) : revi.probs.add(d.prob);
  if (d.rev === 'corregir') {
    const r = {pieza: revi.pieza, probs: [...revi.probs], nota: revi.nota.trim()};
    copiar(M.correccion(r), 'Corrección copiada. Pégala en el mismo chat.');
    M.registrar(r.pieza, 'mal', r.probs, r.nota); revi.estado = 'guardado';
  }
  pintarRevision();
});
$('#revision').addEventListener('change', e => {
  if (e.target.id === 'revImg') recibirImagen(e.target.files[0]);
  if (e.target.id === 'exTexto' && revi?.ex) revi.ex.texto = e.target.checked;
  if (e.target.id === 'exRes') recortarResultado(e.target.files[0]);
});
$('#revision').addEventListener('input', e => { if (e.target.id === 'exTam' && revi?.ex) { revi.ex.tam = +e.target.value; $('#exTamV').textContent = e.target.value + ' %'; dibujarEx(); } });
$('#revision').addEventListener('keydown', e => { const z = e.target.closest('.soltar'); if (z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); z.querySelector('input').click(); } });
$('#revision').addEventListener('dragover', e => { const z = e.target.closest('.soltar'); if (z) { e.preventDefault(); z.classList.add('encima'); } });
$('#revision').addEventListener('dragleave', e => { const z = e.target.closest('.soltar'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('encima'); });
$('#revision').addEventListener('drop', e => { const z = e.target.closest('.soltar'); if (!z) return; e.preventDefault(); z.classList.remove('encima'); recibirImagen(e.dataTransfer.files[0]); });
document.addEventListener('paste', e => { if (e.target.closest && e.target.closest('input,textarea')) return; const f = [...(e.clipboardData?.files || [])].find(x => /^image\//.test(x.type)); if (f) { e.preventDefault(); recibirImagen(f); } });
$('#revision').addEventListener('input', e => { if (e.target.id === 'revNota') { revi.nota = e.target.value; const b = $('#revision [data-rev=corregir]'); if (b) b.disabled = !(revi.probs.size || revi.nota.trim()); } });
$('#revision').addEventListener('change', e => { if (e.target.id === 'learnOn') { F.learnOn = e.target.checked; pintarPasos(); pintarPrompt(); guardarLS(BORRADOR, foto()); } });

$('#pasos').addEventListener('change', e => { if (e.target.matches('[data-atajo-img]')) recibirImagen(e.target.files[0]); });
$('#pasos').addEventListener('dragover', e => { const z = e.target.closest('.soltar-atajo'); if (z) { e.preventDefault(); z.classList.add('encima'); } });
$('#pasos').addEventListener('dragleave', e => { const z = e.target.closest('.soltar-atajo'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('encima'); });
$('#pasos').addEventListener('drop', e => { const z = e.target.closest('.soltar-atajo'); if (!z) return; e.preventDefault(); z.classList.remove('encima'); recibirImagen(e.dataTransfer.files[0]); });
$('#pasos').addEventListener('keydown', e => { const z = e.target.closest('.soltar-atajo'); if (z && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); z.querySelector('input')?.click(); } });

$('#bVer').addEventListener('click', () => { cambiarTab(tabActiva === 'prompt' ? 'entregar' : 'prompt'); });
$('#prompt').addEventListener('click', e => {
  const b = e.target.closest('[data-verpaso]'); if (b) { pasoVisto = +b.dataset.verpaso; pintarPrompt(); return; }
  const c = e.target.closest('[data-copiarprompt]'); if (c) { const p = M.pasos()[+c.dataset.copiarprompt]; if (p) copiar(M.promptDe(p), 'Prompt copiado'); }
});

$('#bDeshacer').addEventListener('click', deshacer);
$('#bSorpresa').addEventListener('click', () => cambio(() => {
  const prods = Object.keys(M.PROD).filter(p => p !== S.prod && p !== 'Libre');
  F.fundido = false;
  aplicarProducto(prods[Math.floor(Math.random() * prods.length)]);
  M.RAND.escena(); M.RAND.fondo(); M.RAND.personas(); if (S.pz.v) M.RAND.vehiculo();
  for (let i = 0; i < 40 && !lugarCabe(); i++) M.RAND.fondo();
  ajustarRoles(); F.sol = null;
  if (F.crea && !creativasDisp().includes(F.crea)) F.crea = '';
  revi = null;
}));
$('#bBiblio').addEventListener('click', panelBiblio);
$('#bGpt').addEventListener('click', panelGpt);
$('#marca').addEventListener('click', e => { e.preventDefault(); quitarRef(false); cambio(() => { S.fam = 'banner'; S.modo = 'rapido'; S.emo = ['alegría']; F.texto = ''; F.libre = 'en el centro'; F.toma = ''; F.crea = ''; F.luz = ''; F.sol = null; F.fundido = false; F.nombre = ''; F.extra = ''; F.temporada = ''; F.recurso = ''; aplicarProducto('Seguro de carro'); revi = null; }); aviso('Escena nueva'); });

// Eventos de la sección plegable "Partir de una imagen (opcional)"
$('#refToggle')?.addEventListener('click', () => { refAbierto = !refAbierto; pintarRef(); });
$('#refInput')?.addEventListener('change', e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) cargarRefArchivo(f); });
$('#refCuerpo')?.addEventListener('click', e => {
  const drop = e.target.closest('#refDrop');
  if (drop) { $('#refInput')?.click(); return; }
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('refCambiar' in d) { $('#refInput')?.click(); return; }
  if ('refQuitar' in d) { quitarRef(true); return; }
  if (d.refToma && REF_TOMAS[d.refToma] && F.ref?.usar) { cambio(() => { F.ref = {...F.ref, toma: d.refToma}; }); return; }
  if (d.refFmt && AR[d.refFmt]) { cambio(() => { F.fmt = d.refFmt; }); aviso(`Formato cambiado a ${M.FMTN[d.refFmt]}`); }
});
$('#refCuerpo')?.addEventListener('change', e => {
  if (e.target.id === 'refCalco' && F.ref?.usar) cambio(() => { F.ref = {...F.ref, calco: e.target.checked}; });
});
$('#refCuerpo')?.addEventListener('dragover', e => { const z = e.target.closest('#refDrop'); if (z) { e.preventDefault(); z.classList.add('encima'); } });
$('#refCuerpo')?.addEventListener('dragleave', e => { const z = e.target.closest('#refDrop'); if (z && !z.contains(e.relatedTarget)) z.classList.remove('encima'); });
$('#refCuerpo')?.addEventListener('drop', e => { const z = e.target.closest('#refDrop'); if (!z) return; e.preventDefault(); z.classList.remove('encima'); const f = e.dataTransfer?.files?.[0]; if (f) cargarRefArchivo(f); });
velo.addEventListener('click', cerrarPanel);
panel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if ('cerrar' in d) cerrarPanel();
  if ('copiargpt' in d) copiar(M.GPT, 'Instrucciones copiadas');
  if (d.abrir) { const it = biblio().find(x => x.id === d.abrir); if (it) { cambio(() => poner(it.estado)); revi = null; cerrarPanel(); aviso('Ilustración abierta'); } }
  if (d.borrar) { guardarLS(BIBLIO, biblio().filter(x => x.id !== d.borrar)); contarBiblio(); panelBiblio(); }
  if ('copiarapr' in d) copiar(M.aprendizajes() || 'Sin aprendizajes todavía.', 'Aprendizajes copiados');
  if ('borrarlog' in d) { M.borrarLog(); panelBiblio(); aviso('Revisiones borradas'); }
});

/* ---------- arranque ---------- */
const previo = leerLS(BORRADOR, null);
if (previo) { try { poner(previo); } catch (e) { aplicarProducto('Seguro de carro'); } }
else aplicarProducto('Seguro de carro');
if (CREATIVAS[F.toma]) { F.crea = F.toma; F.toma = ''; }
if (F.ref && F.ref.usar) refAbierto = true;
sincronizar(); contarBiblio(); pintar();
if (F.ref && F.ref.usar) {
  refDBLeer().then(val => {
    if (val) { refPonerUrl(val); pintar(); }
    else if (!refMem) { delete F.ref; refAbierto = false; pintar(); }
  });
}
/* ---------- expandir el fondo de una imagen ya hecha ---------- */
const SALIDA = {banner: [1440, 720], '16:9': [1920, 1080], '1:1': [1080, 1080], '4:5': [1080, 1350], '9:16': [1080, 1920]};
const LADO_T = {izq: 'a la izquierda', centro: 'al centro', der: 'a la derecha'};
let exImg = null, exSrc = '';
async function imgGrande() { const src = revi?.grande || revi?.foto; if (src !== exSrc) { exImg = await cargarImg(src); exSrc = src; } return exImg; }
function exGeo(ex, iw, ih) {
  const [a, b] = AR[ex.fmt], r = a / b;
  const [W, H] = r >= 1.2 ? [1536, 1024] : r <= .83 ? [1024, 1536] : [1024, 1024];
  let bw = W, bh = W / r; if (bh > H) { bh = H; bw = H * r; }
  const bx = (W - bw) / 2, by = (H - bh) / 2;
  let h2 = bh * ex.tam / 100, w2 = h2 * iw / ih; if (w2 > bw) { w2 = bw; h2 = w2 * ih / iw; }
  const x = ex.lado === 'izq' ? bx : ex.lado === 'der' ? bx + bw - w2 : bx + (bw - w2) / 2;
  const y = by + (bh - h2) / 2;
  return {W, H, bx, by, bw, bh, x, y, w: w2, h: h2};
}
function panelExpandir(ex) {
  return `<div class="expandir">
    <h4>Expandir el fondo</h4>
    <p class="nota">Le agrego espacio vacío a tu imagen y te doy un prompt para que ChatGPT lo pinte siguiendo la misma escena.</p>
    <div class="ex-fila"><span>Formato final</span><div class="seg" role="group" aria-label="Formato final">${Object.keys(AR).map(v => `<button data-exfmt="${v}" aria-pressed="${ex.fmt === v}">${esc(M.FMTN[v].replace(/ \d+×\d+/, ''))}</button>`).join('')}</div></div>
    <div class="ex-fila"><span>Tu imagen va</span><div class="seg" role="group" aria-label="Dónde va tu imagen">${Object.entries(LADO_T).map(([v, t]) => `<button data-exlado="${v}" aria-pressed="${ex.lado === v}">${cap(t.replace(/^a la |^al /, ''))}</button>`).join('')}</div></div>
    <div class="ex-fila"><label for="exTam">Tamaño de tu imagen</label><input type="range" id="exTam" min="40" max="100" step="5" value="${ex.tam}"><b id="exTamV">${ex.tam} %</b></div>
    <label class="ex-check"><input type="checkbox" id="exTexto" ${ex.texto ? 'checked' : ''}> La zona nueva es para poner texto: que quede sencilla</label>
    <canvas id="exCanvas" aria-label="Vista previa de la imagen expandida"></canvas>
    <p class="nota">La zona rayada la pinta ChatGPT. El recuadro punteado es el recorte final.</p>
    <ol class="ex-pasos">
      <li><button class="btn prim chico" data-exbajar>Descargar imagen base</button></li>
      <li><button class="btn linea chico" data-excopiar>Copiar prompt</button> y pégalo en ChatGPT con la imagen base.</li>
      <li><label class="btn suave chico ex-subir">Subir el resultado y recortarlo<input type="file" id="exRes" accept="image/*" hidden></label></li>
    </ol>
  </div>`;
}
async function dibujarEx() {
  const cv = $('#exCanvas'); if (!cv || !revi?.ex) return;
  const img = await imgGrande(), g = exGeo(revi.ex, img.naturalWidth, img.naturalHeight);
  const k = Math.min(520 / g.W, 360 / g.H);
  cv.width = Math.round(g.W * k); cv.height = Math.round(g.H * k);
  const c = cv.getContext('2d');
  c.fillStyle = '#E8ECF8'; c.fillRect(0, 0, cv.width, cv.height);
  c.save(); c.strokeStyle = 'rgba(3,50,198,.25)'; c.lineWidth = 1;
  for (let i = -cv.height; i < cv.width; i += 8) { c.beginPath(); c.moveTo(i, cv.height); c.lineTo(i + cv.height, 0); c.stroke(); }
  c.restore();
  c.drawImage(img, g.x * k, g.y * k, g.w * k, g.h * k);
  c.setLineDash([6, 4]); c.strokeStyle = '#0332C6'; c.lineWidth = 2;
  c.strokeRect(g.bx * k + 1, g.by * k + 1, g.bw * k - 2, g.bh * k - 2);
}
async function lienzoBase() {
  const img = await imgGrande(), g = exGeo(revi.ex, img.naturalWidth, img.naturalHeight);
  const c = document.createElement('canvas'); c.width = g.W; c.height = g.H;
  const x = c.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, g.W, g.H);
  x.drawImage(img, g.x, g.y, g.w, g.h);
  return {c, g};
}
function bajar(url, nombre) { const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); }
async function bajarBase() { const {c} = await lienzoBase(); bajar(c.toDataURL('image/png'), `sura-base-expandir-${revi.ex.fmt.replace(':', 'x')}.png`); aviso('Imagen base descargada'); }
function promptExpandir() {
  const ex = revi.ex, img = exImg; if (!img) return '';
  const g = exGeo(ex, img.naturalWidth, img.naturalHeight), m = 2;
  const lados = [g.x > m && 'a la izquierda', g.x + g.w < g.W - m && 'a la derecha', g.y > m && 'arriba', g.y + g.h < g.H - m && 'abajo'].filter(Boolean);
  const listaLados = lados.length > 1 ? lados.slice(0, -1).join(', ') + ' y ' + lados[lados.length - 1] : lados[0] || 'alrededor';
  const ladoTexto = ex.lado === 'der' ? 'la izquierda' : ex.lado === 'izq' ? 'la derecha' : 'arriba';
  return [
    'EXPANDIR FONDO · EDITA LA IMAGEN ADJUNTA (no generes una escena nueva).',
    `La imagen adjunta tiene la ilustración original y zonas blancas lisas ${listaLados}. Pinta SOLO esas zonas blancas continuando la misma escena hacia afuera: mismo estilo del banco SURA, mismo trazo fino azul marino, misma paleta, misma luz y misma perspectiva, sin costuras ni cambios de color en la unión. Lo que ya está dibujado no cambia: ni personas, ni caras, ni colores, ni encuadre, ni posición.`,
    ex.texto ? `La zona nueva de ${ladoTexto} es para poner texto encima: llénala con fondo continuo y sencillo (la continuación del cielo, la pared, la tapicería o el paisaje lejano, con muy poco detalle), sin personas, objetos nuevos, texto ni logos.` : '',
    `Entrega una sola imagen del mismo tamaño y proporción que la adjunta (${g.W}×${g.H}), sin bordes blancos.`
  ].filter(Boolean).join('\n\n');
}
async function recortarResultado(archivo) {
  if (!archivo || !/^image\//.test(archivo.type) || !revi?.ex) return aviso('Ese archivo no es una imagen.');
  const url = URL.createObjectURL(archivo);
  try {
    const res = await cargarImg(url), base = await imgGrande(), g = exGeo(revi.ex, base.naturalWidth, base.naturalHeight);
    const kx = res.naturalWidth / g.W, ky = res.naturalHeight / g.H;
    const [ow, oh] = SALIDA[revi.ex.fmt];
    const c = document.createElement('canvas'); c.width = ow; c.height = oh;
    c.getContext('2d').drawImage(res, g.bx * kx, g.by * ky, g.bw * kx, g.bh * ky, 0, 0, ow, oh);
    bajar(c.toDataURL('image/png'), `sura-${revi.ex.fmt.replace(':', 'x')}-${ow}x${oh}.png`);
    aviso(`Listo: ${ow}×${oh} descargada`);
  } catch (e) { aviso('No se pudo leer la imagen.'); }
  finally { URL.revokeObjectURL(url); }
}

/* ---------- toma y espacio para texto: se agregan al prompt que arma el motor ---------- */
function tomaIco(v) {
  const m = {'':'magic-wand', gpg:'panorama', pg:'frame-corners', pa:'user-rectangle', pm:'user-focus', pp:'smiley', pd:'magnifying-glass-plus'};
  return opIco(m[v] || 'camera');
}
function luzIco(v) {
  return opIco(v === 'marcada' ? 'sun' : v === 'integrada' ? 'sun-dim' : 'circle-half');
}
function refPjAviso() {
  return `<div class="ref-pj">${refUrl ? `<img src="${refUrl}" alt="">` : ''}<div><b>Se ve como en tu imagen</b><span>ChatGPT toma de tu foto el género, la edad, la piel, el cabello, la barba, la ropa y los accesorios. Aquí solo eliges la emoción y lo demás de la escena.</span><button type="button" class="ref-pj-btn" data-ref-manual>Personalizar de todos modos</button></div></div>`;
}
{ const base = M.promptDe; M.promptDe = compilarPrompt(base); pintar(); }

/* ---------- la vista previa reacciona al clic ---------- */
function saltar(el) { el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta'); }
function irA(dest) {
  if (dest === 'veh') detAbierto = 'veh';
  else { entActiva = dest; detAbierto = 'gente'; }
  pintarAfinar();
  const t = document.getElementById('t-' + dest) || $('#afinar');
  if (!t) return;
  t.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
}
var selPz = null; // pieza seleccionada en la vista previa: 'veh', 'p0', 'm1'…
const nombrePieza = ir => ir === 'veh' ? (F.vtipo === 'SUV' ? 'el SUV' : 'el vehículo') : ir[0] === 'p' ? `la persona ${+ir.slice(1) + 1}` : `${/a$/.test(S.pets[+ir.slice(1)]?.tipo || '') ? 'la' : 'el'} ${S.pets[+ir.slice(1)]?.tipo || 'mascota'}`;
function marcarSel() {
  const L = $('#lienzo'), dock = $('#herrDock');
  L.querySelector('.herr')?.remove();
  L.querySelectorAll('.fg.selPz').forEach(f => f.classList.remove('selPz'));
  const f = selPz && L.querySelector(`.fg[data-ir="${selPz}"]`);
  if (!f) {
    selPz = null;
    if (dock) { dock.hidden = true; dock.innerHTML = ''; }
    return;
  }
  f.classList.add('selPz');

  // Barra contextual debajo del tablero (nunca tapa los botones superiores del tablero)
  let botones = '';
  if (selPz === 'veh') {
    const colV = hexDe(F.vcolor);
    botones = `<button type="button" data-herr="vcolor" title="Cambiar color"><i class="herr-sw" style="background:${colV}"></i>Color</button>`
      + `<button type="button" data-herr="vtipo" title="Cambiar tipo de vehículo">${ph(VEH_ICO[F.vtipo] || 'car-profile')}Tipo</button>`;
  } else if (selPz[0] === 'p') {
    const p = S.people[+selPz.slice(1)];
    if (p) {
      const emos = [['alegría', 'smiley', 'Feliz'], ['calma', 'smiley-meh', 'Calma'], ['preocupación', 'smiley-nervous', 'Serio']];
      botones = emos.map(([v, ic, t]) => `<button type="button" data-herr="pemo" data-v="${v}" aria-pressed="${p.emo === v}">${ph(ic)}${t}</button>`).join('');
      if (S.pz.v) botones += `<button type="button" data-herr="pen" aria-pressed="${p.en === 'v'}">${ph('steering-wheel')}${p.en === 'v' ? 'Afuera' : 'Al carro'}</button>`;
    }
  } else if (selPz[0] === 'm') {
    const m = S.pets[+selPz.slice(1)];
    if (m) {
      botones = `<button type="button" data-herr="mtipo">${ph(PET_ICO[m.tipo] || 'paw-print')}Animal</button>`
        + `<button type="button" data-herr="mtam">${ph('arrows-out-simple')}${esc(cap(m.tam))}</button>`;
    }
  }
  botones += `<span class="herr-sep" aria-hidden="true"></span><button type="button" data-herr="editar">${ph('sliders-horizontal')}Editar</button><button type="button" data-herr="quitar">${ph('trash')}Quitar</button><button type="button" class="herr-cerrar" data-herr="cerrar" aria-label="Cerrar acciones rápidas">×</button>`;

  if (dock) {
    dock.setAttribute('aria-label', `Acciones para ${nombrePieza(selPz)}`);
    dock.innerHTML = `<span class="herr-tit">${esc(cap(nombrePieza(selPz)))}</span><div class="herr-btns">${botones}</div>`;
    dock.hidden = false;
  }
}
function quitarPieza(ir) {
  const nom = nombrePieza(ir);
  const L = $('#lienzo');
  const el = L.querySelector(`.fg[data-ir="${ir}"]`);
  if (el && L._dom) {
    const rl = L.getBoundingClientRect(), re = el.getBoundingClientRect();
    pufEnTablero(L, ((re.left + re.width / 2 - rl.left) / rl.width) * 100, ((re.top + re.height / 2 - rl.top) / rl.height) * 100);
  }
  cambio(() => {
    if (ir === 'veh') { S.pz.v = false; S.people.forEach(p => { if (p.en === 'v') p.en = ''; }); }
    else if (ir[0] === 'p') { S.people.splice(+ir.slice(1), 1); S.n = S.people.length; if (!S.n) { S.pz.p = false; S.n = 1; } }
    else S.pets.splice(+ir.slice(1), 1);
  });
  selPz = null; marcarSel();
  const menciona = ir === 'veh' ? /carro|auto|moto|veh[ií]culo|camioneta|van|suv|gr[uú]a/i.test(F.acc) : false;
  aviso(menciona ? `Quitaste ${nom}. La frase todavía lo menciona: cámbiala si hace falta.` : `Quitaste ${nom}. Puedes deshacerlo.`);
}

/* ---------- Interacciones jugables del tablero (cielo, sol, cámara, globito y arrastre a 6 casillas) ---------- */
let arrastreTab = null, pendTab = null, solArr = null, recienArrastro = false;
const CAM_PASOS = [
  ['', '', 'Normal'],
  ['pm', '', 'Cerca'],
  ['', 'c_contra', 'Desde abajo'],
  ['', 'c_picado', 'Desde arriba']
];
function ciclarCamaraTab() {
  const tm = distTm(), cr = creaTm();
  const idx = CAM_PASOS.findIndex(([t, c]) => t === tm && c === cr);
  const sig = CAM_PASOS[(idx + 1) % CAM_PASOS.length];
  cambio(() => { F.toma = sig[0]; F.crea = sig[1]; });
  aviso(`Cámara: ${sig[2]}`);
}
function slotMasCercano(clientX, clientY) {
  const r = $('#lienzo').getBoundingClientRect();
  const pad = 28;
  if (clientX < r.left - pad || clientX > r.right + pad || clientY < r.top - pad || clientY > r.bottom + pad) return null;
  const px = ((clientX - r.left) / r.width) * 100, py = ((clientY - r.top) / r.height) * 100;
  let best = null, bestD = 1e9;
  SLOTS_TAB.forEach(s => {
    const dx = px - s.x, dy = (py - (s.y - 8)) * 1.4;
    const d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = s; }
  });
  return best;
}
function marcarSlotHot(id) {
  $('#lienzo').querySelectorAll('.slot-tab').forEach(el => el.classList.toggle('is-hot', el.dataset.slot === id));
}
function agregarDesdeBandeja(kind, slot) {
  cambio(() => {
    if (slot) {
      F.libre = slot.libre;
      if (slot.toma) F.toma = slot.toma;
      else if (F.toma === 'gpg') F.toma = '';
    }
    if (kind === 'persona') { S.pz.p = true; S.n = Math.min(8, (S.pz.p ? S.n : 0) + 1); entActiva = 'p' + (S.n - 1); }
    else if (kind === 'mascota') { S.pz.p = true; S.pets.push(M.mascota()); entActiva = 'm' + (S.pets.length - 1); }
    else if (kind === 'vehiculo') {
      if (!S.pz.v) S.pz.v = true;
      else { const i = M.VTIPO.indexOf(F.vtipo); F.vtipo = M.VTIPO[(i + 1) % M.VTIPO.length]; }
    }
  });
}
function iniciarArrastreTab(e, info) {
  const L = $('#lienzo');
  selPz = null; marcarSel();
  L.classList.add('show-slots');
  const ghost = document.createElement('div');
  ghost.className = 'tab-drag-ghost';
  if (info.source === 'board' && info.el) {
    ghost.innerHTML = info.el.querySelector('.chip-card')?.outerHTML || '';
    info.el.classList.add('is-dragging');
  } else {
    const mapIco = {persona: 'user', mascota: 'paw-print', vehiculo: 'car-profile'};
    const mapNom = {persona: 'Persona', mascota: 'Mascota', vehiculo: cap(F.vtipo)};
    ghost.innerHTML = `<span class="chip-card chip-per"><span class="chip-ava" style="background:#0332C6">${ph(mapIco[info.kind] || 'sparkle')}</span><span class="chip-txt"><b>${esc(mapNom[info.kind])}</b><small>Soltar en casilla</small></span></span>`;
  }
  document.body.appendChild(ghost);

  arrastreTab = {
    ...info, ghost, pointerId: e.pointerId,
    x: e.clientX, y: e.clientY, lastX: e.clientX,
    angle: 0, angVel: 0, hot: slotMasCercano(e.clientX, e.clientY), raf: 0
  };
  marcarSlotHot(arrastreTab.hot?.id || null);

  const tick = () => {
    if (!arrastreTab) return;
    const vx = Math.max(-40, Math.min(40, arrastreTab.x - arrastreTab.lastX));
    arrastreTab.lastX = arrastreTab.x;
    if (!sinMov()) {
      const target = Math.max(-18, Math.min(18, vx * .75));
      arrastreTab.angVel += (target - arrastreTab.angle) * .22;
      arrastreTab.angVel *= .76;
      arrastreTab.angle += arrastreTab.angVel;
    } else arrastreTab.angle = 0;
    const w = arrastreTab.ghost.offsetWidth || 96, h = arrastreTab.ghost.offsetHeight || 46;
    arrastreTab.ghost.style.transform = `translate3d(${(arrastreTab.x - w / 2).toFixed(1)}px, ${(arrastreTab.y - h / 2).toFixed(1)}px, 0) rotate(${arrastreTab.angle.toFixed(1)}deg) scale(1.06)`;
    arrastreTab.raf = requestAnimationFrame(tick);
  };
  arrastreTab.raf = requestAnimationFrame(tick);
}
function terminarArrastreTab(cancelado) {
  if (!arrastreTab) return;
  cancelAnimationFrame(arrastreTab.raf);
  const d = arrastreTab;
  arrastreTab = null;
  const L = $('#lienzo');
  L.classList.remove('show-slots');
  marcarSlotHot(null);
  d.ghost.remove();
  if (d.el) d.el.classList.remove('is-dragging');
  recienArrastro = true;
  setTimeout(() => { recienArrastro = false; }, 120);
  if (cancelado) return;

  if (d.hot) {
    if (d.source === 'tray') {
      agregarDesdeBandeja(d.kind, d.hot);
    } else {
      cambio(() => {
        F.libre = d.hot.libre;
        if (d.hot.toma) F.toma = d.hot.toma;
        else if (F.toma === 'gpg') F.toma = '';
      });
      const el2 = L.querySelector(`.fg[data-ir="${d.ir}"]`);
      if (el2 && !sinMov()) { el2.classList.remove('anim-drop'); void el2.offsetWidth; el2.classList.add('anim-drop'); setTimeout(() => el2.classList.remove('anim-drop'), 460); }
    }
  } else if (d.source === 'board') {
    quitarPieza(d.ir);
  }
}

$('#bandejaRapida')?.addEventListener('pointerdown', e => {
  const b = e.target.closest('.br-item'); if (!b || e.button > 0) return;
  pendTab = {source: 'tray', kind: b.dataset.addKind, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY};
});
$('#bandejaRapida')?.addEventListener('keydown', e => {
  const b = e.target.closest('.br-item');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); agregarDesdeBandeja(b.dataset.addKind, null); }
});
$('#lienzo').addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const sol = e.target.closest('[data-sol-drag]');
  if (sol) {
    e.stopPropagation();
    const p0 = solPos(), r0 = $('#lienzo').getBoundingClientRect();
    solArr = {dx: p0.x - (e.clientX - r0.left) / r0.width * 100, dy: p0.y - (e.clientY - r0.top) / r0.height * 100, x0: e.clientX, y0: e.clientY, pos: null};
    sol.classList.add('dragging');
    try { sol.setPointerCapture(e.pointerId); } catch (_) {}
    return;
  }
  const f = e.target.closest('.fg[data-ir]');
  if (f) {
    e.stopPropagation();
    pendTab = {source: 'board', ir: f.dataset.ir, el: f, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY};
  }
});
window.addEventListener('pointermove', e => {
  if (solArr) {
    const L = $('#lienzo'), r = L.getBoundingClientRect();
    if (!solArr.pos && Math.hypot(e.clientX - solArr.x0, e.clientY - solArr.y0) < 4) return;
    const x = Math.max(SOL_LIM.x0, Math.min(SOL_LIM.x1, (e.clientX - r.left) / r.width * 100 + solArr.dx));
    const y = Math.max(SOL_LIM.y0, Math.min(SOL_LIM.y1, (e.clientY - r.top) / r.height * 100 + solArr.dy));
    solArr.pos = {x, y, fijo: true, nivel: solNivel(y)};
    L.classList.add('sol-arrastra');
    aplicarSolTablero(L, solArr.pos);
    return;
  }
  if (arrastreTab && e.pointerId === arrastreTab.pointerId) {
    arrastreTab.x = e.clientX; arrastreTab.y = e.clientY;
    arrastreTab.hot = slotMasCercano(e.clientX, e.clientY);
    marcarSlotHot(arrastreTab.hot?.id || null);
    return;
  }
  if (pendTab && e.pointerId === pendTab.pointerId) {
    if (Math.hypot(e.clientX - pendTab.startX, e.clientY - pendTab.startY) >= 8) {
      const p = pendTab; pendTab = null;
      iniciarArrastreTab(e, p);
    }
  }
});
window.addEventListener('pointerup', e => {
  if (solArr) {
    const pos = solArr.pos;
    solArr = null;
    $('#lienzo').classList.remove('sol-arrastra');
    $('#lienzo').querySelector('[data-sol-drag]')?.classList.remove('dragging');
    recienArrastro = true; setTimeout(() => { recienArrastro = false; }, 120);
    if (pos) dejarSol(pos.x, pos.y);
    return;
  }
  if (arrastreTab && e.pointerId === arrastreTab.pointerId) { terminarArrastreTab(false); return; }
  if (pendTab && e.pointerId === pendTab.pointerId) {
    const p = pendTab; pendTab = null;
    if (p.source === 'tray') agregarDesdeBandeja(p.kind, null);
  }
});
window.addEventListener('pointercancel', e => {
  if (solArr) { solArr = null; $('#lienzo').classList.remove('sol-arrastra'); $('#lienzo').querySelector('[data-sol-drag]')?.classList.remove('dragging'); aplicarSolTablero($('#lienzo'), solPos()); }
  if (arrastreTab && e.pointerId === arrastreTab.pointerId) terminarArrastreTab(true);
  if (pendTab && e.pointerId === pendTab.pointerId) pendTab = null;
});

function tocarLienzo(e) {
  if (recienArrastro) return;
  if (e.target.closest('[data-sol-drag]')) return;
  if (e.target.closest('[data-cam-ciclo]')) { e.stopPropagation(); ciclarCamaraTab(); return; }
  if (e.target.closest('[data-sky-tap]')) {
    e.stopPropagation();
    if (S.fam === 'spot') return;
    const i = CIELOS_CICLO.indexOf(S.cielo || 'dia');
    const sig = CIELOS_CICLO[(i + 1) % CIELOS_CICLO.length];
    cambio(() => { S.cielo = sig; });
    aviso(`Cielo: ${CIELO_T[sig]}`);
    return;
  }
  const hud = e.target.closest('[data-hud]');
  if (hud) {
    e.stopPropagation();
    if (hud.dataset.hud === 'color') { detAbierto = 'color'; pintarAfinar(); $('#afinar')?.scrollIntoView({behavior: 'smooth', block: 'center'}); return; }
    const b = document.querySelector(`.ficha[data-k="${hud.dataset.hud}"]`);
    if (b) abrirPop(b);
    return;
  }
  const h = e.target.closest('[data-herr]');
  if (h) {
    e.stopPropagation();
    const ir = selPz, act = h.dataset.herr;
    if (act === 'quitar') return quitarPieza(ir);
    if (act === 'editar') { selPz = null; marcarSel(); irA(ir); return; }
    if (act === 'vcolor') return cambio(() => { const i = M.VCOL.indexOf(F.vcolor); F.vcolor = M.VCOL[(i + 1) % M.VCOL.length]; });
    if (act === 'vtipo') return cambio(() => { const i = M.VTIPO.indexOf(F.vtipo); F.vtipo = M.VTIPO[(i + 1) % M.VTIPO.length]; });
    if (act === 'pemo' && ir?.[0] === 'p') return cambio(() => { const p = S.people[+ir.slice(1)]; if (p) p.emo = p.emo === h.dataset.v ? 'según la escena' : h.dataset.v; });
    if (act === 'pen' && ir?.[0] === 'p') return cambio(() => { const p = S.people[+ir.slice(1)]; if (p) p.en = p.en === 'v' ? 'fuera' : 'v'; });
    if (act === 'mtipo' && ir?.[0] === 'm') return cambio(() => { const m = S.pets[+ir.slice(1)]; if (m) m.tipo = M.PTIPO[(M.PTIPO.indexOf(m.tipo) + 1) % M.PTIPO.length]; });
    if (act === 'mtam' && ir?.[0] === 'm') return cambio(() => { const m = S.pets[+ir.slice(1)]; if (m) m.tam = M.PTAM[(M.PTAM.indexOf(m.tam) + 1) % M.PTAM.length]; });
    return;
  }
  const f = e.target.closest('.fg[data-ir]');
  if (f) { saltar(f); selPz = selPz === f.dataset.ir ? null : f.dataset.ir; marcarSel(); return; }
  if (selPz) { selPz = null; marcarSel(); return; }
  const z = e.target.closest('.zona-txt');
  const k = z ? 'texto' : (S.fam === 'spot' ? 'fam' : 'fondo');
  const b = document.querySelector(`.ficha[data-k="${k}"]`);
  if (b) { b.scrollIntoView({block: 'nearest'}); abrirPop(b); }
}
document.addEventListener('keydown', e => {
  if (e.target.closest?.('[data-sol-drag]')) {
    const mv = {ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4]}[e.key];
    if (mv) { e.preventDefault(); const q = solPos(); dejarSol(q.x + mv[0], q.y + mv[1]); }
    return;
  }
  if (!selPz || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    const ord = ['en la mitad izquierda', 'en el centro', 'en la mitad derecha'];
    const i = Math.max(0, ord.indexOf(F.libre));
    const ni = e.key === 'ArrowLeft' ? Math.max(0, i - 1) : Math.min(2, i + 1);
    if (ni !== i) cambio(() => { F.libre = ord[ni]; });
  }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quitarPieza(selPz); }
  if (e.key === 'Escape') { selPz = null; marcarSel(); }
});
function aplicarAccionHerr(h) {
  const ir = selPz, act = h.dataset.herr;
  if (act === 'cerrar') { selPz = null; marcarSel(); return; }
  if (!ir) return;
  if (act === 'quitar') return quitarPieza(ir);
  if (act === 'editar') { selPz = null; marcarSel(); irA(ir); return; }
  if (act === 'vcolor') return cambio(() => { const i = M.VCOL.indexOf(F.vcolor); F.vcolor = M.VCOL[(i + 1) % M.VCOL.length]; });
  if (act === 'vtipo') return cambio(() => { const i = M.VTIPO.indexOf(F.vtipo); F.vtipo = M.VTIPO[(i + 1) % M.VTIPO.length]; });
  if (act === 'pemo' && ir?.[0] === 'p') return cambio(() => { const p = S.people[+ir.slice(1)]; if (p) p.emo = p.emo === h.dataset.v ? 'según la escena' : h.dataset.v; });
  if (act === 'pen' && ir?.[0] === 'p') return cambio(() => { const p = S.people[+ir.slice(1)]; if (p) p.en = p.en === 'v' ? 'fuera' : 'v'; });
  if (act === 'mtipo' && ir?.[0] === 'm') return cambio(() => { const m = S.pets[+ir.slice(1)]; if (m) m.tipo = M.PTIPO[(M.PTIPO.indexOf(m.tipo) + 1) % M.PTIPO.length]; });
  if (act === 'mtam' && ir?.[0] === 'm') return cambio(() => { const m = S.pets[+ir.slice(1)]; if (m) m.tam = M.PTAM[(M.PTAM.indexOf(m.tam) + 1) % M.PTAM.length]; });
}
$('#lienzoHud')?.addEventListener('click', e => {
  if (e.target.closest('[data-cam-ciclo]')) { e.stopPropagation(); ciclarCamaraTab(); return; }
  const hud = e.target.closest('[data-hud]');
  if (!hud) return;
  e.stopPropagation();
  if (hud.dataset.hud === 'color') { detAbierto = 'color'; pintarAfinar(); $('#afinar')?.scrollIntoView({behavior: 'smooth', block: 'center'}); return; }
  const b = document.querySelector(`.ficha[data-k="${hud.dataset.hud}"]`);
  if (b) abrirPop(b);
});
$('#herrDock')?.addEventListener('click', e => {
  const h = e.target.closest('[data-herr]');
  if (h) { e.stopPropagation(); aplicarAccionHerr(h); }
});
function dispararCopiaPrincipal(btn) {
  const sig = btn?.dataset.sig || '0';
  const target = $(`#pasos [data-copiar="${sig}"]`) || $('#pasos [data-copiar="0"]');
  if (target) { target.click(); return; }
  const pasos = M.pasos();
  if (pasos[0]) { copiar(M.promptDe(pasos[0]), 'Prompt copiado. Pégalo en ChatGPT.'); confirmarCopiaCta(); }
}
$('#bCopiarHero')?.addEventListener('click', e => dispararCopiaPrincipal(e.currentTarget));
$('#bmTablero')?.addEventListener('click', () => {
  $('#lienzo')?.scrollIntoView({behavior: sinMov() ? 'auto' : 'smooth', block: 'center'});
});
$('#bmCopiar')?.addEventListener('click', e => dispararCopiaPrincipal(e.currentTarget));
$('#lienzo').addEventListener('click', tocarLienzo);
$('#lienzo').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.fg[data-ir]')) { e.preventDefault(); tocarLienzo(e); } });

}
