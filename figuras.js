/* Figuras de la vista previa: pictogramas planos y geométricos,
   sin rostro, en la paleta SURA. Todas se dibujan a escala real:
   cada función devuelve `m`, la altura en metros de su caja, para
   que personas, mascotas y vehículos se vean proporcionados. */
(() => {
const NAVY = '#031163';
const PELO = '#1E2456';
const CANA = '#D3D7E3';
const PANT = '#28318C';
const ZAP = '#031163';
const VIDRIO = '#E6EEFF';

/* utilidades de color */
const rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mezcla = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
const sombra = (c, t = .22) => mezcla(c, NAVY, t);
const claro = c => { const [r, g, b] = rgb(c); return (.2126 * r + .7152 * g + .0722 * b) / 255 > .78; };
const borde = c => claro(c) ? ` stroke="${NAVY}" stroke-opacity=".35" stroke-width=".9"` : '';
const piso = (cx, y, rx) => `<ellipse cx="${cx}" cy="${y}" rx="${rx}" ry="${Math.max(1.6, rx * .12)}" fill="${NAVY}" opacity=".1"/>`;
let uid = 0;

/* Ropa: color de la prenda según lo que escribió el usuario o, si no, uno estable por persona */
const ROPA = [['coral', '#FF7768'], ['rojo', '#E5533F'], ['naranja', '#FFA65D'], ['amarill', '#E2E92D'], ['lima', '#E2E92D'], ['verde', '#60D991'], ['aqua', '#00AEC7'], ['turquesa', '#00AEC7'], ['celeste', '#80ACFF'], ['azul', '#0332C6'], ['morad', '#7B5CC9'], ['blanc', '#F4F5FA'], ['negr', '#2E2A44'], ['gris', '#9AA0B5'], ['crema', '#F5F6DD']];
const CAMISAS = ['#80ACFF', '#0332C6', '#60D991', '#FF7768', '#00AEC7', '#FFA65D'];
function camisa(p) {
  const r = (p.ropa || '').toLowerCase();
  const hit = ROPA.find(([k]) => r.includes(k));
  if (hit) return hit[1];
  const s = [p.gen, p.edad, p.cab, p.cuerpo, p.piel].join('|');
  let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return CAMISAS[h % CAMISAS.length];
}

/* Proporciones por edad (en unidades de la caja 60×150; el piso está en y=146) */
const EDADES = {
  'bebé':        {r: 13,  cy: 70,  hombro: 84,  cadera: 116, pie: 143, m: .92},
  'niño/a':      {r: 11,  cy: 35,  hombro: 50,  cadera: 92,  pie: 143, m: 1.38},
  'adolescente': {r: 9.4, cy: 19,  hombro: 32,  cadera: 82,  pie: 143, m: 1.74},
  'adulto joven':{r: 8.8, cy: 16,  hombro: 29,  cadera: 80,  pie: 143, m: 1.86},
  'adulto':      {r: 8.8, cy: 16,  hombro: 29,  cadera: 80,  pie: 143, m: 1.86},
  'adulto mayor':{r: 8.8, cy: 18,  hombro: 31,  cadera: 81,  pie: 143, m: 1.8},
};
const CUERPO = {delgada: [10.5, 5], promedio: [12, 5.8], robusta: [15, 7], alta: [11.5, 5.6], baja: [12.5, 6]};
const ALTURA = {alta: 1.08, baja: .9};

function pelo(tipo, cx, cy, r, color, atras) {
  const t = tipo || 'corto liso';
  const R = r + .5;
  const gorro = `M${cx - R} ${cy + r * .25} V${cy} A${R} ${R} 0 0 1 ${cx + R} ${cy} V${cy + r * .1} Q${cx + r * .7} ${cy - r * .45} ${cx - r * .05} ${cy - r * .38} Q${cx - r * .7} ${cy - r * .3} ${cx - R} ${cy + r * .25} Z`;
  if (atras) {
    if (t === 'afro') return `<circle cx="${cx}" cy="${cy - r * .25}" r="${r * 1.45}" fill="${color}"/>`;
    if (t === 'largo liso') return `<path d="M${cx - r - 1} ${cy} Q${cx - r - 1.5} ${cy + r * 2.4} ${cx - r * .6} ${cy + r * 2.5} H${cx + r * .6} Q${cx + r + 1.5} ${cy + r * 2.4} ${cx + r + 1} ${cy} Z" fill="${color}"/>`;
    if (t === 'largo ondulado') return `<path d="M${cx - r - 1} ${cy} q-3 ${r * .8} 0 ${r * 1.4} q-3 ${r * .5} 1 ${r * 1.05} H${cx + r} q4 ${-r * .55} 1 ${-r * 1.05} q3 ${-r * .6} 0 ${-r * 1.4} Z" fill="${color}"/>`;
    if (t === 'recogido en cola') return `<circle cx="${cx + r * .35}" cy="${cy - r * 1.05}" r="${r * .48}" fill="${color}"/>`;
    if (t === 'trenza') return [0, 1, 2, 3].map(i => `<ellipse cx="${cx + r * .95}" cy="${cy + r * .9 + i * r * .55}" rx="${r * .26}" ry="${r * .32}" fill="${color}"/>`).join('');
    if (t === 'trenzas finas') return `<path d="M${cx - r} ${cy} V${cy + r * 2.3} M${cx - r * .55} ${cy + r * .4} V${cy + r * 2.5} M${cx + r * .55} ${cy + r * .4} V${cy + r * 2.5} M${cx + r} ${cy} V${cy + r * 2.3}" stroke="${color}" stroke-width="${r * .3}" stroke-linecap="round"/>`;
    return '';
  }
  if (t === 'calvo') return `<path d="M${cx - r + .3} ${cy + 2} q-.6 -3 .8 -4.6 M${cx + r - .3} ${cy + 2} q.6 -3 -.8 -4.6" stroke="${color}" stroke-width="1.6" stroke-linecap="round" fill="none"/>`;
  if (t === 'corto rizado') return `<path d="${gorro}" fill="${color}"/>` + [-.75, -.38, 0, .38, .75].map(a => `<circle cx="${cx + Math.sin(a) * r}" cy="${cy - Math.cos(a) * r + 1}" r="${r * .32}" fill="${color}"/>`).join('');
  if (t === 'afro') return `<path d="${gorro}" fill="${color}"/>`;
  return `<path d="${gorro}" fill="${color}"/>`;
}

/* Persona: caja 60×150, de pie o en silla de ruedas */
function persona(p, ropa, piel) {
  const e = EDADES[p.edad] || EDADES.adulto;
  const silla = p.incl === 'silla de ruedas';
  let [sw, aw] = CUERPO[p.cuerpo] || CUERPO.promedio;
  if (p.gen === 'mujer') sw -= 1.2;
  if (p.edad === 'bebé') { sw = sw * .95; aw *= 1.1; }
  const cx = 30, d = silla ? 24 : 0;
  const r = e.r, cy = e.cy + d, hom = e.hombro + d, cad = e.cadera + d;
  const hw = p.gen === 'mujer' ? sw - .6 : sw - 2.2;
  const lw = hw * .92, pie = e.pie;
  const top = camisa({...p, ropa: ropa || p.ropa});
  const manga = sombra(top, .2);
  const pelC = PELO_COL[p.pelo] || (p.cab === 'canoso' ? CANA : PELO);
  let s = piso(silla ? 30 : cx, 146, silla ? 22 : hw + 6);
  // silla de ruedas detrás del cuerpo
  if (silla) s += `<path d="M14 ${hom + 6} L17 ${cad + 2} H45" fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += pelo(p.cab, cx, cy, r, pelC, true);
  // piernas
  if (silla) {
    s += `<path d="M${cx - 4} ${cad - lw * .5} H${cx + 15} V${pie - 3}" fill="none" stroke="${PANT}" stroke-width="${lw * 1.15}" stroke-linejoin="round"/>`;
    s += `<rect x="${cx + 11}" y="${pie - 4}" width="11" height="5" rx="2.5" fill="${ZAP}"/>`;
  } else {
    const prot = p.incl === 'prótesis de pierna';
    // piernas afinadas hacia el tobillo, con rodilla suave y un poco abiertas
    const rod = (cad + pie) / 2, tob = pie - 3.5;
    const pierna = (l, hasta = tob) => {
      const xi = cx + l * .7, xo = cx + l * hw, xa = cx + l * (lw * .62 + .4);
      const ai = lw * .3, ao = lw * .34;
      return `M${xi} ${cad - 3} L${xo} ${cad - 3} Q${xo + l * .4} ${rod - 6} ${cx + l * (lw * .62 + lw * .46)} ${rod} L${xa + l * ao} ${hasta} L${xa - l * ai} ${hasta} L${cx + l * (lw * .62 - lw * .42)} ${rod} Q${xi} ${rod - 10} ${xi} ${cad + 4} Z`;
    };
    s += `<path d="M${cx - hw} ${cad - 7} H${cx + hw} V${cad + 3} Q${cx} ${cad + 5} ${cx - hw} ${cad + 3} Z" fill="${PANT}"/>`;
    s += `<path d="${pierna(-1)}" fill="${PANT}"/>`;
    s += `<path d="${pierna(1, prot ? rod + 2 : tob)}" fill="${sombra(PANT, .12)}"/>`;
    if (prot) s += `<path d="M${cx + lw * .62} ${rod + 1} V${pie - 3}" stroke="#9AA0B5" stroke-width="2.2" stroke-linecap="round"/>`;
    // zapatos redondeados, la punta hacia afuera
    const zap = l => { const x = cx + l * (lw * .62 + .4), w = lw * .72 + 1.2; return `<path d="M${x - l * w * .55} ${pie + .8} Q${x - l * w * .6} ${pie - 4.6} ${x} ${pie - 4.4} Q${x + l * w * 1.05} ${pie - 4} ${x + l * w * 1.1} ${pie - .4} Q${x + l * w * 1.1} ${pie + .9} ${x + l * w * .8} ${pie + .9} Z" fill="${ZAP}"/>`; };
    s += zap(-1) + zap(1);
  }
  // brazos (detrás del torso): curva suave hombro → codo → mano
  const manoY = silla ? cad - 2 : cad - 1;
  const brazo = (lado, prot) => {
    const x0 = cx + lado * (sw - aw * .55), y0 = hom + aw * .55;
    const xc = cx + lado * (sw + aw * .5), yc = (hom + manoY) / 2;
    const x1 = cx + lado * (sw + aw * .1), y1 = manoY - aw * .7;
    let b = `<path d="M${x0} ${y0} Q${xc} ${yc - 4} ${xc - lado * .4} ${yc + 2} T${x1} ${y1}" fill="none" stroke="${manga}" stroke-width="${aw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += prot ? `<circle cx="${x1}" cy="${manoY}" r="${aw * .42}" fill="#9AA0B5"/>` : `<ellipse cx="${x1}" cy="${manoY}" rx="${aw * .44}" ry="${aw * .58}" fill="${piel}"/>`;
    return b;
  };
  s += brazo(-1, false) + brazo(1, p.incl === 'prótesis de brazo');
  if (p.incl === 'tatuajes') s += `<path d="M${cx + sw + .5} ${hom + 22} l2 3 l-2 3" stroke="${NAVY}" stroke-width=".9" fill="none" opacity=".7"/>`;
  // torso: hombros redondeados, cintura marcada y cadera
  const mujer = p.gen === 'mujer';
  const cin = Math.min(sw, hw) - (mujer ? 2 : .8), yCin = hom + (cad - hom) * .62;
  const cue = r * .5;
  const torso = `M${cx - cue} ${hom - 1.2} Q${cx - sw + 1} ${hom - 1.4} ${cx - sw} ${hom + 5} Q${cx - sw - .2} ${hom + 12} ${cx - cin} ${yCin} Q${cx - hw - .4} ${cad - 4} ${cx - hw} ${cad} H${cx + hw} Q${cx + hw + .4} ${cad - 4} ${cx + cin} ${yCin} Q${cx + sw + .2} ${hom + 12} ${cx + sw} ${hom + 5} Q${cx + sw - 1} ${hom - 1.4} ${cx + cue} ${hom - 1.2} Q${cx} ${hom + 2.4} ${cx - cue} ${hom - 1.2} Z`;
  const tid = 't' + (++uid);
  s += `<clipPath id="${tid}"><path d="${torso}"/></clipPath><path d="${torso}" fill="${top}"${borde(top)}/>`;
  // volumen: costado derecho en sombra y cuello de la prenda
  s += `<g clip-path="url(#${tid})"><path d="M${cx + sw * .35} ${hom - 3} Q${cx + sw * .55} ${(hom + cad) / 2} ${cx + hw * .4} ${cad + 2} H${cx + sw + 4} V${hom - 3} Z" fill="${sombra(top, .16)}"/></g>`;
  // cuello afinado y cabeza ovalada con rasgos suaves estilo SURA
  s += `<path d="M${cx - r * .34} ${cy + r * .6} L${cx - r * .4} ${hom} Q${cx} ${hom + 2} ${cx + r * .4} ${hom} L${cx + r * .34} ${cy + r * .6} Z" fill="${sombra(piel, .14)}"/>`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${r * .96}" ry="${r * 1.06}" fill="${piel}"/>`;
  // orejas suaves + ojos minimalistas y sonrisa sutil SURA
  s += `<circle cx="${cx - r * .92}" cy="${cy + .8}" r="${r * .2}" fill="${piel}"/><circle cx="${cx + r * .92}" cy="${cy + .8}" r="${r * .2}" fill="${piel}"/>`;
  const emoTriste = /preocup|estr|cans|trist/.test(p.emo || '');
  s += `<circle cx="${cx - r * .28}" cy="${cy + .2}" r="${Math.max(.85, r * .1)}" fill="${NAVY}"/><circle cx="${cx + r * .32}" cy="${cy + .2}" r="${Math.max(.85, r * .1)}" fill="${NAVY}"/>`;
  s += emoTriste
    ? `<path d="M${cx - r * .22} ${cy + r * .46} Q${cx + r * .02} ${cy + r * .36} ${cx + r * .26} ${cy + r * .46}" fill="none" stroke="${NAVY}" stroke-width=".9" stroke-linecap="round"/>`
    : `<path d="M${cx - r * .24} ${cy + r * .38} Q${cx + r * .03} ${cy + r * .62} ${cx + r * .28} ${cy + r * .38}" fill="none" stroke="${NAVY}" stroke-width=".95" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx - r * .46}" cy="${cy + r * .26}" rx="${r * .16}" ry="${r * .1}" fill="#FF7768" opacity=".28"/><ellipse cx="${cx + r * .5}" cy="${cy + r * .26}" rx="${r * .16}" ry="${r * .1}" fill="#FF7768" opacity=".28"/>`;
  s += pelo(p.cab, cx, cy, r, pelC, false);
  if (p.incl === 'gafas') s += `<rect x="${cx - r * .62}" y="${cy - 1.4}" width="${r * .56}" height="${r * .44}" rx="1.2" fill="#fff" fill-opacity=".35" stroke="${NAVY}" stroke-width="1"/><rect x="${cx + r * .08}" y="${cy - 1.4}" width="${r * .56}" height="${r * .44}" rx="1.2" fill="#fff" fill-opacity=".35" stroke="${NAVY}" stroke-width="1"/><path d="M${cx - r * .06} ${cy - .2} H${cx + r * .08}" stroke="${NAVY}" stroke-width="1"/>`;
  // cuello y detalle fino en la prenda (línea interior SURA)
  s += `<path d="M${cx - cue * .9} ${hom} Q${cx} ${hom + 4.2} ${cx + cue * .9} ${hom}" fill="none" stroke="${NAVY}" stroke-opacity=".28" stroke-width=".95" stroke-linecap="round"/>`;
  s += `<path d="M${cx - hw + .8} ${cad - 1.5} H${cx + hw - .8}" stroke="${NAVY}" stroke-opacity=".22" stroke-width=".85"/>`;
  s += barba(p, cx, cy, r, pelC) + acces(p, cx, cy, r, hom, sw, aw, manoY, pelC);
  if (p.incl === 'audífono') s += `<circle cx="${cx - r * .1}" cy="${cy + 1.5}" r="1.7" fill="#0332C6" stroke="#fff" stroke-width=".7"/>`;
  // apoyos
  if (p.incl === 'bastón guía') { const x = cx + sw + aw * .15; s += `<path d="M${x} ${manoY} L${x + 9} 145" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M${x} ${manoY} L${x + 9} 145" stroke="${NAVY}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="0 0 40 200" opacity=".25"/><path d="M${x + 7.3} 137 L${x + 9} 145" stroke="#E5533F" stroke-width="2.4" stroke-linecap="round"/>`; }
  if (p.incl === 'muletas') [-1, 1].forEach(l => { const x = cx + l * (sw + aw * .15); s += `<path d="M${x - l * 1} ${hom + 8} L${x + l * 5} 145 M${x - l * 3} ${hom + 8} h${l * 5}" stroke="#9AA0B5" stroke-width="2.2" stroke-linecap="round"/>`; });
  if (silla) {
    s += `<circle cx="27" cy="124" r="21" fill="none" stroke="${NAVY}" stroke-width="2.6"/><circle cx="27" cy="124" r="17" fill="none" stroke="${NAVY}" stroke-width=".8" opacity=".5"/><circle cx="27" cy="124" r="2.4" fill="${NAVY}"/>`;
    s += `<circle cx="47" cy="141" r="4" fill="none" stroke="${NAVY}" stroke-width="1.8"/>`;
  }
  const k = ALTURA[p.cuerpo] || 1;
  const m = (silla ? 1.86 : e.m * k) * (150 / 140) * (silla ? 1 : 1);
  return {svg: `<svg viewBox="0 0 60 150" aria-hidden="true">${s}</svg>`, ar: 60 / 150, m, k: m / 2, silla};
}

const PELO_COL = {negro: '#1F1A2E', 'castaño oscuro': '#4A2E22', 'castaño claro': '#8A5A3B', rubio: '#D9B45A', pelirrojo: '#C4562E', gris: '#B8BCC8', 'teñido de aqua': '#00AEC7', 'teñido de coral': '#FF7768'};
function barba(p, cx, cy, r, col) {
  const b = p.gen !== 'mujer' && !/bebé|niño/.test(p.edad) ? p.barba : '';
  if (!b || b === 'sin barba') return '';
  const c = PELO_COL[p.pelo] || col;
  const masa = k => `<path d="M${cx - r * .9} ${cy + r * .05} Q${cx - r * .75} ${cy + r * (1 + .4 * k)} ${cx + r * .15} ${cy + r * (1 + .35 * k)} Q${cx + r * .98} ${cy + r * (.9 + .3 * k)} ${cx + r * .98} ${cy + r * .25} Q${cx + r * .55} ${cy + r * .7} ${cx + r * .05} ${cy + r * .62} Q${cx - r * .45} ${cy + r * .55} ${cx - r * .9} ${cy + r * .05} Z" fill="${c}"/>`;
  const bigote = `<path d="M${cx + r * .12} ${cy + r * .5} Q${cx + r * .5} ${cy + r * .32} ${cx + r * .88} ${cy + r * .5} Q${cx + r * .5} ${cy + r * .62} ${cx + r * .12} ${cy + r * .5} Z" fill="${c}"/>`;
  if (b === 'barba completa') return masa(1) + bigote;
  if (b === 'barba corta') return masa(.3) + bigote;
  if (b === 'barba de tres días') return `<g opacity=".35">${masa(.2)}</g>`;
  if (b === 'bigote') return bigote;
  if (b === 'candado') return bigote + `<ellipse cx="${cx + r * .45}" cy="${cy + r * .88}" rx="${r * .28}" ry="${r * .2}" fill="${c}"/>`;
  return '';
}
function acces(p, cx, cy, r, hom, sw, aw, manoY, col) {
  const a = p.acc || []; let s = '';
  if (a.includes('pañoleta en la cabeza')) s += `<path d="M${cx - r - .6} ${cy + r * .2} V${cy - r * .1} A${r + .6} ${r + .6} 0 0 1 ${cx + r + .6} ${cy - r * .1} V${cy - r * .05} Q${cx} ${cy - r * .5} ${cx - r - .6} ${cy + r * .2} Z" fill="#FF7768"/><path d="M${cx - r} ${cy - r * .1} l-4 -2 l1 4 Z" fill="#FF7768"/>`;
  if (a.includes('gorra')) s += `<path d="M${cx - r - .4} ${cy - r * .05} A${r + .4} ${r + .4} 0 0 1 ${cx + r + .4} ${cy - r * .05} Z" fill="#0332C6"/><path d="M${cx + r * .2} ${cy - r * .08} H${cx + r * 1.75}" stroke="#0332C6" stroke-width="2" stroke-linecap="round"/>`;
  if (a.includes('sombrero')) s += `<path d="M${cx - r * .8} ${cy - r * .35} Q${cx - r * .7} ${cy - r * 1.55} ${cx} ${cy - r * 1.5} Q${cx + r * .7} ${cy - r * 1.55} ${cx + r * .8} ${cy - r * .35} Z" fill="#E8EC9D"/><path d="M${cx - r * 1.7} ${cy - r * .3} H${cx + r * 1.7}" stroke="#E8EC9D" stroke-width="2.2" stroke-linecap="round"/>`;
  if (a.includes('gafas de sol')) s += `<rect x="${cx - r * .64}" y="${cy - 1.4}" width="${r * .58}" height="${r * .46}" rx="1.3" fill="${NAVY}"/><rect x="${cx + r * .08}" y="${cy - 1.4}" width="${r * .58}" height="${r * .46}" rx="1.3" fill="${NAVY}"/><path d="M${cx - r * .06} ${cy - .3} H${cx + r * .08}" stroke="${NAVY}" stroke-width="1.1"/>`;
  if (a.includes('aretes')) s += `<circle cx="${cx - r * .12}" cy="${cy + r * .62}" r="1.2" fill="#E2E92D"/>`;
  if (a.includes('audífonos de diadema')) s += `<path d="M${cx - r * .95} ${cy} A${r + 1.2} ${r + 1.2} 0 0 1 ${cx + r * .7} ${cy - r * .75}" fill="none" stroke="${NAVY}" stroke-width="1.4"/><rect x="${cx - r * .45}" y="${cy - r * .05}" width="${r * .5}" height="${r * .7}" rx="1.4" fill="${NAVY}"/>`;
  if (a.includes('collar')) s += `<path d="M${cx - r * .6} ${hom + .5} Q${cx} ${hom + 6} ${cx + r * .6} ${hom + .5}" fill="none" stroke="#E2E92D" stroke-width="1.3" stroke-dasharray="1.4 1"/>`;
  if (a.includes('bufanda')) s += `<path d="M${cx - r * .75} ${hom - 2} H${cx + r * .75} V${hom + 3} H${cx - r * .75} Z M${cx + r * .2} ${hom + 2} V${hom + 13} H${cx + r * .65} V${hom + 2}" fill="#FF7768"/>`;
  if (a.includes('reloj')) s += `<rect x="${cx + sw + aw * .15 - 2}" y="${manoY - aw * 1.4}" width="4" height="2.4" rx=".6" fill="${NAVY}"/>`;
  return s;
}

function cabeza(_p, piel, x, y, r, cab) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${piel}"/><circle cx="${x + r * .24}" cy="${y + .3}" r="${Math.max(.65, r * .1)}" fill="${NAVY}"/><path d="M${x + r * .1} ${y + r * .38} Q${x + r * .34} ${y + r * .54} ${x + r * .52} ${y + r * .35}" fill="none" stroke="${NAVY}" stroke-width=".75" stroke-linecap="round"/>` + pelo(cab || 'corto liso', x, y, r, cab === 'canoso' ? CANA : PELO, false);
}

