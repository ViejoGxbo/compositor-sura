/* Armador con piezas del banco SURA.
   Solo aparece si existe kit/indice.json (el kit vive en el computador y no se sube a GitHub).
   Toma las piezas de los SVG reales del banco, permite colocarlas en un lienzo y exporta un SVG editable. */
(() => {
const FMT = {banner: [1440, 720, 'Banner'], '16:9': [1920, 1080, '16:9'], '1:1': [1080, 1080, '1:1'], '4:5': [1080, 1350, '4:5'], '9:16': [1080, 1920, '9:16']};
const GUARDADO = 'sura-armador';
const NS = 'http://www.w3.org/2000/svg';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
let indice = [], fuentes = {}, estado = {fmt: 'banner', items: []}, sel = -1, selGrp = null, editGrp = null, fuenteAbierta = null, hist = [];
const grupoIndices = g => g ? estado.items.reduce((a, it, i) => (it.grp === g && a.push(i), a), []) : [];
const grupoItems = g => g ? estado.items.filter(it => it.grp === g) : [];
function grupoCaja(lista) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  lista.forEach(it => {
    const hw = it.bb[2] * Math.abs(it.s) / 2, hh = it.bb[3] * Math.abs(it.s) / 2;
    if (it.x - hw < x0) x0 = it.x - hw;
    if (it.y - hh < y0) y0 = it.y - hh;
    if (it.x + hw > x1) x1 = it.x + hw;
    if (it.y + hh > y1) y1 = it.y + hh;
  });
  return [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0), (x0 + x1) / 2, (y0 + y1) / 2];
}
function escalarGrupo(g, factor) {
  const lista = grupoItems(g); if (!lista.length || !isFinite(factor) || factor <= 0) return;
  const [, , , , cx, cy] = grupoCaja(lista);
  lista.forEach(it => {
    it.x = cx + (it.x - cx) * factor;
    it.y = cy + (it.y - cy) * factor;
    it.s *= factor;
  });
}
try { const g = JSON.parse(localStorage.getItem(GUARDADO)); if (g && g.items) estado = g; } catch (e) {}
const guardar = () => { try { localStorage.setItem(GUARDADO, JSON.stringify(estado)); } catch (e) {} };
const historia = () => { hist.push(JSON.stringify(estado)); if (hist.length > 50) hist.shift(); };

/* ---------- carga de fuentes y piezas ---------- */
let medidor, defsGlobal;
function prepararMedidor() {
  if (medidor) return;
  medidor = document.createElementNS(NS, 'svg');
  medidor.setAttribute('aria-hidden', 'true');
  medidor.style.cssText = 'position:absolute;left:-99999px;top:0;width:10px;height:10px;overflow:hidden';
  defsGlobal = document.createElementNS(NS, 'svg');
  defsGlobal.setAttribute('aria-hidden', 'true');
  defsGlobal.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.append(medidor, defsGlobal);
}
const CONTENEDOR = /^(defs|style|title|desc|metadata)$/i;
function hijosVisibles(nodo) { return [...nodo.children].filter(n => !CONTENEDOR.test(n.tagName)); }
function medir(nodo) {
  const g = document.createElementNS(NS, 'g');
  g.append(nodo.cloneNode(true));
  medidor.append(g);
  let b; try { b = g.getBBox(); } catch (e) { b = {x: 0, y: 0, width: 0, height: 0}; }
  g.remove();
  return [b.x, b.y, b.width, b.height];
}
// Baja por los grupos envolventes únicos hasta encontrar varias piezas.
function piezasDe(raiz, base = []) {
  let nodo = raiz, ruta = [...base];
  for (let k = 0; k < 4; k++) { const h = hijosVisibles(nodo); if (h.length === 1 && h[0].tagName.toLowerCase() === 'g') { nodo = h[0]; ruta.push(0); } else break; }
  return hijosVisibles(nodo).map((n, i) => ({ruta: [...ruta, i], nodo: n}));
}
function nodoDe(id, ruta) {
  let n = fuentes[id].raiz;
  for (const i of ruta) n = hijosVisibles(n)[i];
  return n;
}
async function cargarFuente(id) {
  if (fuentes[id]) return fuentes[id];
  prepararMedidor();
  const txt = await (await fetch('kit/fuentes/' + id + '.svg')).text();
  const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
  const raiz = doc.documentElement;
  const defs = [...raiz.children].filter(n => /^(defs|style)$/i.test(n.tagName));
  defs.forEach(d => defsGlobal.append(document.importNode(d, true)));
  const vb = (raiz.getAttribute('viewBox') || '0 0 1000 1000').split(/[\s,]+/).map(Number);
  const f = {id, raiz: document.importNode(raiz, true), vb, defs};
  fuentes[id] = f;
  const area = vb[2] * vb[3];
  let piezas = piezasDe(f.raiz).map(p => ({ruta: p.ruta, bb: medir(nodoDe(id, p.ruta))}));
  // si la ilustración viene en muy pocos grupos grandes, abre un nivel más para que salgan personas y objetos
  for (let vuelta = 0; vuelta < 2 && piezas.length < 4; vuelta++) {
    piezas = piezas.flatMap(p => {
      const n = nodoDe(id, p.ruta), h = hijosVisibles(n);
      if (h.length < 2 || p.bb[2] * p.bb[3] < area * .08) return [p];
      return h.map((_, j) => ({ruta: [...p.ruta, j], bb: medir(h[j])}));
    });
  }
  f.piezas = piezas.filter(p => p.bb[2] * p.bb[3] > area * .0004);
  return f;
}
const marcado = (id, ruta) => nodoDe(id, ruta).outerHTML;

