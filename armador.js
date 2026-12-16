/* Armador con piezas del banco SURA.
   Solo aparece si existe kit/indice.json (el kit vive en el computador y no se sube a GitHub).
   Toma las piezas de los SVG reales del banco, permite colocarlas en un lienzo y exporta un SVG editable. */
(() => {
const FMT = {banner: [1440, 720, 'Banner'], '16:9': [1920, 1080, '16:9'], '1:1': [1080, 1080, '1:1'], '4:5': [1080, 1350, '4:5'], '9:16': [1080, 1920, '9:16']};
const GUARDADO = 'sura-armador';
const NS = 'http://www.w3.org/2000/svg';
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
let indice = [], fuentes = {}, estado = {fmt: 'banner', items: []}, sel = -1, selGrp = null, fuenteAbierta = null, hist = [];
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
        <button data-h="menos" aria-label="Más pequeña">−</button>
        <input type="range" min="10" max="400" step="1" aria-label="Tamaño">
        <button data-h="mas" aria-label="Más grande">+</button>
        <button data-h="voltear">Voltear</button>
        <button data-h="adelante">Adelante</button>
        <button data-h="atras">Atrás</button>
        <button data-h="separar">Separar</button>
        <button data-h="duplicar">Duplicar</button>
        <button data-h="quitar" class="peligro">Quitar</button>
      </div>
      <p class="ar-nota">Arrastra para mover. Al agregar una ilustración completa se mueve toda junta: haz doble clic sobre una parte para separarla, o usa «Separar todo». El SVG se abre en Illustrator con los trazos originales.</p>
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
let buscado = '';
const abiertas = new Set();
function filtrar(caja) {
  const q = buscado.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let total = 0;
  caja.querySelectorAll('details').forEach(d => {
    let n = 0;
    d.querySelectorAll('.ar-fuente').forEach(b => { const ok = !q || b.dataset.txt.normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q); b.hidden = !ok; n += ok; });
    d.hidden = !n; total += n;
    if (q) d.open = true; else d.open = abiertas.has(d.dataset.carpeta);
  });
  caja.querySelector('.ar-nada').hidden = !!total;
}
async function pintarLista() {
  const caja = panel.querySelector('.ar-lista');
  if (!fuenteAbierta) {
    const grupos = {};
    indice.forEach(f => (grupos[f.carpeta] = grupos[f.carpeta] || []).push(f));
    caja.innerHTML = `<h3>Banco V2 · ${indice.length} ilustraciones</h3>
      <input class="ar-buscar" type="search" placeholder="Buscar: carro, perro, médico…" aria-label="Buscar ilustración" value="${esc(buscado)}">`
      + Object.entries(grupos).map(([c, l]) => `<details class="ar-grupo" data-carpeta="${esc(c)}"${abiertas.has(c) ? ' open' : ''}><summary>${esc(c)} <span>${l.length}</span></summary>${l.map(f => `<button class="ar-fuente" data-fuente="${f.id}" data-txt="${esc((c + ' ' + f.nombre).toLowerCase())}">${esc(f.nombre)}</button>`).join('')}</details>`).join('')
      + `<p class="ar-ayuda ar-nada" hidden>No hay ilustraciones con ese nombre.</p>`;
    const inp = caja.querySelector('.ar-buscar');
    inp.addEventListener('input', () => { buscado = inp.value; filtrar(caja); });
    caja.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if (!buscado) d.open ? abiertas.add(d.dataset.carpeta) : abiertas.delete(d.dataset.carpeta); }));
    filtrar(caja);
    return;
  }
  const meta = indice.find(f => f.id === fuenteAbierta);
  caja.innerHTML = `<button class="enlace" data-ar="volver">← Todas las ilustraciones</button><h3>${esc(meta.nombre)}</h3><p class="ar-cargando">Cargando piezas…</p>`;
  const f = await cargarFuente(fuenteAbierta);
  if (fuenteAbierta !== f.id) return;
  caja.innerHTML = `<button class="enlace" data-ar="volver">← Todas las ilustraciones</button><h3>${esc(meta.nombre)}</h3>
    <button class="btn linea ar-todo" data-todo="${f.id}">Agregar la ilustración completa</button>
    <p class="ar-ayuda">O toca una pieza para agregarla sola:</p>
    <div class="ar-piezas">${f.piezas.map((p, k) => `<button data-pieza="${k}" title="Agregar esta pieza"><svg viewBox="${p.bb.join(' ')}" aria-hidden="true">${marcado(f.id, p.ruta)}</svg></button>`).join('')}</div>`;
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
  let h = `<rect width="${AW}" height="${AH}" fill="#fff"/>`;
  estado.items.forEach((it, i) => {
    const [bx, by, bw, bh] = it.bb, cx = bx + bw / 2, cy = by + bh / 2;
    h += `<g class="ar-pz${!selGrp && i === sel ? ' sel' : ''}" data-i="${i}" transform="translate(${r(it.x)} ${r(it.y)}) scale(${r4(it.s * it.fx)} ${r4(it.s)}) translate(${r(-cx)} ${r(-cy)})">${marcado(it.src, it.ruta)}<rect class="ar-caja" x="${bx}" y="${by}" width="${bw}" height="${bh}" vector-effect="non-scaling-stroke"/></g>`;
  });
  if (selGrp) {
    const [gx, gy, gw, gh] = grupoCaja(grupoItems(selGrp));
    h += `<rect class="ar-grp-caja" x="${r(gx)}" y="${r(gy)}" width="${r(gw)}" height="${r(gh)}" vector-effect="non-scaling-stroke"/>`;
  }
  if (!estado.items.length) h += `<text x="${AW / 2}" y="${AH / 2}" text-anchor="middle" font-size="${AH / 22}" fill="#8089C4">Elige una ilustración a la izquierda y agrega piezas</text>`;
  L.innerHTML = h;
  if (conHerr) pintarHerr();
}
const r = n => Math.round(n * 10) / 10, r4 = n => Math.round(n * 10000) / 10000;
function pintarHerr() {
  const herr = panel.querySelector('.ar-herr'), etiq = herr.querySelector('.ar-herr-etiq'), btnSep = herr.querySelector('[data-h=separar]');
  if (selGrp) {
    const lista = grupoItems(selGrp);
    if (!lista.length) { selGrp = null; herr.hidden = true; return; }
    herr.hidden = false;
    etiq.hidden = false;
    etiq.textContent = `Ilustración completa (${lista.length} partes · doble clic en una parte para separarla)`;
    herr.querySelector('input').value = Math.min(400, Math.max(10, Math.round(lista[0].s / lista[0].s0 * 100)));
    btnSep.textContent = 'Separar todo';
    btnSep.disabled = false;
    return;
  }
  const it = estado.items[sel];
  herr.hidden = !it;
  if (!it) return;
  etiq.hidden = true;
  herr.querySelector('input').value = Math.min(400, Math.max(10, Math.round(it.s / it.s0 * 100)));
  const f = fuentes[it.src];
  btnSep.textContent = 'Separar';
  btnSep.disabled = !f || hijosVisibles(nodoDe(it.src, it.ruta)).length < 2;
}
async function clic(e) {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.fmt) { estado.fmt = d.fmt; guardar(); pintarLienzo(); return; }
  if (d.fuente) { fuenteAbierta = d.fuente; pintarLista(); return; }
  if (d.ar === 'volver') { fuenteAbierta = null; pintarLista(); return; }
  if (d.ar === 'cerrar') return cerrar();
  if (d.ar === 'deshacer') { if (hist.length) { estado = JSON.parse(hist.pop()); sel = -1; selGrp = null; guardar(); pintarLienzo(); } return; }
  if (d.ar === 'vaciar') { if (!estado.items.length) return; historia(); estado.items = []; sel = -1; selGrp = null; guardar(); pintarLienzo(); return; }
  if (d.ar === 'exportar') return exportar();
  const [AW, AH] = FMT[estado.fmt];
  if (d.todo) {
    const f = fuentes[d.todo], s = escalaBase(f), vcx = f.vb[0] + f.vb[2] / 2, vcy = f.vb[1] + f.vb[3] / 2;
    const grp = f.piezas.length > 1 ? 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) : null;
    historia();
    f.piezas.forEach(p => { const cx = p.bb[0] + p.bb[2] / 2, cy = p.bb[1] + p.bb[3] / 2; estado.items.push(nuevoItem(f, p, AW / 2 + (cx - vcx) * s, AH / 2 + (cy - vcy) * s, s, grp)); });
    selGrp = grp; sel = grp ? -1 : estado.items.length - 1; guardar(); pintarLienzo(); return;
  }
  if (d.pieza !== undefined) {
    const f = fuentes[fuenteAbierta], p = f.piezas[+d.pieza];
    historia();
    estado.items.push(nuevoItem(f, p, AW / 2, AH / 2, escalaBase(f)));
    selGrp = null; sel = estado.items.length - 1; guardar(); pintarLienzo(); return;
  }
  if (d.h) herramienta(d.h);
}
function herramienta(h) {
  if (selGrp) {
    const lista = grupoItems(selGrp); if (!lista.length) { selGrp = null; pintarLienzo(); return; }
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
    if (h === 'separar') {
      lista.forEach(it => { delete it.grp; });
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
  if (h === 'quitar') { estado.items.splice(sel, 1); sel = -1; }
  if (h === 'separar') {
    const nodo = nodoDe(it.src, it.ruta), hijos = hijosVisibles(nodo);
    if (hijos.length >= 2) {
      const [bx, by, bw, bh] = it.bb, cx = bx + bw / 2, cy = by + bh / 2;
      const nuevos = hijos.map((n, j) => { const bb = medir(n); return {...it, ruta: [...it.ruta, j], bb, x: it.x + ((bb[0] + bb[2] / 2) - cx) * it.s * it.fx, y: it.y + ((bb[1] + bb[3] / 2) - cy) * it.s}; })
        .filter(n => n.bb[2] * n.bb[3] > 0);
      estado.items.splice(sel, 1, ...nuevos); sel = -1;
    }
  }
  guardar(); pintarLienzo();
}
function tecla(e) {
  if (e.key === 'Escape') { if (sel >= 0 || selGrp) { sel = -1; selGrp = null; pintarLienzo(); } else cerrar(); return; }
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
/* ---------- arrastrar y doble clic para separar ---------- */
let ultTap = null;
function separarUno(i) {
  const it = estado.items[i]; if (!it) return;
  if (it.grp) {
    const oldGrp = it.grp;
    historia();
    delete it.grp;
    const resto = grupoItems(oldGrp);
    if (resto.length === 1) delete resto[0].grp;
    selGrp = null; sel = i;
    guardar(); pintarLienzo();
    return;
  }
  selGrp = null; sel = i;
  const f = fuentes[it.src];
  if (f && hijosVisibles(nodoDe(it.src, it.ruta)).length >= 2) herramienta('separar');
}
function agarrar(e) {
  const L = e.currentTarget, g = e.target.closest('.ar-pz');
  if (!g) { ultTap = null; if (sel >= 0 || selGrp) { sel = -1; selGrp = null; pintarLienzo(); } return; }
  const i = +g.dataset.i, it = estado.items[i]; if (!it) return;
  const ahora = Date.now();
  if (ultTap && ultTap.i === i && (ahora - ultTap.t) < 420 && Math.hypot(e.clientX - ultTap.cx, e.clientY - ultTap.cy) < 16) {
    ultTap = null;
    e.preventDefault();
    separarUno(i);
    return;
  }
  ultTap = {i, t: ahora, cx: e.clientX, cy: e.clientY};
  const esGrupo = !!it.grp;
  if (esGrupo) {
    if (selGrp !== it.grp || sel !== -1) { selGrp = it.grp; sel = -1; pintarLienzo(); }
  } else {
    if (sel !== i || selGrp) { sel = i; selGrp = null; pintarLienzo(); }
  }
  const pt = ev => { const m = L.getScreenCTM().inverse(); const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m); return [p.x, p.y]; };
  const [x0, y0] = pt(e);
  const idxs = esGrupo ? grupoIndices(it.grp) : [i];
  const orig = idxs.map(idx => [idx, estado.items[idx].x, estado.items[idx].y]);
  const cajaEl = esGrupo ? L.querySelector('.ar-grp-caja') : null;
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
    if (cajaEl && caja0) {
      cajaEl.setAttribute('x', r(caja0[0] + dx));
      cajaEl.setAttribute('y', r(caja0[1] + dy));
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
fetch('kit/indice.json').then(r => r.ok ? r.json() : null).then(lista => {
  if (!Array.isArray(lista) || !lista.length) return;
  indice = lista;
  const nav = document.querySelector('.acciones');
  const b = document.createElement('button');
  b.className = 'btn suave'; b.id = 'bArmador';
  b.setAttribute('aria-label', 'Armar con piezas del banco');
  b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><path d="M17 13v8M13 17h8"/></svg><span>Piezas del banco</span>';
  b.addEventListener('click', abrir);
  nav.insertBefore(b, nav.querySelector('#bGpt'));
}).catch(() => {});
})();