/* Mascotas: caja 70×46, piso en y=44 */
const PCOL = {'café': '#8A5A3C', 'caramelo': '#D9935A', 'negro': '#2E2A44', 'blanco': '#F4F4F0', 'gris': '#9AA0B5', 'atigrado': '#E0A25E', 'manchado blanco y negro': '#F4F4F0', 'tricolor': '#F4F4F0'};
const PTAM = {'pequeño': .7, 'mediano': 1, 'grande': 1.3};
const ALTO_MASCOTA = {perro: .62, gato: .4, loro: .42, conejo: .34};
function manchas(col, zona) {
  const [x0, y0, x1, y1] = zona;
  if (col === 'manchado blanco y negro') return `<ellipse cx="${x0 + (x1 - x0) * .3}" cy="${y0 + 4}" rx="5" ry="3.6" fill="#2E2A44"/><ellipse cx="${x0 + (x1 - x0) * .72}" cy="${y0 + 7}" rx="4" ry="3" fill="#2E2A44"/>`;
  if (col === 'tricolor') return `<path d="M${x0 + 3} ${y0} h${(x1 - x0) * .45} v6 q-6 3 -${(x1 - x0) * .45 - 3} 1z" fill="#D9935A"/><ellipse cx="${x0 + (x1 - x0) * .72}" cy="${y0 + 4}" rx="5" ry="3.4" fill="#2E2A44"/>`;
  if (col === 'atigrado') return [0, 1, 2, 3].map(i => `<path d="M${x0 + 5 + i * (x1 - x0 - 8) / 3} ${y0 + .5} v${(y1 - y0) * .45}" stroke="${sombra('#E0A25E', .45)}" stroke-width="1.6" stroke-linecap="round"/>`).join('');
  return '';
}
function mascota(m) {
  const c = PCOL[m.col] || '#D9935A';
  const osc = sombra(c, claro(c) ? .35 : .3);
  const b = borde(c);
  let s = '';
  if (m.tipo === 'gato') {
    s = piso(36, 44, 18);
    s += `<path d="M20 28 Q8 26 9 12 Q9.5 8 12 9" fill="none" stroke="${osc}" stroke-width="3" stroke-linecap="round"/>`;
    s += [22, 27, 41, 46].map((x, i) => `<path d="M${x - 1.8} 29 L${x + 1.8} 29 L${x + 1.2} 41.5 Q${x + 3} 41.8 ${x + 2.8} 43.2 H${x - 1.4} Q${x - 1.7} 41.5 ${x - 1.2} 41.5 Z" fill="${i % 2 ? osc : c}"/>`).join('');
    s += `<path d="M18 27 Q17 20 24 20 H43 Q50 19 50.5 25 Q51 32.5 45 33 Q34 31.5 23 33 Q18 33 18 27 Z" fill="${c}"${b}/>` + manchas(m.col, [20, 20, 48, 32]);
    s += `<path d="M46 12 L47.5 3.5 L52 9 H55 L59.5 3.5 L61 12 Q61 22 53.5 22 Q46 22 46 12 Z" fill="${c}"${b}/>`;
    s += `<circle cx="57.5" cy="13" r="1" fill="${NAVY}"/>`;
  } else if (m.tipo === 'loro') {
    s = piso(35, 44, 14);
    s += `<path d="M14 40 H56" stroke="#8A5A3C" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<path d="M30 30 L22 44 L28 44 L34 32Z" fill="${osc}"/>`;
    s += `<path d="M30 14 Q22 22 27 32 Q33 40 40 36 Q45 30 41 20 Z" fill="${c}"${b}/>`;
    s += `<path d="M31 22 Q28 30 33 35 Q39 31 37 23Z" fill="${osc}"/>`;
    s += `<circle cx="38" cy="13" r="7" fill="${c}"${b}/><path d="M44 11 Q49 12 46.5 18 Q45 15.5 43.5 15.5Z" fill="#F4C542"/><circle cx="40" cy="11.5" r="1.1" fill="${NAVY}"/>`;
    s += `<path d="M33 37 v3.5 M37 37 v3.5" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>`;
  } else if (m.tipo === 'conejo') {
    s = piso(35, 44, 17);
    s += `<ellipse cx="44" cy="8" rx="2.8" ry="8.5" transform="rotate(-12 44 8)" fill="${c}"${b}/><ellipse cx="50" cy="8.5" rx="2.8" ry="8.5" transform="rotate(12 50 8.5)" fill="${c}"${b}/>`;
    s += `<path d="M18 42 Q14 24 30 22 Q46 22 48 34 Q50 42 44 42 Z" fill="${c}"${b}/>` + manchas(m.col, [22, 25, 44, 36]);
    s += `<circle cx="47" cy="21" r="7.5" fill="${c}"${b}/><circle cx="50" cy="20" r="1" fill="${NAVY}"/>`;
    s += `<circle cx="17" cy="33" r="3.4" fill="#fff" stroke="${NAVY}" stroke-opacity=".3" stroke-width=".8"/>`;
    s += `<ellipse cx="40" cy="42.4" rx="5" ry="1.8" fill="${osc}"/>`;
  } else {
    s = piso(36, 44, 20);
    s += `<path d="M17 21 Q10 17 11 8" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"${b ? ` stroke-opacity="1"` : ''}/>`;
    s += [20, 26, 42, 48].map((x, i) => `<path d="M${x - 2.4} 27 L${x + 2.4} 27 L${x + 1.6} 41 Q${x + 3.6} 41.4 ${x + 3.4} 43 H${x - 1.8} Q${x - 2.2} 41 ${x - 1.6} 41 Z" fill="${i % 2 ? osc : c}"/>`).join('');
    s += `<path d="M16 24 Q15 17 23 17 H45 Q53 16.5 54 23 Q55 30.5 48 31.5 Q40 30 33 31 Q26 32.5 21 31.5 Q16 30.5 16 24 Z" fill="${c}"${b}/>` + manchas(m.col, [17, 17, 51, 31]);
    s += `<path d="M47 20 Q46 9 54 7.5 Q61 7 62 13 L67 14.5 Q69 15.5 68 18 Q67 21 63 21 L55 22 Q48 23 47 20Z" fill="${c}"${b}/>`;
    s += `<path d="M51 8.5 Q47 11 48.5 19 Q53 16 54 9.5Z" fill="${osc}"/>`;
    s += `<circle cx="68" cy="15.6" r="1.4" fill="${NAVY}"/><circle cx="58.5" cy="12.5" r="1" fill="${NAVY}"/>`;
  }
  const k = PTAM[m.tam] || 1;
  const mt = (ALTO_MASCOTA[m.tipo] || .62) * k * (46 / 40);
  return {svg: `<svg viewBox="0 0 70 46" aria-hidden="true">${s}</svg>`, ar: 70 / 46, m: mt, k: mt / 2};
}