/* ---------- interfaz ---------- */
let panel;
function abrir() {
  if (!panel) construir();
  panel.hidden = false;
  document.body.style.overflow = 'hidden';
  pintarLista(); pintarLienzo();
  panel.querySelector('.ar-cerrar').focus();
}
function cerrar() { panel.hidden = true; document.body.style.overflow = ''; }
function construir() {
  panel = document.createElement('div');
  panel.className = 'armador';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'true');
  panel.setAttribute('aria-label', 'Armar con piezas del banco');
  panel.innerHTML = `
    <header class="ar-barra">
      <h2>Armar con piezas del banco</h2>
      <div class="ar-fmt" role="group" aria-label="Formato">${Object.entries(FMT).map(([k, v]) => `<button data-fmt="${k}">${v[2]}</button>`).join('')}</div>
      <div class="ar-acc">
        <button class="btn suave" data-ar="deshacer">Deshacer</button>
        <button class="btn suave" data-ar="vaciar">Vaciar</button>
        <button class="btn prim" data-ar="exportar">Descargar SVG</button>
        <button class="btn suave ar-cerrar" data-ar="cerrar" aria-label="Cerrar">✕</button>
      </div>
    </header>
    <aside class="ar-lista" aria-label="Ilustraciones del banco"></aside>
    <main class="ar-centro">
      <div class="ar-mesa"><svg class="ar-lienzo" xmlns="${NS}" role="application" aria-label="Lienzo"></svg></div>
      <div class="ar-herr" role="toolbar" aria-label="Pieza seleccionada" hidden>
        <span class="ar-herr-etiq" hidden></span>
        <button data-h="juntar" class="ar-herr-juntar" hidden>Mover junta</button>
        <button data-h="menos" aria-label="Más pequeña">−</button>
        <input type="range" min="10" max="400" step="1" aria-label="Tamaño">
        <button data-h="mas" aria-label="Más grande">+</button>
        <button data-h="voltear">Voltear</button>
        <button data-h="adelante">Adelante</button>
        <button data-h="atras">Atrás</button>
        <button data-h="separar">Editar partes</button>
        <button data-h="duplicar">Duplicar</button>
        <button data-h="quitar" class="peligro">Quitar</button>
      </div>
      <p class="ar-nota">Arrastra para mover toda la ilustración junta. Haz doble clic sobre una parte (o toca «Editar partes») para moverla por separado; al hacer clic afuera vuelve a moverse toda junta.</p>
    </main>`;
  document.body.append(panel);
  panel.addEventListener('click', clic);
  let sliderHist = false;
  const rng = panel.querySelector('.ar-herr input');
  rng.addEventListener('pointerdown', () => { sliderHist = false; });
  rng.addEventListener('input', e => {
    const val = Math.max(10, +e.target.value);
    if (selGrp) {
      const lista = grupoItems(selGrp); if (!lista.length) return;
      if (!sliderHist) { historia(); sliderHist = true; }
      const cur = lista[0].s / lista[0].s0;
      escalarGrupo(selGrp, (val / 100) / cur);
      pintarLienzo(false);
      return;
    }
    const it = estado.items[sel]; if (!it) return;
    if (!sliderHist) { historia(); sliderHist = true; }
    it.s = val / 100 * it.s0; pintarLienzo(false);
  });
  rng.addEventListener('change', () => { sliderHist = false; guardar(); });
  panel.addEventListener('keydown', tecla);
  const L = panel.querySelector('.ar-lienzo');
  L.addEventListener('pointerdown', agarrar);
}
const CATS = [
  ['todo',       'Todo',       'squares-four'],
  ['fondos',     'Fondos',     'image-square'],
  ['escenarios', 'Banners',    'panorama'],
  ['personas',   'Personas',   'users'],
  ['objetos',    'Objetos',    'shapes'],
  ['vehiculos',  'Vehículos',  'car-profile'],
  ['mascotas',   'Mascotas',   'paw-print']
];
const CAT_NOM = {fondos: 'Fondo limpio', escenarios: 'Banner completo', personas: 'Persona', objetos: 'Objeto', vehiculos: 'Vehículo', mascotas: 'Mascota'};
/* Fondos puros extraídos capa por capa de los SVG del banco (sin personas ni vehículos) */
const FONDOS_DEF = [
  {srcId: 'k59',  titulo: 'Cocina',                carpeta: 'Hogar',     rutas: [[0],[1],[2],[3],[4]], kw: 'cocina interior hogar nevera ventana'},
  {srcId: 'k60',  titulo: 'Sala de noche',         carpeta: 'Hogar',     rutas: [[0],[1]], kw: 'sala noche interior hogar cuarto pared'},
  {srcId: 'k61',  titulo: 'Sala de día',           carpeta: 'Hogar',     rutas: [[0]], kw: 'sala dia interior hogar cuarto ventana planta'},
  {srcId: 'k62',  titulo: 'Apartamento',           carpeta: 'Hogar',     rutas: [[0,0,0],[0,0,1]], kw: 'apartamento interior cocina puerta hogar'},
  {srcId: 'k65',  titulo: 'Calle con edificios',   carpeta: 'Movilidad', rutas: [[0]], kw: 'calle ciudad edificios avenida exterior dia'},
  {srcId: 'k66',  titulo: 'Carretera con árboles', carpeta: 'Movilidad', rutas: [[0]], kw: 'carretera rural arboles montanas via exterior dia'},
  {srcId: 'k67',  titulo: 'Avenida de ciudad',     carpeta: 'Movilidad', rutas: [[0],[4]], kw: 'avenida ciudad casas calle arboles exterior dia'},
  {srcId: 'k70',  titulo: 'Paisaje de lago',       carpeta: 'Movilidad', rutas: [[0,0],[0,1],[0,2]], kw: 'lago agua paisaje naturaleza arboles exterior dia'},
  {srcId: 'k74',  titulo: 'Campo al atardecer',    carpeta: 'Movilidad', rutas: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[0,10],[1]], kw: 'campo atardecer naturaleza montanas arboles camping exterior'},
  {srcId: 'k75',  titulo: 'Campo de noche',        carpeta: 'Movilidad', rutas: [[0,0],[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[0,9],[1]], kw: 'campo noche luna estrellas naturaleza montanas camping exterior'},
  {srcId: 'k76',  titulo: 'Cabina de carro',       carpeta: 'Movilidad', rutas: [[0]], kw: 'cabina interior carro timon volante parabrisas tablero'},
  {srcId: 'k78',  titulo: 'Ciudad con árboles',    carpeta: 'Movilidad', rutas: [[0],[1],[2],[3],[4],[5],[6],[7],[8],[9],[10],[11],[12],[13],[14],[15],[16]], kw: 'ciudad calle edificios arboles palmas exterior'},
  {srcId: 'k79',  titulo: 'Calle bajo lluvia',     carpeta: 'Movilidad', rutas: [[0],[2]], kw: 'calle lluvia acera muro exterior tormenta'},
  {srcId: 'k80',  titulo: 'Mirador rural',         carpeta: 'Movilidad', rutas: [[0],[1,1]], kw: 'mirador paisaje montanas cielo baranda rural exterior dia'},
  {srcId: 'k114', titulo: 'Terminal aeropuerto',   carpeta: 'Viajes',    rutas: [[0],[1],[2],[3],[4],[5]], kw: 'aeropuerto terminal ventanales viaje interior dia'},
  {srcId: 'k115', titulo: 'Cabina de avión',       carpeta: 'Viajes',    rutas: [[0],[1],[2]], kw: 'avion cabina ventanas nubes cielo viaje interior'}
];
const normTxt = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const limpiarNombre = n => String(n || '')
  .replace(/^footer-arriendo-1440x720-off$/i, 'Arriendo sala (noche)')
  .replace(/^footer-arriendo-1440x720-on-1$/i, 'Arriendo sala (día)')
  .replace(/^banner llaves$/i, 'Entrega de llaves')
  .replace(/^Card moto 1440x650$/i, 'Moto en ciudad')
  .replace(/\s*\d{3,4}x\d{3,4}\s*/gi, ' ')
  .replace(/\s+/g, ' ')
  .replace(/^./, c => c.toUpperCase())
  .trim();