/* Vehículos de perfil mirando a la derecha. Piso en y = H - 3. */
const TIPOS = {
  'sedán':             {W: 164, alto: 1.45, cinto: 33, techo: 17, cab0: 46, cab1: 114, inclT: 20, inclD: 22, ruedas: [34, 130], r: 9.5, frente: 12, cola: 8, paneles: 2},
  'hatchback':         {W: 142, alto: 1.5,  cinto: 33, techo: 15, cab0: 16, cab1: 104, inclT: 11, inclD: 22, ruedas: [28, 112], r: 9.5, frente: 12, cola: 4, paneles: 2},
  'SUV':               {W: 164, alto: 1.72, cinto: 30, techo: 10, cab0: 10, cab1: 124, inclT: 5,  inclD: 18, ruedas: [32, 132], r: 11,  frente: 10, cola: 3, paneles: 3},
  'camioneta pick-up': {W: 182, alto: 1.82, cinto: 30, techo: 11, cab0: 74, cab1: 136, inclT: 4,  inclD: 18, ruedas: [36, 148], r: 11,  frente: 10, cola: 2, paneles: 2, caja: true},
  'van familiar':      {W: 172, alto: 1.95, cinto: 30, techo: 7,  cab0: 6,  cab1: 146, inclT: 2,  inclD: 22, ruedas: [34, 142], r: 10.5, frente: 8, cola: 2, paneles: 4},
};
const H = 66, PISO = 63;
function rueda(x, y, r) {
  const radios = [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.57; return `M${x} ${y} L${x + Math.cos(a) * r * .55} ${y + Math.sin(a) * r * .55}`; }).join(" ");
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${NAVY}"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#C9D0E4"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="none" stroke="${NAVY}" stroke-opacity=".25" stroke-width=".8"/><path d="${radios}" stroke="#8C95B5" stroke-width="${r * .16}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r * .2}" fill="${NAVY}"/>`;
}
function carro(d, color, pas) {
  const {W, cinto, techo, cab0, cab1, inclT, inclD, ruedas, r, frente, cola, paneles, caja} = d;
  const cy = PISO - r, base = cy + 1.5;
  const osc = sombra(color, .2);
  const id = 'v' + (++uid);
  const [rw, fw] = ruedas, ra = r + 2.6;
  // carrocería con pasos de rueda
  const fondo = `L${W - 3} ${base - 4} Q${W - 3} ${base} ${W - 8} ${base} H${fw + ra} A${ra} ${ra} 0 0 0 ${fw - ra} ${base} H${rw + ra} A${ra} ${ra} 0 0 0 ${rw - ra} ${base} H10 Q6 ${base} 6 ${base - 4}`;
  let cuerpo;
  if (caja) cuerpo = `M6 ${base - 4} V${cinto + 3} Q6 ${cinto} 9 ${cinto} H${cab0 - 2} V${cinto - 1} L${cab0} ${techo + 3} Q${cab0} ${techo} ${cab0 + 4} ${techo} Q${(cab0 + cab1) / 2} ${techo - 1.6} ${cab1 - inclD - 3} ${techo} Q${cab1 - inclD + 1} ${techo} ${cab1 - inclD + 3} ${techo + 3} Q${cab1 + 2} ${cinto - .5} ${cab1 + 6} ${cinto} L${W - frente} ${cinto + 2.2} Q${W - 3} ${cinto + 3} ${W - 3} ${cinto + 10} ${fondo} Z`;
  else cuerpo = `M6 ${base - 4} V${cinto + 6} Q6 ${cinto + .5} ${6 + cola} ${cinto} H${cab0} L${cab0 + inclT - 3} ${techo + 2} Q${cab0 + inclT} ${techo} ${cab0 + inclT + 4} ${techo} Q${(cab0 + cab1) / 2} ${techo - 1.6} ${cab1 - inclD - 3} ${techo} Q${cab1 - inclD + 1} ${techo} ${cab1 - inclD + 3} ${techo + 3} Q${cab1 + 2} ${cinto - .5} ${cab1 + 6} ${cinto} L${W - frente} ${cinto + 2.2} Q${W - 3} ${cinto + 3} ${W - 3} ${cinto + 10} ${fondo} Z`;
  let s = piso(W / 2, PISO, W * .44);
  s += `<path d="${cuerpo}" fill="${color}"${borde(color)}/>`;
  // franja inferior más oscura
  s += `<path d="M6 ${base - 5} H${W - 4} V${base} H${fw + ra} A${ra} ${ra} 0 0 0 ${fw - ra} ${base} H${rw + ra} A${ra} ${ra} 0 0 0 ${rw - ra} ${base} H6Z" fill="${osc}" opacity=".55"/>`;
  // línea de carácter (brillo) y parachoques
  s += `<path d="M10 ${cinto + 8} Q${W / 2} ${cinto + 6.5} ${W - 8} ${cinto + 9}" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"/>`;
  s += `<path d="M${W - 3.2} ${base - 9} H${W - 11} Q${W - 13} ${base - 9} ${W - 13} ${base - 7} V${base - 3}" fill="none" stroke="${osc}" stroke-width="2.4" stroke-linecap="round"/><path d="M6.2 ${base - 9} H12 Q14 ${base - 9} 14 ${base - 7} V${base - 3}" fill="none" stroke="${osc}" stroke-width="2.4" stroke-linecap="round"/>`;
  // vidrios con sutil reflejo diagonal editorial SURA
  const vy = techo + 3, vb = cinto - 1.5;
  const x0 = caja ? cab0 + 2.5 : cab0 + inclT * .3 + 3, x0t = caja ? cab0 + 3 : cab0 + inclT + 2;
  const x1t = cab1 - inclD - 1, x1 = cab1 - 3.5;
  const vidrio = `M${x0} ${vb} L${x0t} ${vy} H${x1t} L${x1} ${vb} Z`;
  s += `<clipPath id="${id}"><path d="${vidrio}"/></clipPath><path d="${vidrio}" fill="${VIDRIO}"/>`;
  s += `<g clip-path="url(#${id})"><path d="M${x0t + 8} ${vy - 2} L${x0t - 2} ${vb + 2} H${x0t + 8} L${x0t + 18} ${vy - 2} Z" fill="#FFFFFF" opacity=".55"/></g>`;
  // pasajeros dentro del vidrio
  const n = paneles, paso = (x1t - x0t) / n;
  const asientos = Array.from({length: n}, (_, i) => x0t + paso * (i + .5)).reverse();
  let cab = '';
  pas.slice(0, n + 1).forEach((q, i) => { const x = i < n ? asientos[i] : asientos[n - 1] - paso * .4; cab += cabeza(q.p, q.piel, x + (i === 0 ? 0 : 1), vb - 4.5, 6.2, q.p && q.p.cab) + `<rect x="${x - 6}" y="${vb - 1}" width="12" height="6" rx="3" fill="${camisa(q.p || {})}"/>`; });
  s += `<g clip-path="url(#${id})">${cab}</g>`;
  // parales entre ventanas
  for (let i = 1; i < n; i++) { const x = x0t + paso * i; s += `<path d="M${x} ${vy - 1} V${vb + 1}" stroke="${color}" stroke-width="3.2"/>`; }
  s += `<path d="${vidrio}" fill="none" stroke="${color}" stroke-width="1.4"/>`;
  // puertas, manija, luces y espejo
  const puerta = caja ? (cab0 + cab1) / 2 - 4 : x0t + paso * Math.min(1, n - 1) - (n > 2 ? 0 : 0);
  s += `<path d="M${puerta} ${cinto + 1} V${base - 6}" stroke="${osc}" stroke-width="1"/>`;
  s += `<rect x="${puerta + 4}" y="${cinto + 4}" width="6" height="1.8" rx=".9" fill="${osc}"/><rect x="${puerta - paso + 4}" y="${cinto + 4}" width="6" height="1.8" rx=".9" fill="${osc}" opacity="${n > 1 && !caja ? 1 : 0}"/>`;
  s += `<rect x="${W - 9}" y="${cinto + 3.5}" width="5" height="4" rx="1.6" fill="#FFF3B8"/><rect x="6" y="${cinto + 3}" width="3.4" height="5" rx="1.4" fill="#FF7768"/>`;
  s += `<path d="M${cab1 - 2} ${cinto - 2} h5 v3 h-4z" fill="${osc}"/>`;
  if (caja) s += `<path d="M8 ${cinto + 1} H${cab0 - 4}" stroke="${osc}" stroke-width="1.4"/>`;
  s += rueda(rw, cy, r) + rueda(fw, cy, r);
  return {svg: `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`, ar: W / H, m: d.alto * H / (PISO - techo)};
}

function moto(color, pas, scooter) {
  const W = 120, HM = 92, P = 89;
  const rr = scooter ? 10.5 : 13, [xa, xb] = scooter ? [26, 92] : [24, 94], cyr = P - rr;
  const osc = sombra(color, .25);
  let s = piso(60, P, 46);
  const anillo = x => `<circle cx="${x}" cy="${cyr}" r="${rr}" fill="none" stroke="${NAVY}" stroke-width="${scooter ? 4.5 : 3.6}"/><circle cx="${x}" cy="${cyr}" r="${rr * .45}" fill="none" stroke="#C9D0E4" stroke-width="1.2"/><circle cx="${x}" cy="${cyr}" r="2.2" fill="${NAVY}"/>`;
  const asiento = scooter ? cyr - 18 : cyr - 20;      // altura de la cadera
  const jinete = (q, dx, conduce) => {
    const top = camisa(q.p || {}), hx = 50 + dx, hy = asiento;
    const sx = hx + (conduce ? 9 : 6), sy = hy - 23;  // hombro
    const mano = conduce ? [80, cyr - 36] : [hx + 17, hy - 6];
    return `<path d="M${hx} ${hy} L${hx + 15} ${hy + 1} L${hx + 13} ${cyr - 3}" fill="none" stroke="${PANT}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`
      + `<rect x="${hx + 10}" y="${cyr - 5}" width="9" height="4.2" rx="2.1" fill="${ZAP}"/>`
      + `<path d="M${hx} ${hy - 2} L${sx} ${sy}" stroke="${top}" stroke-width="12" stroke-linecap="round"/>`
      + `<path d="M${sx + 1} ${sy + 2} L${mano[0]} ${mano[1]}" stroke="${sombra(top, .2)}" stroke-width="4.6" stroke-linecap="round"/><circle cx="${mano[0]}" cy="${mano[1]}" r="2.4" fill="${q.piel}"/>`
      + `<circle cx="${sx + 2}" cy="${sy - 12}" r="7.6" fill="${conduce ? NAVY : '#FFFFFF'}" stroke="${NAVY}" stroke-width="${conduce ? 0 : 1.2}"/><path d="M${sx + 3} ${sy - 14} h6.3 a2 2 0 0 1 0 4 h-6.3z" fill="${VIDRIO}"/>`;
  };
  const gente = pas.slice(0, 2).map((q, i) => jinete(q, i ? -15 : 0, !i)).reverse().join('');
  if (scooter) {
    s += anillo(xa) + anillo(xb);
    s += `<path d="M${xa - 8} ${cyr - 2} Q${xa - 6} ${cyr - 17} ${xa + 10} ${cyr - 17} H58 Q64 ${cyr - 17} 66 ${cyr - 6} H78 L84 ${cyr - 42} H89 L${xb + 1} ${cyr - 6} Q${xb - 6} ${cyr + 2} ${xb - 14} ${cyr + 2} H${xa + 6} Q${xa - 8} ${cyr + 2} ${xa - 8} ${cyr - 2}Z" fill="${color}"${borde(color)}/>`;
    s += `<rect x="${xa + 4}" y="${cyr - 21}" width="30" height="5" rx="2.5" fill="${NAVY}"/>`;
    s += gente;
    s += `<path d="M86 ${cyr - 41} L80 ${cyr - 44}" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><rect x="88" y="${cyr - 34}" width="5" height="4" rx="1.6" fill="#FFF3B8"/>`;
  } else {
    s += anillo(xa) + anillo(xb);
    s += `<path d="M${xa} ${cyr} L46 ${cyr - 14} H72 L84 ${cyr - 38} M${xb} ${cyr} L84 ${cyr - 38}" fill="none" stroke="${NAVY}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<rect x="46" y="${cyr - 16}" width="22" height="13" rx="3.5" fill="#5A6080"/>`;
    s += `<path d="M${xa - 7} ${cyr - 12} Q${xa} ${cyr - 19} ${xa + 9} ${cyr - 15}" stroke="${osc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
    s += `<rect x="30" y="${cyr - 24}" width="28" height="5.5" rx="2.7" fill="${NAVY}"/>`;
    s += `<path d="M56 ${cyr - 22} Q60 ${cyr - 33} 76 ${cyr - 31} L79 ${cyr - 22} Q66 ${cyr - 17} 56 ${cyr - 19}Z" fill="${color}"${borde(color)}/>`;
    s += gente;
    s += `<path d="M84 ${cyr - 38} L79 ${cyr - 41}" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><rect x="85" y="${cyr - 35}" width="6" height="5" rx="2" fill="#FFF3B8"/>`;
  }
  const tope = pas.length ? asiento - 23 - 20 : cyr - 44;
  return {svg: `<svg viewBox="0 0 ${W} ${HM}" aria-hidden="true">${s}</svg>`, ar: W / HM, m: (pas.length ? 1.62 : 1.15) * HM / (P - tope), moto: true};
}

function grua(color, pas) {
  const W = 220, HG = 70, P = 67, r = 9.5, cy = P - r;
  const osc = sombra(color, .2);
  let s = piso(110, P, 100);
  s += `<path d="M6 ${cy - 14} H150 V${cy - 4} H6Z" fill="#9AA0B5"/><path d="M6 ${cy - 14} H150" stroke="#5A6080" stroke-width="2"/><path d="M6 ${cy - 14} L-2 ${cy + 6}" stroke="#5A6080" stroke-width="3"/>`;
  s += `<path d="M152 ${cy + 1} V18 Q152 12 158 12 H184 L202 30 Q214 32 214 40 V${cy + 1} H${196 + r + 2.6} A${r + 2.6} ${r + 2.6} 0 0 0 ${196 - r - 2.6} ${cy + 1}Z" fill="${color}"${borde(color)}/>`;
  const vid = `M160 32 V18 H182 L196 32Z`, id = 'v' + (++uid);
  s += `<clipPath id="${id}"><path d="${vid}"/></clipPath><path d="${vid}" fill="${VIDRIO}"/>`;
  if (pas[0]) s += `<g clip-path="url(#${id})">${cabeza(pas[0].p, pas[0].piel, 176, 27, 6.2, pas[0].p && pas[0].p.cab)}<rect x="170" y="31" width="12" height="6" rx="3" fill="${camisa(pas[0].p || {})}"/></g>`;
  s += `<rect x="208" y="36" width="5" height="4" rx="1.5" fill="#FFF3B8"/><rect x="152" y="6" width="14" height="4" rx="2" fill="#FFA65D"/>`;
  s += `<path d="M152 ${cy - 4} H214" stroke="${osc}" stroke-width="3"/>`;
  [30, 64, 196].forEach(x => { s += rueda(x, cy, r); });
  return {svg: `<svg viewBox="0 0 ${W} ${HG}" aria-hidden="true">${s}</svg>`, ar: W / HG, m: 2.6 * HG / (P - 6)};
}

function vehiculo(tipo, color, pas = []) {
  color = color || '#0332C6';
  let f;
  if (/scooter/.test(tipo)) f = moto(color, pas, true);
  else if (/moto/.test(tipo)) f = moto(color, pas, false);
  else if (/grúa/.test(tipo)) f = grua(color, pas);
  else f = carro(TIPOS[tipo] || TIPOS['sedán'], color, pas);
  return {...f, k: f.m / 2};
}

const icono = {
  persona: piel => persona({cab: 'corto liso', cuerpo: 'promedio', edad: 'adulto'}, '', piel).svg,
  nino: piel => persona({cab: 'recogido en cola', cuerpo: 'promedio', edad: 'niño/a'}, '', piel).svg,
  mayor: piel => persona({cab: 'canoso', cuerpo: 'promedio', edad: 'adulto mayor'}, '', piel).svg,
};

/* ---------- Figuras vivas planas para el tablero (piezas en <g> animables) ---------- */
function vivoPersona(p, ropa, piel) {
  const e = EDADES[p.edad] || EDADES.adulto;
  const silla = p.incl === 'silla de ruedas';
  let [sw, aw] = CUERPO[p.cuerpo] || CUERPO.promedio;
  if (p.gen === 'mujer') sw -= 1.2;
  if (p.edad === 'bebé') { sw *= .95; aw *= 1.1; }
  const cx = 30, d = silla ? 24 : 0;
  const r = e.r, cy = e.cy + d, hom = e.hombro + d, cad = e.cadera + d;
  const hw = p.gen === 'mujer' ? sw - .6 : sw - 2.2;
  const lw = hw * .92, pie = e.pie;
  const top = ropa || camisa(p);
  const manga = sombra(top, .18);
  const pelC = PELO_COL[p.pelo] || (p.cab === 'canoso' ? CANA : PELO);

  let piernas = '';
  if (silla) {
    piernas += `<path d="M14 ${hom + 6} L17 ${cad + 2} H45" fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    piernas += `<path d="M${cx - 4} ${cad - lw * .5} H${cx + 15} V${pie - 3}" fill="none" stroke="${PANT}" stroke-width="${lw * 1.15}" stroke-linejoin="round"/>`;
    piernas += `<rect x="${cx + 11}" y="${pie - 4}" width="11" height="5" rx="2.5" fill="${ZAP}"/>`;
  } else {
    const prot = p.incl === 'prótesis de pierna';
    const rod = (cad + pie) / 2, tob = pie - 3.5;
    const pierna = (l, hasta = tob) => {
      const xi = cx + l * .7, xo = cx + l * hw, xa = cx + l * (lw * .62 + .4);
      const ai = lw * .3, ao = lw * .34;
      return `M${xi} ${cad - 3} L${xo} ${cad - 3} Q${xo + l * .4} ${rod - 6} ${cx + l * (lw * .62 + lw * .46)} ${rod} L${xa + l * ao} ${hasta} L${xa - l * ai} ${hasta} L${cx + l * (lw * .62 - lw * .42)} ${rod} Q${xi} ${rod - 10} ${xi} ${cad + 4} Z`;
    };
    const zap = l => {
      const x = cx + l * (lw * .62 + .4), w = lw * .72 + 1.2;
      return `<path d="M${x - l * w * .55} ${pie + .8} Q${x - l * w * .6} ${pie - 4.6} ${x} ${pie - 4.4} Q${x + l * w * 1.05} ${pie - 4} ${x + l * w * 1.1} ${pie - .4} Q${x + l * w * 1.1} ${pie + .9} ${x + l * w * .8} ${pie + .9} Z" fill="${ZAP}"/>`;
    };
    piernas += `<path d="M${cx - hw} ${cad - 7} H${cx + hw} V${cad + 3} Q${cx} ${cad + 5} ${cx - hw} ${cad + 3} Z" fill="${PANT}"/>`;
    piernas += `<g class="sv-pierna sv-pierna-i"><path d="${pierna(-1)}" fill="${PANT}"/>${zap(-1)}</g>`;
    piernas += `<g class="sv-pierna sv-pierna-d"><path d="${pierna(1, prot ? rod + 2 : tob)}" fill="${sombra(PANT, .12)}"/>${prot ? `<path d="M${cx + lw * .62} ${rod + 1} V${pie - 3}" stroke="#9AA0B5" stroke-width="2.2" stroke-linecap="round"/>` : ''}${zap(1)}</g>`;
  }

  const manoY = silla ? cad - 2 : cad - 1;
  const brazo = (lado, prot) => {
    const x0 = cx + lado * (sw - aw * .55), y0 = hom + aw * .55;
    const xc = cx + lado * (sw + aw * .5), yc = (hom + manoY) / 2;
    const x1 = cx + lado * (sw + aw * .1), y1 = manoY - aw * .7;
    let b = `<path d="M${x0} ${y0} Q${xc} ${yc - 4} ${xc - lado * .4} ${yc + 2} T${x1} ${y1}" fill="none" stroke="${manga}" stroke-width="${aw}" stroke-linecap="round" stroke-linejoin="round"/>`;
    b += prot ? `<circle cx="${x1}" cy="${manoY}" r="${aw * .42}" fill="#9AA0B5"/>` : `<ellipse cx="${x1}" cy="${manoY}" rx="${aw * .44}" ry="${aw * .58}" fill="${piel}"/>`;
    return b;
  };
  const brazos = `<g class="sv-brazos"><g class="sv-brazo sv-brazo-i">${brazo(-1, false)}</g><g class="sv-brazo sv-brazo-d">${brazo(1, p.incl === 'prótesis de brazo')}</g></g>`;

  const mujer = p.gen === 'mujer';
  const cin = Math.min(sw, hw) - (mujer ? 2 : .8), yCin = hom + (cad - hom) * .62;
  const cue = r * .5;
  const torsoPath = `M${cx - cue} ${hom - 1.2} Q${cx - sw + 1} ${hom - 1.4} ${cx - sw} ${hom + 5} Q${cx - sw - .2} ${hom + 12} ${cx - cin} ${yCin} Q${cx - hw - .4} ${cad - 4} ${cx - hw} ${cad} H${cx + hw} Q${cx + hw + .4} ${cad - 4} ${cx + cin} ${yCin} Q${cx + sw + .2} ${hom + 12} ${cx + sw} ${hom + 5} Q${cx + sw - 1} ${hom - 1.4} ${cx + cue} ${hom - 1.2} Q${cx} ${hom + 2.4} ${cx - cue} ${hom - 1.2} Z`;
  const tid = 'tv' + (++uid);
  const torso = `<g class="sv-torso">
    <clipPath id="${tid}"><path d="${torsoPath}"/></clipPath>
    <path d="${torsoPath}" fill="${top}"${borde(top)}/>
    <g clip-path="url(#${tid})"><path d="M${cx + sw * .35} ${hom - 3} Q${cx + sw * .55} ${(hom + cad) / 2} ${cx + hw * .4} ${cad + 2} H${cx + sw + 4} V${hom - 3} Z" fill="${sombra(top, .15)}"/></g>
    <path d="M${cx - cue * .9} ${hom} Q${cx} ${hom + 4.2} ${cx + cue * .9} ${hom}" fill="none" stroke="${NAVY}" stroke-opacity=".28" stroke-width=".95" stroke-linecap="round"/>
    <path d="M${cx - hw + .8} ${cad - 1.5} H${cx + hw - .8}" stroke="${NAVY}" stroke-opacity=".2" stroke-width=".85"/>
  </g>`;

  const emoTriste = /preocup|estr|cans|trist/.test(p.emo || '');
  const ojos = `<g class="sv-ojos"><circle cx="${cx - r * .28}" cy="${cy + .2}" r="${Math.max(.9, r * .11)}" fill="${NAVY}"/><circle cx="${cx + r * .32}" cy="${cy + .2}" r="${Math.max(.9, r * .11)}" fill="${NAVY}"/></g>`;
  const boca = emoTriste
    ? `<path d="M${cx - r * .22} ${cy + r * .46} Q${cx + r * .02} ${cy + r * .36} ${cx + r * .26} ${cy + r * .46}" fill="none" stroke="${NAVY}" stroke-width=".95" stroke-linecap="round"/>`
    : `<path d="M${cx - r * .24} ${cy + r * .38} Q${cx + r * .03} ${cy + r * .62} ${cx + r * .28} ${cy + r * .38}" fill="none" stroke="${NAVY}" stroke-width=".95" stroke-linecap="round"/>`;
  let cabezaG = `<g class="sv-cabeza">
    ${pelo(p.cab, cx, cy, r, pelC, true)}
    <path d="M${cx - r * .34} ${cy + r * .6} L${cx - r * .4} ${hom} Q${cx} ${hom + 2} ${cx + r * .4} ${hom} L${cx + r * .34} ${cy + r * .6} Z" fill="${sombra(piel, .14)}"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${r * .96}" ry="${r * 1.06}" fill="${piel}"/>
    <circle cx="${cx - r * .92}" cy="${cy + .8}" r="${r * .2}" fill="${piel}"/><circle cx="${cx + r * .92}" cy="${cy + .8}" r="${r * .2}" fill="${piel}"/>
    ${ojos}${boca}
    ${pelo(p.cab, cx, cy, r, pelC, false)}
    ${p.incl === 'gafas' ? `<rect x="${cx - r * .62}" y="${cy - 1.4}" width="${r * .56}" height="${r * .44}" rx="1.2" fill="#fff" fill-opacity=".35" stroke="${NAVY}" stroke-width="1"/><rect x="${cx + r * .08}" y="${cy - 1.4}" width="${r * .56}" height="${r * .44}" rx="1.2" fill="#fff" fill-opacity=".35" stroke="${NAVY}" stroke-width="1"/><path d="M${cx - r * .06} ${cy - .2} H${cx + r * .08}" stroke="${NAVY}" stroke-width="1"/>` : ''}
    ${barba(p, cx, cy, r, pelC)}${acces(p, cx, cy, r, hom, sw, aw, manoY, pelC)}
    ${p.incl === 'audífono' ? `<circle cx="${cx - r * .1}" cy="${cy + 1.5}" r="1.7" fill="#0332C6" stroke="#fff" stroke-width=".7"/>` : ''}
  </g>`;

  let extras = '';
  if (p.incl === 'bastón guía') { const x = cx + sw + aw * .15; extras += `<path d="M${x} ${manoY} L${x + 9} 145" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M${x + 7.3} 137 L${x + 9} 145" stroke="#E5533F" stroke-width="2.4" stroke-linecap="round"/>`; }
  if (p.incl === 'muletas') [-1, 1].forEach(l => { const x = cx + l * (sw + aw * .15); extras += `<path d="M${x - l * 1} ${hom + 8} L${x + l * 5} 145 M${x - l * 3} ${hom + 8} h${l * 5}" stroke="#9AA0B5" stroke-width="2.2" stroke-linecap="round"/>`; });
  if (silla) {
    extras += `<g class="sv-rueda"><circle cx="27" cy="124" r="21" fill="none" stroke="${NAVY}" stroke-width="2.6"/><circle cx="27" cy="124" r="17" fill="none" stroke="${NAVY}" stroke-width=".8" opacity=".5"/><path d="M27 107 V141 M10 124 H44" stroke="${NAVY}" stroke-width=".9" opacity=".35"/><circle cx="27" cy="124" r="2.4" fill="${NAVY}"/></g>`;
    extras += `<circle cx="47" cy="141" r="4" fill="none" stroke="${NAVY}" stroke-width="1.8"/>`;
  }

  return `<svg class="sv-fig sv-persona" viewBox="0 0 60 150" aria-hidden="true"><g class="sv-piernas">${piernas}</g><g class="sv-cuerpo">${brazos}${torso}${cabezaG}</g>${extras}</svg>`;
}