let buscado = '', catActiva = 'todo', temaActivo = '';
function itemsFiltrados() {
  const q = normTxt(buscado.trim());
  const palabras = q ? q.split(/\s+/).filter(Boolean) : [];
  return indice.filter(f => {
    if (catActiva !== 'todo' && f.cat !== catActiva) return false;
    if (temaActivo && f.carpeta !== temaActivo) return false;
    if (palabras.length && !palabras.every(w => f.busca.includes(w))) return false;
    return true;
  });
}
function svgFondo(meta) {
  const f = fuentes[meta.srcId]; if (!f) return '';
  return `<svg viewBox="${f.vb.join(' ')}" aria-hidden="true">${meta.rutas.map(rt => marcado(f.id, rt)).join('')}</svg>`;
}
function piezasDeFondo(meta) {
  const f = fuentes[meta.srcId]; if (!f) return [];
  return meta.rutas.map(rt => ({ruta: rt, bb: medir(nodoDe(f.id, rt))})).filter(p => p.bb[2] * p.bb[3] > 0);
}
let prevToken = 0;
async function cargarPreviosFondos(caja, lista) {
  const fondos = lista.filter(f => f.rutas);
  if (!fondos.length) return;
  const tok = ++prevToken;
  for (const meta of fondos) {
    if (tok !== prevToken) return;
    if (!fuentes[meta.srcId]) await cargarFuente(meta.srcId);
    if (tok !== prevToken) return;
    const slot = caja.querySelector(`[data-bg-prev="${meta.id}"]`);
    if (slot) slot.innerHTML = svgFondo(meta);
  }
}
function actualizarResultados(caja) {
  const lista = itemsFiltrados();
  const grid = caja.querySelector('.ar-grid'), nada = caja.querySelector('.ar-nada'), cnt = caja.querySelector('.ar-cnt');
  if (cnt) cnt.textContent = `${lista.length} ${lista.length === 1 ? 'ilustración' : 'ilustraciones'}`;
  if (nada) nada.hidden = !!lista.length;
  if (!grid) return;
  grid.innerHTML = lista.map(f => {
    const prev = f.rutas
      ? `<span class="ar-thumb ar-thumb-svg" data-bg-prev="${f.id}">${fuentes[f.srcId] ? svgFondo(f) : `<i class="ph-duotone ph-image-square" aria-hidden="true"></i>`}</span>`
      : `<span class="ar-thumb">${f.thumb ? `<img src="${f.thumb}" alt="${esc(f.titulo)}" loading="lazy">` : `<i class="ph-duotone ph-image" aria-hidden="true"></i>`}</span>`;
    return `
    <div class="ar-card">
      <button type="button" class="ar-card-ver" data-fuente="${f.id}" title="Ver partes de ${esc(f.titulo)}">
        ${prev}
        <span class="ar-card-meta"><b>${esc(f.titulo)}</b><span>${esc(CAT_NOM[f.cat] || f.carpeta)} · ${esc(f.carpeta)}</span></span>
      </button>
      <button type="button" class="ar-card-add" data-rapido="${f.id}" aria-label="Agregar ${esc(f.titulo)} al lienzo" title="${f.rutas ? 'Poner como fondo detrás' : 'Agregar completa al lienzo'}">+</button>
    </div>`;
  }).join('');
  cargarPreviosFondos(caja, lista);
}
async function pintarLista() {
  const caja = panel.querySelector('.ar-lista');
  if (!fuenteAbierta) {
    const temas = [...new Set(indice.map(f => f.carpeta))].sort();
    const cuentas = {todo: indice.length};
    indice.forEach(f => { cuentas[f.cat] = (cuentas[f.cat] || 0) + 1; });
    caja.innerHTML = `
      <div class="ar-filtros">
        <div class="ar-busc-wrap">
          <i class="ph ph-magnifying-glass" aria-hidden="true"></i>
          <input class="ar-buscar" type="search" placeholder="Buscar: banner, médico, perro, carro…" aria-label="Buscar ilustración" value="${esc(buscado)}">
        </div>
        <div class="ar-cats" role="tablist" aria-label="Categorías de piezas">
          ${CATS.map(([k, n, ic]) => `<button type="button" role="tab" class="ar-cat" data-cat="${k}" aria-selected="${catActiva === k}"><i class="ph-duotone ph-${ic}" aria-hidden="true"></i><span>${n}</span><em>${cuentas[k] || 0}</em></button>`).join('')}
        </div>
        <div class="ar-subfiltros">
          <select class="ar-tema-sel" aria-label="Filtrar por tema">
            <option value="">Todos los temas</option>
            ${temas.map(t => `<option value="${esc(t)}"${temaActivo === t ? ' selected' : ''}>${esc(t)}</option>`).join('')}
          </select>
          <span class="ar-cnt"></span>
        </div>
      </div>
      <div class="ar-grid"></div>
      <p class="ar-ayuda ar-nada" hidden>No hay ilustraciones que coincidan. Prueba otra categoría o borra el filtro.</p>`;
    const inp = caja.querySelector('.ar-buscar');
    inp.addEventListener('input', () => { buscado = inp.value; actualizarResultados(caja); });
    const selTema = caja.querySelector('.ar-tema-sel');
    selTema.addEventListener('change', () => { temaActivo = selTema.value; actualizarResultados(caja); });
    actualizarResultados(caja);
    return;
  }
  const meta = indice.find(f => f.id === fuenteAbierta);
  caja.innerHTML = `<button type="button" class="enlace" data-ar="volver">← Volver al catálogo</button>
    <div class="ar-det-cab"><h3>${esc(meta.titulo)}</h3><span class="ar-det-tag">${esc(CAT_NOM[meta.cat] || meta.carpeta)} · ${esc(meta.carpeta)}</span></div>
    <p class="ar-cargando">Cargando piezas SVG…</p>`;
  const f = await cargarFuente(meta.srcId || fuenteAbierta);
  if (fuenteAbierta !== meta.id) return;
  const piezas = meta.rutas ? piezasDeFondo(meta) : f.piezas;
  const prevHtml = meta.rutas
    ? `<div class="ar-det-prev ar-det-svg">${svgFondo(meta)}</div>`
    : (meta.thumb ? `<div class="ar-det-prev"><img src="${meta.thumb}" alt="${esc(meta.titulo)}"></div>` : '');
  const txtBtn = meta.rutas ? `Poner fondo completo (${piezas.length} ${piezas.length === 1 ? 'capa' : 'capas'})` : `Agregar completa (${piezas.length} partes juntas)`;
  caja.innerHTML = `<button type="button" class="enlace" data-ar="volver">← Volver al catálogo</button>
    <div class="ar-det-cab"><h3>${esc(meta.titulo)}</h3><span class="ar-det-tag">${esc(CAT_NOM[meta.cat] || meta.carpeta)} · ${esc(meta.carpeta)}</span></div>
    ${prevHtml}
    <button type="button" class="btn prim ar-todo" data-todo="${meta.id}">${txtBtn}</button>
    <p class="ar-ayuda">O toca una parte para agregarla suelta:</p>
    <div class="ar-piezas">${piezas.map((p, k) => `<button type="button" data-pieza="${k}" title="Agregar parte ${k + 1}"><svg viewBox="${p.bb.join(' ')}" aria-hidden="true">${marcado(f.id, p.ruta)}</svg></button>`).join('')}</div>`;
}
function escalaBase(f) { const [, AH] = FMT[estado.fmt]; return AH * .9 / f.vb[3]; }
function nuevoItem(f, p, x, y, s, grp) {
  const it = {src: f.id, ruta: p.ruta, bb: p.bb, x, y, s, s0: s, fx: 1};
  if (grp) it.grp = grp;
  return it;
}
function pintarLienzo(conHerr = true) {
  const [AW, AH] = FMT[estado.fmt];
  const L = panel.querySelector('.ar-lienzo');
  L.setAttribute('viewBox', `0 0 ${AW} ${AH}`);
  panel.querySelectorAll('[data-fmt]').forEach(b => b.setAttribute('aria-pressed', b.dataset.fmt === estado.fmt));
  const faltan = [...new Set(estado.items.map(i => i.src))].filter(id => !fuentes[id]);
  if (faltan.length) { L.innerHTML = `<rect width="${AW}" height="${AH}" fill="#fff"/><text x="${AW / 2}" y="${AH / 2}" text-anchor="middle" font-size="${AH / 24}" fill="#8089C4">Cargando piezas…</text>`; Promise.all(faltan.map(cargarFuente)).then(() => pintarLienzo()); return; }
  if (selGrp && !grupoItems(selGrp).length) selGrp = null;
  if (editGrp && !grupoItems(editGrp).length) editGrp = null;
  let h = `<rect width="${AW}" height="${AH}" fill="#fff"/>`;
  estado.items.forEach((it, i) => {
    const [bx, by, bw, bh] = it.bb, cx = bx + bw / 2, cy = by + bh / 2;
    h += `<g class="ar-pz${!selGrp && i === sel ? ' sel' : ''}" data-i="${i}" transform="translate(${r(it.x)} ${r(it.y)}) scale(${r4(it.s * it.fx)} ${r4(it.s)}) translate(${r(-cx)} ${r(-cy)})">${marcado(it.src, it.ruta)}<rect class="ar-caja" x="${bx}" y="${by}" width="${bw}" height="${bh}" vector-effect="non-scaling-stroke"/></g>`;
  });
  if (selGrp) {
    const [gx, gy, gw, gh] = grupoCaja(grupoItems(selGrp));
    h += `<rect class="ar-grp-caja" x="${r(gx)}" y="${r(gy)}" width="${r(gw)}" height="${r(gh)}" vector-effect="non-scaling-stroke"/>`;
  } else if (editGrp) {
    const [gx, gy, gw, gh] = grupoCaja(grupoItems(editGrp));
    h += `<rect class="ar-grp-caja edit" x="${r(gx)}" y="${r(gy)}" width="${r(gw)}" height="${r(gh)}" vector-effect="non-scaling-stroke"/>`;
  }
  if (!estado.items.length) h += `<text x="${AW / 2}" y="${AH / 2}" text-anchor="middle" font-size="${AH / 22}" fill="#8089C4">Elige una ilustración a la izquierda y agrega piezas</text>`;
  L.innerHTML = h;
  if (conHerr) pintarHerr();
}
const r = n => Math.round(n * 10) / 10, r4 = n => Math.round(n * 10000) / 10000;
function pintarHerr() {
  const herr = panel.querySelector('.ar-herr'), etiq = herr.querySelector('.ar-herr-etiq'), btnSep = herr.querySelector('[data-h=separar]'), btnJuntar = herr.querySelector('[data-h=juntar]');
  const controles = herr.querySelectorAll('button:not([data-h=juntar]), input');
  if (selGrp) {
    const lista = grupoItems(selGrp);
    if (!lista.length) { selGrp = null; herr.hidden = true; return; }
    herr.hidden = false;
    etiq.hidden = false;
    btnJuntar.hidden = true;
    controles.forEach(c => { c.disabled = false; });
    etiq.textContent = `Ilustración completa (${lista.length} partes · doble clic en una parte para ajustarla)`;
    herr.querySelector('input').value = Math.min(400, Math.max(10, Math.round(lista[0].s / lista[0].s0 * 100)));
    btnSep.textContent = 'Editar partes';
    btnSep.disabled = false;
    return;
  }
  const it = estado.items[sel];
  if (!it && !editGrp) { herr.hidden = true; return; }
  herr.hidden = false;
  btnJuntar.hidden = !editGrp;
  if (!it && editGrp) {
    etiq.hidden = false;
    etiq.textContent = 'Editando partes · toca otra parte o clic afuera para mover junta';
    controles.forEach(c => { c.disabled = true; });
    return;
  }
  controles.forEach(c => { c.disabled = false; });
  etiq.hidden = !editGrp;
  if (editGrp) etiq.textContent = 'Editando parte · clic afuera para volver a mover junta';
  herr.querySelector('input').value = Math.min(400, Math.max(10, Math.round(it.s / it.s0 * 100)));
  const f = fuentes[it.src];
  btnSep.textContent = editGrp ? 'Separar más' : 'Separar';
  btnSep.disabled = !f || hijosVisibles(nodoDe(it.src, it.ruta)).length < 2;
}
async function clic(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.fmt) { estado.fmt = d.fmt; guardar(); pintarLienzo(); return; }
  if (d.cat) {
    catActiva = d.cat;
    const caja = panel.querySelector('.ar-lista');
    caja.querySelectorAll('.ar-cat').forEach(x => x.setAttribute('aria-selected', String(x.dataset.cat === catActiva)));
    actualizarResultados(caja);
    return;
  }
  if (d.fuente) { fuenteAbierta = d.fuente; pintarLista(); return; }
  if (d.ar === 'volver') { fuenteAbierta = null; pintarLista(); return; }
  if (d.ar === 'cerrar') return cerrar();
  if (d.ar === 'deshacer') { if (hist.length) { estado = JSON.parse(hist.pop()); sel = -1; selGrp = null; editGrp = null; guardar(); pintarLienzo(); } return; }
  if (d.ar === 'vaciar') { if (!estado.items.length) return; historia(); estado.items = []; sel = -1; selGrp = null; editGrp = null; guardar(); pintarLienzo(); return; }
  if (d.ar === 'exportar') return exportar();
  const [AW, AH] = FMT[estado.fmt];
  if (d.rapido || d.todo) {
    const idSel = d.rapido || d.todo;
    const meta = indice.find(x => x.id === idSel); if (!meta) return;
    if (d.rapido) b.disabled = true;
    const f = await cargarFuente(meta.srcId || meta.id);
    if (d.rapido) b.disabled = false;
    const piezas = meta.rutas ? piezasDeFondo(meta) : f.piezas;
    if (!piezas.length) return;
    const s = meta.rutas ? Math.max(AW / f.vb[2], AH / f.vb[3]) : escalaBase(f);
    const vcx = f.vb[0] + f.vb[2] / 2, vcy = f.vb[1] + f.vb[3] / 2;
    const grp = piezas.length > 1 ? 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : null;
    historia();
    const nuevos = piezas.map(p => { const cx = p.bb[0] + p.bb[2] / 2, cy = p.bb[1] + p.bb[3] / 2; return nuevoItem(f, p, AW / 2 + (cx - vcx) * s, AH / 2 + (cy - vcy) * s, s, grp); });
    if (meta.rutas) estado.items.unshift(...nuevos);
    else estado.items.push(...nuevos);
    editGrp = null; selGrp = grp; sel = grp ? -1 : (meta.rutas ? 0 : estado.items.length - 1); guardar(); pintarLienzo(); return;
  }
  if (d.pieza !== undefined) {
    const meta = indice.find(x => x.id === fuenteAbierta); if (!meta) return;
    const f = fuentes[meta.srcId || meta.id];
    const piezas = meta.rutas ? piezasDeFondo(meta) : f.piezas;
    const p = piezas[+d.pieza]; if (!p) return;
    historia();
    estado.items.push(nuevoItem(f, p, AW / 2, AH / 2, escalaBase(f)));
    editGrp = null; selGrp = null; sel = estado.items.length - 1; guardar(); pintarLienzo(); return;
  }
  if (d.h) herramienta(d.h);
}
function herramienta(h) {
  if (h === 'juntar') {
    if (editGrp && grupoItems(editGrp).length) { selGrp = editGrp; editGrp = null; sel = -1; pintarLienzo(); }
    return;
  }
  if (selGrp) {
    const lista = grupoItems(selGrp); if (!lista.length) { selGrp = null; pintarLienzo(); return; }
    if (h === 'separar') {
      editGrp = selGrp; selGrp = null;
      const idxs = grupoIndices(editGrp);
      sel = idxs.length ? idxs[0] : -1;
      pintarLienzo();
      return;
    }
    historia();
    if (h === 'mas') escalarGrupo(selGrp, 1.1);
    if (h === 'menos') escalarGrupo(selGrp, 1 / 1.1);
    if (h === 'voltear') {
      const [, , , , cx] = grupoCaja(lista);
      lista.forEach(it => { it.x = cx - (it.x - cx); it.fx *= -1; });
    }
    if (h === 'adelante') {
      const idxs = grupoIndices(selGrp), ult = idxs[idxs.length - 1];
      if (ult < estado.items.length - 1) {
        const sig = estado.items.splice(ult + 1, 1)[0];
        estado.items.splice(idxs[0], 0, sig);
      }
    }
    if (h === 'atras') {
      const idxs = grupoIndices(selGrp), pri = idxs[0];
      if (pri > 0) {
        const ant = estado.items.splice(pri - 1, 1)[0];
        estado.items.splice(idxs[idxs.length - 1], 0, ant);
      }
    }
    if (h === 'duplicar') {
      const nuevoGrp = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const idxs = grupoIndices(selGrp), ult = idxs[idxs.length - 1];
      const copias = lista.map(it => ({...JSON.parse(JSON.stringify(it)), grp: nuevoGrp, x: it.x + 30, y: it.y + 30}));
      estado.items.splice(ult + 1, 0, ...copias);
      selGrp = nuevoGrp;
    }
    if (h === 'quitar') {
      estado.items = estado.items.filter(it => it.grp !== selGrp);
      selGrp = null;
    }
    guardar(); pintarLienzo();
    return;
  }
  const it = estado.items[sel]; if (!it) return;
  historia();
  if (h === 'mas') it.s *= 1.1;
  if (h === 'menos') it.s /= 1.1;
  if (h === 'voltear') it.fx *= -1;
  if (h === 'adelante' && sel < estado.items.length - 1) { estado.items.splice(sel, 1); estado.items.splice(sel + 1, 0, it); sel++; }
  if (h === 'atras' && sel > 0) { estado.items.splice(sel, 1); estado.items.splice(sel - 1, 0, it); sel--; }
  if (h === 'duplicar') { const c = JSON.parse(JSON.stringify(it)); c.x += 30; c.y += 30; estado.items.splice(sel + 1, 0, c); sel++; }
  if (h === 'quitar') {
    const grpAntes = it.grp;
    estado.items.splice(sel, 1); sel = -1;
    if (grpAntes) {
      const resto = grupoItems(grpAntes);
      if (resto.length <= 1) { if (resto[0]) delete resto[0].grp; if (editGrp === grpAntes) editGrp = null; }
    }
  }
  if (h === 'separar') {
    const nodo = nodoDe(it.src, it.ruta), hijos = hijosVisibles(nodo);
    if (hijos.length >= 2) {
      const g = it.grp || ('g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5));
      const [bx, by, bw, bh] = it.bb, cx = bx + bw / 2, cy = by + bh / 2;
      const nuevos = hijos.map((n, j) => { const bb = medir(n); return {...it, grp: g, ruta: [...it.ruta, j], bb, x: it.x + ((bb[0] + bb[2] / 2) - cx) * it.s * it.fx, y: it.y + ((bb[1] + bb[3] / 2) - cy) * it.s}; })
        .filter(n => n.bb[2] * n.bb[3] > 0);
      estado.items.splice(sel, 1, ...nuevos);
      editGrp = g; selGrp = null; sel = nuevos.length ? sel : -1;
    }
  }
  guardar(); pintarLienzo();
}
function tecla(e) {
  if (e.key === 'Escape') {
    if (editGrp) { selGrp = editGrp; editGrp = null; sel = -1; pintarLienzo(); }
    else if (sel >= 0 || selGrp) { sel = -1; selGrp = null; pintarLienzo(); }
    else cerrar();
    return;
  }
  if ((sel < 0 && !selGrp) || e.target.closest('input')) return;
  const paso = e.shiftKey ? 40 : 8;
  const mov = {ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso]}[e.key];
  if (mov) {
    e.preventDefault();
    if (selGrp) grupoItems(selGrp).forEach(it => { it.x += mov[0]; it.y += mov[1]; });
    else { const it = estado.items[sel]; if (it) { it.x += mov[0]; it.y += mov[1]; } }
    guardar(); pintarLienzo();
  }
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); herramienta('quitar'); }
  if (e.key === '+' || e.key === '=') herramienta('mas');
  if (e.key === '-') herramienta('menos');
}
/* ---------- arrastrar y doble clic para editar partes dentro del grupo ---------- */
let ultTap = null;
function separarUno(i) {
  const it = estado.items[i]; if (!it) return;
  if (it.grp && editGrp !== it.grp) {
    editGrp = it.grp; selGrp = null; sel = i;
    pintarLienzo();
    return;
  }
  selGrp = null; sel = i;
  const f = fuentes[it.src];
  if (f && hijosVisibles(nodoDe(it.src, it.ruta)).length >= 2) herramienta('separar');
}
function agarrar(e) {
  const L = e.currentTarget, g = e.target.closest('.ar-pz');
  if (!g) {
    ultTap = null;
    if (sel >= 0 || selGrp || editGrp) { sel = -1; selGrp = null; editGrp = null; pintarLienzo(); }
    return;
  }
  const i = +g.dataset.i, it = estado.items[i]; if (!it) return;
  const ahora = Date.now();
  if (ultTap && ultTap.i === i && (ahora - ultTap.t) < 420 && Math.hypot(e.clientX - ultTap.cx, e.clientY - ultTap.cy) < 16) {
    ultTap = null;
    e.preventDefault();
    separarUno(i);
    return;
  }
  ultTap = {i, t: ahora, cx: e.clientX, cy: e.clientY};
  const enEdicion = !!(editGrp && it.grp === editGrp);
  const esGrupo = !!it.grp && !enEdicion;
  if (esGrupo) {
    if (selGrp !== it.grp || sel !== -1 || editGrp) { editGrp = null; selGrp = it.grp; sel = -1; pintarLienzo(); }
  } else {
    if (!enEdicion && editGrp) editGrp = null;
    if (sel !== i || selGrp) { sel = i; selGrp = null; pintarLienzo(); }
  }
  const pt = ev => { const m = L.getScreenCTM().inverse(); const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [p.x, p.y]; };
  const [x0, y0] = pt(e);
  const idxs = esGrupo ? grupoIndices(it.grp) : [i];
  const orig = idxs.map(idx => [idx, estado.items[idx].x, estado.items[idx].y]);
  const cajaEl = (esGrupo || enEdicion) ? L.querySelector('.ar-grp-caja') : null;
  const caja0 = cajaEl ? [+cajaEl.getAttribute('x'), +cajaEl.getAttribute('y')] : null;
  let movido = false;
  const mover = ev => {
    const [x, y] = pt(ev);
    const dx = x - x0, dy = y - y0;
    if (!movido && Math.hypot(dx, dy) < 3) return;
    if (!movido) {
      ultTap = null;
      try { L.setPointerCapture(e.pointerId); } catch (_) {}
      historia(); movido = true;
    }
    orig.forEach(([idx, ox, oy]) => {
      const item = estado.items[idx];
      item.x = ox + dx; item.y = oy + dy;
      const nodo = L.querySelector(`.ar-pz[data-i="${idx}"]`);
      if (nodo) {
        const [bx, by, bw, bh] = item.bb;
        nodo.setAttribute('transform', `translate(${r(item.x)} ${r(item.y)}) scale(${r4(item.s * item.fx)} ${r4(item.s)}) translate(${r(-(bx + bw / 2))} ${r(-(by + bh / 2))})`);
      }
    });
    if (cajaEl) {
      if (esGrupo && caja0) {
        cajaEl.setAttribute('x', r(caja0[0] + dx));
        cajaEl.setAttribute('y', r(caja0[1] + dy));
      } else if (enEdicion) {
        const [gx, gy, gw, gh] = grupoCaja(grupoItems(editGrp));
        cajaEl.setAttribute('x', r(gx)); cajaEl.setAttribute('y', r(gy));
        cajaEl.setAttribute('width', r(gw)); cajaEl.setAttribute('height', r(gh));
      }
    }
  };
  const soltar = () => { window.removeEventListener('pointermove', mover); window.removeEventListener('pointerup', soltar); window.removeEventListener('pointercancel', soltar); if (movido) guardar(); };
  window.addEventListener('pointermove', mover); window.addEventListener('pointerup', soltar); window.addEventListener('pointercancel', soltar);
}
/* ---------- exportar ---------- */
function exportar() {
  if (!estado.items.length) return;
  const [AW, AH] = FMT[estado.fmt];
  const usadas = [...new Set(estado.items.map(i => i.src))];
  let s = `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="${NS}" xmlns:xlink="http://www.w3.org/1999/xlink" width="${AW}" height="${AH}" viewBox="0 0 ${AW} ${AH}">\n`;
  let cuerpo = '';
  estado.items.forEach((it, i) => {
    const [bx, by, bw, bh] = it.bb;
    cuerpo += `<g id="pieza-${i + 1}" transform="translate(${r(it.x)} ${r(it.y)}) scale(${r4(it.s * it.fx)} ${r4(it.s)}) translate(${r(-(bx + bw / 2))} ${r(-(by + bh / 2))})">${marcado(it.src, it.ruta)}</g>\n`;
  });
  // solo las definiciones (máscaras, recortes, degradados) que las piezas usan de verdad
  const refs = t => [...t.matchAll(/url\(#([^)]+)\)|href="#([^"]+)"/g)].map(m => m[1] || m[2]);
  const listaDefs = usadas.flatMap(id => fuentes[id].defs);
  // cada id apunta al elemento de primer nivel dentro de <defs> que lo contiene
  const porId = {}; listaDefs.forEach(d => { if (!/^defs$/i.test(d.tagName)) return; [...d.children].forEach(t => { if (t.id) porId[t.id] = t; t.querySelectorAll('[id]').forEach(n => porId[n.id] = t); }); });
  // las máscaras de grano se aplican desde las clases CSS (.kNN-cls-N { mask: url(#…) })
  const cssTxt = listaDefs.flatMap(d => /^style$/i.test(d.tagName) ? [d] : [...d.querySelectorAll('style')]).map(n => n.textContent).join('\n');
  const porClase = {};
  for (const m of cssTxt.matchAll(/([^{}]+)\{([^}]*)\}/g)) { const u = refs(m[2]); if (u.length) (m[1].match(/\.[\w-]+/g) || []).forEach(c => (porClase[c.slice(1)] = porClase[c.slice(1)] || []).push(...u)); }
  const clasesDe = t => [...t.matchAll(/class="([^"]+)"/g)].flatMap(m => m[1].split(/\s+/));
  const necesarias = new Set(), cola = [...refs(cuerpo), ...clasesDe(cuerpo).flatMap(c => porClase[c] || [])];
  while (cola.length) { const id = cola.pop(); if (necesarias.has(id) || !porId[id]) continue; necesarias.add(id); const h = porId[id].outerHTML; cola.push(...refs(h), ...clasesDe(h).flatMap(c => porClase[c] || [])); }
  const estilos = listaDefs.flatMap(d => /^style$/i.test(d.tagName) ? [d] : [...d.querySelectorAll('style')]).map(n => n.outerHTML).join('\n');
  s += `<defs>\n${estilos}\n${[...new Set([...necesarias].map(id => porId[id]))].map(n => n.outerHTML).join('\n')}\n</defs>\n`;
  s += `<rect id="fondo" width="${AW}" height="${AH}" fill="#fff"/>\n` + cuerpo;
  s += '</svg>';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([s], {type: 'image/svg+xml'}));
  a.download = `sura-armado-${estado.fmt.replace(':', 'x')}.svg`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* ---------- arranque: solo si hay kit ---------- */
Promise.all([
  fetch('kit/indice.json').then(r => r.ok ? r.json() : null),
  fetch('kit/refs/indice.json').then(r => r.ok ? r.json() : []).catch(() => []),
  fetch('kit/refs/etiquetas.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))
]).then(([lista, refs, etq]) => {
  if (!Array.isArray(lista) || !lista.length) return;
  const refsV2 = Array.isArray(refs) ? refs.filter(x => x.version === 'V2') : [];
  const usadas = new Set();
  indice = lista.map(it => {
    const m = refsV2.find(x => !usadas.has(x.id) && x.cat === it.carpeta && x.nombre.toLowerCase() === it.nombre.toLowerCase());
    if (m) usadas.add(m.id);
    const tag = (m && etq && etq[m.id]) || '';
    const [tipo = '', , lugar = '', cielo = '', palabras = ''] = tag.split('|');
    const [, , vw = 0] = String(it.vb || '').split(/\s+/).map(Number);
    const raw = normTxt(`${it.nombre} ${it.carpeta} ${m ? m.tema : ''} ${lugar} ${cielo} ${palabras}`);
    let cat;
    if (/mascota|salud animal|perro|gato/.test(raw)) cat = 'mascotas';
    else if (tipo === 'b' || vw >= 1200) cat = 'escenarios';
    else if (/carro|moto|bici|taller|vehic/.test(raw)) cat = 'vehiculos';
    else if (tipo === 'o' || it.carpeta === 'Elementos') cat = 'objetos';
    else cat = 'personas';
    const titulo = limpiarNombre(it.nombre);
    return {
      ...it,
      titulo,
      cat,
      thumb: m ? `kit/refs/${m.id}.png` : '',
      busca: normTxt(`${titulo} ${it.nombre} ${it.carpeta} ${CAT_NOM[cat] || ''} ${cat === 'escenarios' ? 'banner banners completa completo ilustracion fondo' : cat} ${m ? m.tema : ''} ${lugar} ${cielo} ${palabras}`)
    };
  });
  const fondosExtra = FONDOS_DEF.filter(d => lista.some(x => x.id === d.srcId)).map(d => ({
    id: 'bg-' + d.srcId,
    srcId: d.srcId,
    rutas: d.rutas,
    nombre: d.titulo,
    titulo: d.titulo,
    carpeta: d.carpeta,
    cat: 'fondos',
    thumb: '',
    busca: normTxt(`${d.titulo} fondo fondos escenario limpio sin personas ${d.carpeta} ${d.kw}`)
  }));
  indice = [...fondosExtra, ...indice];
  const nav = document.querySelector('.acciones');
  const b = document.createElement('button');
  b.className = 'btn suave'; b.id = 'bArmador';
  b.setAttribute('aria-label', 'Armar con piezas del banco');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/></svg><span>Piezas del banco</span>';
  b.addEventListener('click', abrir);
  nav.insertBefore(b, nav.querySelector('#bGpt'));
}).catch(() => {});
})();