function vivoMascota(m) {
  const c = PCOL[m.col] || '#D9935A';
  const osc = sombra(c, claro(c) ? .35 : .3);
  const b = borde(c);
  let s = '';
  if (m.tipo === 'gato') {
    s += `<g class="sv-cola" style="transform-origin:20px 28px"><path d="M20 28 Q8 26 9 12 Q9.5 8 12 9" fill="none" stroke="${osc}" stroke-width="3.2" stroke-linecap="round"/></g>`;
    s += `<g class="sv-patas">` + [22, 27, 41, 46].map((x, i) => `<g class="sv-pata ${i % 2 ? 'sv-pata-b' : 'sv-pata-a'}"><path d="M${x - 1.8} 29 L${x + 1.8} 29 L${x + 1.2} 41.5 Q${x + 3} 41.8 ${x + 2.8} 43.2 H${x - 1.4} Q${x - 1.7} 41.5 ${x - 1.2} 41.5 Z" fill="${i % 2 ? osc : c}"/></g>`).join('') + `</g>`;
    s += `<g class="sv-torso"><path d="M18 27 Q17 20 24 20 H43 Q50 19 50.5 25 Q51 32.5 45 33 Q34 31.5 23 33 Q18 33 18 27 Z" fill="${c}"${b}/>${manchas(m.col, [20, 20, 48, 32])}</g>`;
    s += `<g class="sv-cabeza" style="transform-origin:50px 18px"><path d="M46 12 L47.5 3.5 L52 9 H55 L59.5 3.5 L61 12 Q61 22 53.5 22 Q46 22 46 12 Z" fill="${c}"${b}/><g class="sv-ojos"><circle cx="57.5" cy="13" r="1.1" fill="${NAVY}"/></g></g>`;
  } else if (m.tipo === 'loro') {
    s += `<path d="M14 40 H56" stroke="#8A5A3C" stroke-width="2.6" stroke-linecap="round"/>`;
    s += `<g class="sv-cola" style="transform-origin:32px 30px"><path d="M30 30 L22 44 L28 44 L34 32Z" fill="${osc}"/></g>`;
    s += `<g class="sv-torso"><path d="M30 14 Q22 22 27 32 Q33 40 40 36 Q45 30 41 20 Z" fill="${c}"${b}/><path d="M31 22 Q28 30 33 35 Q39 31 37 23Z" fill="${osc}"/></g>`;
    s += `<g class="sv-cabeza" style="transform-origin:38px 18px"><circle cx="38" cy="13" r="7" fill="${c}"${b}/><path d="M44 11 Q49 12 46.5 18 Q45 15.5 43.5 15.5Z" fill="#F4C542"/><g class="sv-ojos"><circle cx="40" cy="11.5" r="1.15" fill="${NAVY}"/></g></g>`;
    s += `<path d="M33 37 v3.5 M37 37 v3.5" stroke="${NAVY}" stroke-width="1.4" stroke-linecap="round"/>`;
  } else if (m.tipo === 'conejo') {
    s += `<g class="sv-cola" style="transform-origin:19px 33px"><circle cx="17" cy="33" r="3.4" fill="#fff" stroke="${NAVY}" stroke-opacity=".3" stroke-width=".8"/></g>`;
    s += `<g class="sv-torso"><path d="M18 42 Q14 24 30 22 Q46 22 48 34 Q50 42 44 42 Z" fill="${c}"${b}/>${manchas(m.col, [22, 25, 44, 36])}<ellipse cx="40" cy="42.4" rx="5" ry="1.8" fill="${osc}"/></g>`;
    s += `<g class="sv-cabeza" style="transform-origin:45px 24px"><ellipse cx="44" cy="8" rx="2.8" ry="8.5" transform="rotate(-12 44 8)" fill="${c}"${b}/><ellipse cx="50" cy="8.5" rx="2.8" ry="8.5" transform="rotate(12 50 8.5)" fill="${c}"${b}/><circle cx="47" cy="21" r="7.5" fill="${c}"${b}/><g class="sv-ojos"><circle cx="50" cy="20" r="1.1" fill="${NAVY}"/></g></g>`;
  } else {
    s += `<g class="sv-cola" style="transform-origin:17px 21px"><path d="M17 21 Q10 17 11 8" fill="none" stroke="${c}" stroke-width="3.6" stroke-linecap="round"${b ? ' stroke-opacity="1"' : ''}/></g>`;
    s += `<g class="sv-patas">` + [20, 26, 42, 48].map((x, i) => `<g class="sv-pata ${i % 2 ? 'sv-pata-b' : 'sv-pata-a'}"><path d="M${x - 2.4} 27 L${x + 2.4} 27 L${x + 1.6} 41 Q${x + 3.6} 41.4 ${x + 3.4} 43 H${x - 1.8} Q${x - 2.2} 41 ${x - 1.6} 41 Z" fill="${i % 2 ? osc : c}"/></g>`).join('') + `</g>`;
    s += `<g class="sv-torso"><path d="M16 24 Q15 17 23 17 H45 Q53 16.5 54 23 Q55 30.5 48 31.5 Q40 30 33 31 Q26 32.5 21 31.5 Q16 30.5 16 24 Z" fill="${c}"${b}/>${manchas(m.col, [17, 17, 51, 31])}</g>`;
    s += `<g class="sv-cabeza" style="transform-origin:50px 20px"><path d="M47 20 Q46 9 54 7.5 Q61 7 62 13 L67 14.5 Q69 15.5 68 18 Q67 21 63 21 L55 22 Q48 23 47 20Z" fill="${c}"${b}/><path d="M51 8.5 Q47 11 48.5 19 Q53 16 54 9.5Z" fill="${osc}"/><circle cx="68" cy="15.6" r="1.4" fill="${NAVY}"/><g class="sv-ojos"><circle cx="58.5" cy="12.5" r="1.1" fill="${NAVY}"/></g></g>`;
  }
  return `<svg class="sv-fig sv-mascota" viewBox="0 0 70 46" aria-hidden="true">${s}</svg>`;
}

function vivoRueda(x, y, r) {
  const radios = [0, 1, 2, 3, 4].map(i => { const a = i * 1.2566 - 1.57; return `M${x} ${y} L${x + Math.cos(a) * r * .58} ${y + Math.sin(a) * r * .58}`; }).join(' ');
  return `<g class="sv-rueda" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${NAVY}"/><circle cx="${x}" cy="${y}" r="${r * .6}" fill="#C9D0E4"/><path d="${radios}" stroke="#7B85A8" stroke-width="${r * .18}" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="${r * .2}" fill="${NAVY}"/></g>`;
}

function vivoVehiculo(tipo, color, pas = []) {
  color = color || '#0332C6';
  const osc = sombra(color, .2);
  if (/scooter|moto/.test(tipo)) {
    const scooter = /scooter/.test(tipo);
    const W = 120, HM = 82, P = 79;
    const rr = scooter ? 10.5 : 13, [xa, xb] = scooter ? [26, 92] : [24, 94], cyr = P - rr;
    const ruedaM = x => `<g class="sv-rueda" style="transform-origin:${x}px ${cyr}px"><circle cx="${x}" cy="${cyr}" r="${rr}" fill="none" stroke="${NAVY}" stroke-width="${scooter ? 4.4 : 3.6}"/><circle cx="${x}" cy="${cyr}" r="${rr * .45}" fill="none" stroke="#C9D0E4" stroke-width="1.2"/><path d="M${x} ${cyr - rr * .7} V${cyr + rr * .7} M${x - rr * .7} ${cyr} H${x + rr * .7}" stroke="#8C95B5" stroke-width="1.1"/><circle cx="${x}" cy="${cyr}" r="2.2" fill="${NAVY}"/></g>`;
    let chasis = '';
    if (scooter) {
      chasis += `<path d="M${xa - 8} ${cyr - 2} Q${xa - 6} ${cyr - 17} ${xa + 10} ${cyr - 17} H58 Q64 ${cyr - 17} 66 ${cyr - 6} H78 L84 ${cyr - 42} H89 L${xb + 1} ${cyr - 6} Q${xb - 6} ${cyr + 2} ${xb - 14} ${cyr + 2} H${xa + 6} Q${xa - 8} ${cyr + 2} ${xa - 8} ${cyr - 2}Z" fill="${color}"${borde(color)}/>`;
      chasis += `<rect x="${xa + 4}" y="${cyr - 21}" width="30" height="5" rx="2.5" fill="${NAVY}"/>`;
      chasis += `<path d="M86 ${cyr - 41} L80 ${cyr - 44}" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><rect x="88" y="${cyr - 34}" width="5" height="4" rx="1.6" fill="#FFF3B8"/>`;
    } else {
      chasis += `<path d="M${xa} ${cyr} L46 ${cyr - 14} H72 L84 ${cyr - 38} M${xb} ${cyr} L84 ${cyr - 38}" fill="none" stroke="${NAVY}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
      chasis += `<rect x="46" y="${cyr - 16}" width="22" height="13" rx="3.5" fill="#5A6080"/>`;
      chasis += `<path d="M${xa - 7} ${cyr - 12} Q${xa} ${cyr - 19} ${xa + 9} ${cyr - 15}" stroke="${osc}" stroke-width="3.2" fill="none" stroke-linecap="round"/>`;
      chasis += `<rect x="30" y="${cyr - 24}" width="28" height="5.5" rx="2.7" fill="${NAVY}"/>`;
      chasis += `<path d="M56 ${cyr - 22} Q60 ${cyr - 33} 76 ${cyr - 31} L79 ${cyr - 22} Q66 ${cyr - 17} 56 ${cyr - 19}Z" fill="${color}"${borde(color)}/>`;
      chasis += `<path d="M84 ${cyr - 38} L79 ${cyr - 41}" stroke="${NAVY}" stroke-width="2.6" stroke-linecap="round"/><rect x="85" y="${cyr - 35}" width="6" height="5" rx="2" fill="#FFF3B8"/>`;
    }
    return `<svg class="sv-fig sv-vehiculo sv-moto" viewBox="0 0 ${W} ${HM}" aria-hidden="true">${ruedaM(xa)}${ruedaM(xb)}<g class="sv-chasis">${chasis}</g></svg>`;
  }
  if (/grúa/.test(tipo)) {
    const W = 220, HG = 70, P = 67, r = 9.5, cy = P - r;
    let chasis = `<path d="M6 ${cy - 14} H150 V${cy - 4} H6Z" fill="#9AA0B5"/><path d="M6 ${cy - 14} H150" stroke="#5A6080" stroke-width="2"/><path d="M6 ${cy - 14} L-2 ${cy + 6}" stroke="#5A6080" stroke-width="3"/>`;
    chasis += `<path d="M152 ${cy + 1} V18 Q152 12 158 12 H184 L202 30 Q214 32 214 40 V${cy + 1} H${196 + r + 2.6} A${r + 2.6} ${r + 2.6} 0 0 0 ${196 - r - 2.6} ${cy + 1}Z" fill="${color}"${borde(color)}/>`;
    chasis += `<path d="M160 32 V18 H182 L196 32Z" fill="${VIDRIO}"/>`;
    chasis += `<rect x="208" y="36" width="5" height="4" rx="1.5" fill="#FFF3B8"/><rect x="152" y="6" width="14" height="4" rx="2" fill="#FFA65D"/><path d="M152 ${cy - 4} H214" stroke="${osc}" stroke-width="3"/>`;
    return `<svg class="sv-fig sv-vehiculo sv-grua" viewBox="0 0 ${W} ${HG}" aria-hidden="true"><g class="sv-chasis">${chasis}</g>${vivoRueda(30, cy, r)}${vivoRueda(64, cy, r)}${vivoRueda(196, cy, r)}</svg>`;
  }
  const d = TIPOS[tipo] || TIPOS['sedán'];
  const {W, cinto, techo, cab0, cab1, inclT, inclD, ruedas, r, frente, cola, paneles, caja} = d;
  const cy = PISO - r, base = cy + 1.5;
  const [rw, fw] = ruedas, ra = r + 2.6;
  const fondo = `L${W - 3} ${base - 4} Q${W - 3} ${base} ${W - 8} ${base} H${fw + ra} A${ra} ${ra} 0 0 0 ${fw - ra} ${base} H${rw + ra} A${ra} ${ra} 0 0 0 ${rw - ra} ${base} H10 Q6 ${base} 6 ${base - 4}`;
  const cuerpo = caja
    ? `M6 ${base - 4} V${cinto + 3} Q6 ${cinto} 9 ${cinto} H${cab0 - 2} V${cinto - 1} L${cab0} ${techo + 3} Q${cab0} ${techo} ${cab0 + 4} ${techo} Q${(cab0 + cab1) / 2} ${techo - 1.6} ${cab1 - inclD - 3} ${techo} Q${cab1 - inclD + 1} ${techo} ${cab1 - inclD + 3} ${techo + 3} Q${cab1 + 2} ${cinto - .5} ${cab1 + 6} ${cinto} L${W - frente} ${cinto + 2.2} Q${W - 3} ${cinto + 3} ${W - 3} ${cinto + 10} ${fondo} Z`
    : `M6 ${base - 4} V${cinto + 6} Q6 ${cinto + .5} ${6 + cola} ${cinto} H${cab0} L${cab0 + inclT - 3} ${techo + 2} Q${cab0 + inclT} ${techo} ${cab0 + inclT + 4} ${techo} Q${(cab0 + cab1) / 2} ${techo - 1.6} ${cab1 - inclD - 3} ${techo} Q${cab1 - inclD + 1} ${techo} ${cab1 - inclD + 3} ${techo + 3} Q${cab1 + 2} ${cinto - .5} ${cab1 + 6} ${cinto} L${W - frente} ${cinto + 2.2} Q${W - 3} ${cinto + 3} ${W - 3} ${cinto + 10} ${fondo} Z`;
  const vy = techo + 3, vb = cinto - 1.5;
  const x0 = caja ? cab0 + 2.5 : cab0 + inclT * .3 + 3, x0t = caja ? cab0 + 3 : cab0 + inclT + 2;
  const x1t = cab1 - inclD - 1, x1 = cab1 - 3.5;
  const vidrio = `M${x0} ${vb} L${x0t} ${vy} H${x1t} L${x1} ${vb} Z`;
  const n = paneles, paso = (x1t - x0t) / n;
  let chasis = `<path d="${cuerpo}" fill="${color}"${borde(color)}/>`;
  chasis += `<path d="M6 ${base - 5} H${W - 4} V${base} H${fw + ra} A${ra} ${ra} 0 0 0 ${fw - ra} ${base} H${rw + ra} A${ra} ${ra} 0 0 0 ${rw - ra} ${base} H6Z" fill="${osc}" opacity=".55"/>`;
  chasis += `<path d="${vidrio}" fill="${VIDRIO}"/>`;
  for (let i = 1; i < n; i++) { const x = x0t + paso * i; chasis += `<path d="M${x} ${vy - 1} V${vb + 1}" stroke="${color}" stroke-width="3.2"/>`; }
  chasis += `<path d="${vidrio}" fill="none" stroke="${color}" stroke-width="1.4"/>`;
  const puerta = caja ? (cab0 + cab1) / 2 - 4 : x0t + paso * Math.min(1, n - 1);
  chasis += `<path d="M${puerta} ${cinto + 1} V${base - 6}" stroke="${osc}" stroke-width="1"/>`;
  chasis += `<rect x="${puerta + 4}" y="${cinto + 4}" width="6" height="1.8" rx=".9" fill="${osc}"/>`;
  chasis += `<rect x="${W - 9}" y="${cinto + 3.5}" width="5" height="4" rx="1.6" fill="#FFF3B8"/><rect x="6" y="${cinto + 3}" width="3.4" height="5" rx="1.4" fill="#FF7768"/>`;
  chasis += `<path d="M${cab1 - 2} ${cinto - 2} h5 v3 h-4z" fill="${osc}"/>`;
  if (caja) chasis += `<path d="M8 ${cinto + 1} H${cab0 - 4}" stroke="${osc}" stroke-width="1.4"/>`;
  return `<svg class="sv-fig sv-vehiculo" viewBox="0 0 ${W} ${H}" aria-hidden="true"><g class="sv-chasis">${chasis}</g>${vivoRueda(rw, cy, r)}${vivoRueda(fw, cy, r)}</svg>`;
}

window.Fig = {persona, mascota, vehiculo, cabeza, icono, PCOL, camisa, vivoPersona, vivoMascota, vivoVehiculo};
})();
