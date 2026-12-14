{
const M = window.Motor, S = M.S, F = M.F;
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
const guardarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const leerLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const BORRADOR = 'sura-v2-borrador', BIBLIO = 'sura-v2-biblioteca';

/* ---------- textos de la frase ---------- */
const FONDO_ART = {calle:'una calle de barrio',avenida:'una avenida urbana',aerea:'una ciudad vista desde arriba',rural:'una carretera rural',playa:'la playa',atardecer:'la naturaleza al atardecer',contrapicado:'unas fachadas vistas desde abajo',marco:'una vista desde un balcón',interior:'un interior',cabina:'el interior de un carro, visto desde el asiento de atrás',frente:'una carretera, con el carro de frente',parabrisas:'un carro visto de frente y de cerca'};
const CIELO_T = {dia:'de día',atardecer:'al atardecer',blanco:'con el cielo fundido a blanco',noche:'de noche'};
const FAM_T = {spot:'una ilustración suelta',vineta:'una escena en viñeta',banner:'un banner completo'};
const TXT_T = {'':'sin texto','mitad izquierda':'a la izquierda','parte superior':'arriba','mitad derecha':'a la derecha'};
const LIB_T = {'en la mitad izquierda':'a la izquierda','en el centro':'al centro','en la mitad derecha':'a la derecha'};
const TOMAS = {
  '':  ['según la escena', 'ChatGPT elige la distancia.', ''],
  gpg: ['gran plano general', 'El lugar manda; las personas se ven pequeñas.', 'GRAN PLANO GENERAL: cámara lejos; el lugar es el protagonista y las personas ocupan solo entre el 10 y el 20 % de la altura de la imagen, de cuerpo entero.'],
  pg:  ['plano general', 'Cuerpo entero, con su entorno alrededor.', 'PLANO GENERAL: personas de cuerpo entero ocupando entre el 30 y el 45 % de la altura, con su entorno visible alrededor.'],
  pa:  ['plano americano', 'De las rodillas para arriba.', 'PLANO AMERICANO: personas cortadas a la altura de las rodillas por el borde inferior, ocupando cerca del 70 % de la altura; el fondo se ve detrás.'],
  pm:  ['plano medio', 'De la cintura para arriba.', 'PLANO MEDIO: personas de la cintura para arriba, cortadas por el borde inferior, ocupando entre el 60 y el 80 % de la altura; el fondo se ve detrás, más simple.'],
  pp:  ['primer plano', 'Cara y hombros, muy cerca.', 'PRIMER PLANO: cara y hombros de la persona principal, ocupando gran parte de la altura; el fondo se reduce a pocas formas planas y simples.'],
  pd:  ['plano detalle', 'Manos u objeto, muy de cerca.', 'PLANO DETALLE: muy de cerca sobre las manos o el objeto de la acción; las personas no se ven completas.']
};
const CORTA = /^(pa|pm|pp|pd|c_ras|c_hombro|c_capas|c_mascota|c_angular|c_retrovisor)$/;
/* Tomas creativas: ángulos y encuadres que rompen la toma de siempre (se guardan en F.crea, aparte de la distancia en F.toma) */
const CREATIVAS = {
  c_contra:  ['desde abajo', 'La cámara mira hacia arriba: se ven imponentes contra el cielo.', 'CONTRAPICADO: la cámara está baja, a la altura de las rodillas, mirando hacia arriba; las personas y el vehículo se ven grandes contra un cielo amplio que ocupa buena parte del cuadro y el horizonte queda muy bajo. Proporciones reales, sin deformar.'],
  c_picado:  ['desde arriba', 'Cámara alta: se ve el piso y el recorrido.', 'PICADO: la cámara está alta, como desde un segundo piso, mirando en diagonal hacia abajo; se ve mucho piso alrededor (calle, arena o pasto) y las personas de cuerpo entero, un poco escorzadas; casi no se ve el cielo.'],
  c_cenital: ['cenital', 'Totalmente desde arriba, muy gráfica.', 'CENITAL: la cámara está justo encima y mira recto hacia abajo; se ven techos, cabezas y hombros, y el piso es un plano de color con formas gráficas (líneas de la calle, olas, caminos); sin cielo ni horizonte. Sombras planas y cortas.'],
  c_ras:     ['a ras del suelo', 'Cámara pegada al piso; lo cercano se ve enorme.', 'A RAS DEL SUELO: la cámara está casi en el piso; en primer plano, grandes y cortados por el borde inferior, pasto, arena, una llanta o unos zapatos; la acción se ve detrás, más pequeña. Todo en color plano, sin desenfoque.'],
  c_hombro:  ['por encima del hombro', 'Vemos lo que mira una persona, desde detrás.', 'POR ENCIMA DEL HOMBRO: en primer plano, de espaldas y cortados por el borde, la cabeza y el hombro de una de las personas; más allá, en plano medio, lo que está mirando (la otra persona, el vehículo o el lugar).'],
  c_marco:   ['a través de un marco', 'Una ventana, puerta o follaje enmarca la escena.', 'A TRAVÉS DE UN MARCO: un elemento plano y más oscuro en primer plano (marco de ventana, puerta, arco o follaje del banco) rodea la escena por dos o más bordes; la acción se ve a través de él, más clara. El marco no tapa ninguna cara.'],
  c_aire:    ['pequeño con mucho aire', 'Personas en un tercio y mucho espacio libre.', 'MUCHO AIRE: las personas y el vehículo son pequeños (10 a 15 % de la altura) y van en un tercio del cuadro; el resto es un fondo amplio y sencillo (cielo, mar o campo) que da calma.'],
  c_capas:   ['objeto en primer plano', 'Un objeto grande adelante y la acción detrás.', 'CAPAS: en primer plano, grande y cortado por un borde lateral, un objeto que cuenta la historia (una maleta, una planta, un casco o la casa de la mascota); la acción ocurre detrás, en plano general. El objeto no tapa ninguna cara.'],
  c_friso:   ['de perfil, tipo friso', 'Escena vista de lado, como una franja.', 'FRISO LATERAL: vista completamente de perfil, sin perspectiva fuerte; personas y vehículo alineados sobre la misma línea de piso, como una franja horizontal, con el fondo en capas planas paralelas.'],
  c_mascota: ['a la altura de la mascota', 'La cámara baja a los ojos del perro o el gato.', 'PUNTO DE VISTA DE LA MASCOTA: la cámara está a la altura de los ojos de la mascota; ella se ve grande en primer plano y las personas se ven desde abajo, completas o cortadas a la altura del pecho.'],
  c_ojopez:     ['ojo de pez', 'Todo curvo y envolvente, como un lente redondo.', 'OJO DE PEZ: lente muy gran angular; el horizonte y las líneas rectas (calle, casas, postes) se curvan como una burbuja alrededor del centro, y lo que está en el centro (la acción) se ve más grande. La curva va en el dibujo, con color plano y línea fina, sin efectos de lente, brillos ni viñeta oscura. Las personas mantienen proporciones adultas aunque estén cerca del centro.'],
  c_velocidad:  ['velocidad', 'Líneas de movimiento: todo se ve rápido.', 'VELOCIDAD: la escena transmite movimiento rápido; detrás del vehículo o de las personas, líneas finas azul marino horizontales y paralelas (líneas de velocidad), el fondo se alarga en franjas planas de color, y el pelo, la ropa y las hojas se mueven en la misma dirección. Nada borroso ni con desenfoque: el movimiento se dibuja con líneas y formas planas. El sujeto mira hacia el espacio libre del cuadro.'],
  c_inclinada:  ['inclinada', 'El cuadro va ladeado: más energía y dinamismo.', 'TOMA INCLINADA: el horizonte y todo el cuadro van inclinados unos 12 grados (plano holandés), lo que da energía y movimiento; personas y vehículo siguen apoyados en su piso inclinado, sin caerse ni deformarse.'],
  c_angular:    ['gran angular cercano', 'Muy cerca y amplio: lo de adelante se ve enorme.', 'GRAN ANGULAR CERCANO: cámara muy cerca de la acción con un lente amplio; lo más cercano (una mano, la trompa del carro, la cara de la mascota) se ve grande y lo de atrás se aleja rápido, con líneas de fuga muy marcadas. Proporciones creíbles, sin caricatura.'],
  c_forzada:    ['perspectiva forzada', 'Juego de tamaños: algo cercano parece gigante.', 'PERSPECTIVA FORZADA: un juego visual de escala; algo pequeño y muy cerca de la cámara (una llave, un casco, un carro de juguete, una mano) parece del mismo tamaño que las personas o el vehículo que están lejos, como si interactuaran. Todo en el mismo estilo plano del banco.'],
  c_retrovisor: ['en el espejo retrovisor', 'La escena se ve dentro del espejo del carro.', 'EN EL ESPEJO RETROVISOR: en primer plano, grande y cortado por los bordes, el espejo lateral del carro; dentro del espejo, en un recorte limpio y en color plano (sin reflejos ni brillos), se ve la acción o las personas. Fuera del espejo, el fondo sencillo y más claro.'],
  c_planeta:    ['planeta pequeño', 'El piso se vuelve un mundo redondo.', 'PLANETA PEQUEÑO: el piso se curva hasta formar un pequeño planeta redondo visto desde arriba, con casas, árboles y caminos alrededor del borde; las personas y el vehículo van sobre él, de pie y a escala con su mundo; el cielo rodea todo. Ilustración plana del banco, sin fotografía.'],
  c_isometrica: ['isométrica', 'Vista en diagonal desde arriba, como una maqueta.', 'ISOMÉTRICA: vista en diagonal desde arriba, sin punto de fuga (líneas paralelas a 30 grados), como una maqueta o un diorama recortado; se ve el piso, el vehículo y las personas pequeños, con el escenario cortado en un bloque limpio.'],
  c_contraluz:  ['contraluz', 'Siluetas oscuras contra un cielo brillante.', 'CONTRALUZ: el sol bajo detrás de la acción; personas, vehículo y árboles casi como siluetas planas de color índigo o azul marino, con muy pocos detalles internos, contra un cielo amplio en degradado cálido; sombras largas hacia la cámara. Sin halos ni destellos.'],
  c_radial:     ['zoom radial', 'Líneas que salen del centro: foco total en la acción.', 'ZOOM RADIAL: líneas finas azul marino y franjas planas salen desde el centro hacia los bordes, como un estallido, y llevan la mirada a la acción, que está nítida en el centro. Nada borroso: el efecto se dibuja con líneas y color plano.']
};
Object.assign(TOMAS, CREATIVAS);
// ── Luz y sombra: integra las figuras con la luz del ambiente, siempre en formas planas ──
const LUZ = {
  '':        ['plana, como el banco', 'Color plano con una sombra suave bajo los pies. Lo más fiel al banco.'],
  integrada: ['integrada al ambiente', 'Sombras proyectadas y un lado con luz, según el cielo y el lugar.'],
  marcada:   ['con contraste', 'Sol fuerte: sombras largas y planos de sombra más marcados.']
};
const distTm = () => S.fam === 'spot' || CREATIVAS[F.toma] ? '' : (F.toma || '');
const creaTm = () => S.fam === 'spot' ? '' : (CREATIVAS[F.crea] ? F.crea : CREATIVAS[F.toma] ? F.toma : '');
const tomaTxt = () => { const d = distTm(), c = creaTm(); return c ? (d ? TOMAS[d][0] + ', ' + TOMAS[c][0] : TOMAS[c][0]) : TOMAS[d][0]; };
const creativasDisp = () => Object.keys(CREATIVAS).filter(k => (k !== 'c_mascota' || (S.pz.p && S.pets.length)) && (k !== 'c_retrovisor' || S.pz.v));
function creaIco(k) {
  const fig = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${2.6 * s}" fill="currentColor"/><path d="M${x - 2.4 * s} ${y + 12 * s} V${y + 4 * s} H${x + 2.4 * s} V${y + 12 * s}" fill="currentColor"/>`;
  const marco = '<rect x="2" y="2" width="40" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/>';
  const d = {
    c_contra:  `<path d="M6 26 L22 8 L38 26" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>${fig(17, 9, 1.25)}${fig(27, 11, 1.1)}`,
    c_picado:  `<path d="M6 8 L22 24 L38 8" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>${fig(17, 11, .8)}${fig(25, 12, .75)}`,
    c_cenital: `<circle cx="16" cy="15" r="4" fill="currentColor"/><circle cx="16" cy="15" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="29" cy="15" r="4" fill="currentColor"/><circle cx="29" cy="15" r="7" fill="none" stroke="currentColor" stroke-width="1.4"/>`,
    c_ras:     `${fig(30, 8, .6)}<path d="M2 28 q4 -12 6 0 q3 -10 6 0 q3 -14 6 0" fill="currentColor"/>`,
    c_hombro:  `${fig(30, 9, .75)}<circle cx="11" cy="16" r="6" fill="currentColor"/><path d="M2 28 Q4 20 11 21 Q18 20 20 28Z" fill="currentColor"/>`,
    c_marco:   `<path d="M2 2 H42 V28 H2Z M9 7 V24 H35 V7Z" fill="currentColor" fill-rule="evenodd" opacity=".55"/>${fig(22, 11, .7)}`,
    c_aire:    `<path d="M2 22 H42" stroke="currentColor" stroke-width="1"/>${fig(34, 15, .45)}`,
    c_capas:   `<rect x="2" y="9" width="11" height="19" rx="2" fill="currentColor" opacity=".55"/>${fig(26, 10, .8)}`,
    c_friso:   `<path d="M2 23 H42" stroke="currentColor" stroke-width="1.4"/>${fig(10, 11, .7)}${fig(17, 11, .7)}<rect x="23" y="14" width="15" height="7" rx="2" fill="currentColor"/>`,
    c_mascota: `<ellipse cx="14" cy="21" rx="9" ry="5" fill="currentColor"/><circle cx="22" cy="16" r="4" fill="currentColor"/>${fig(33, 5, .7)}`,
    c_ojopez:     `<path d="M3 20 Q22 4 41 20" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M8 28 Q22 16 36 28" fill="none" stroke="currentColor" stroke-width="1"/>${fig(22, 9, .8)}`,
    c_velocidad:  `<path d="M4 10 H14 M2 15 H16 M5 20 H15" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><rect x="19" y="12" width="19" height="8" rx="3" fill="currentColor"/><circle cx="23" cy="22" r="2.4" fill="currentColor"/><circle cx="34" cy="22" r="2.4" fill="currentColor"/>`,
    c_inclinada:  `<path d="M3 24 L41 14" stroke="currentColor" stroke-width="1.4"/><g transform="rotate(-14 22 15)">${fig(18, 7, .8)}${fig(26, 7, .8)}</g>`,
    c_angular:    `<path d="M22 14 L2 28 M22 14 L42 28 M22 14 L2 2 M22 14 L42 2" stroke="currentColor" stroke-width=".8" stroke-dasharray="2 2"/><circle cx="12" cy="22" r="6" fill="currentColor"/>${fig(28, 9, .45)}`,
    c_forzada:    `${fig(30, 10, .5)}<circle cx="13" cy="15" r="6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M17 19 L23 25" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
    c_retrovisor: `<rect x="7" y="6" width="30" height="18" rx="9" fill="none" stroke="currentColor" stroke-width="2"/>${fig(22, 9, .55)}`,
    c_planeta:    `<circle cx="22" cy="19" r="8" fill="currentColor"/>${fig(22, 3, .4)}<path d="M12 12 l-3 -3 M32 12 l3 -3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>`,
    c_isometrica: `<path d="M22 6 L38 14 L22 22 L6 14 Z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M6 14 V18 L22 26 L38 18 V14" fill="none" stroke="currentColor" stroke-width="1"/><rect x="18" y="11" width="8" height="5" fill="currentColor"/>`,
    c_contraluz:  `<circle cx="22" cy="18" r="9" fill="none" stroke="currentColor" stroke-width="1"/><path d="M2 22 H42" stroke="currentColor" stroke-width="1"/>${fig(16, 9, .8)}${fig(25, 10, .7)}`,
    c_radial:     `<path d="M22 15 L3 3 M22 15 L41 3 M22 15 L3 27 M22 15 L41 27 M22 15 L2 15 M22 15 L42 15 M22 15 L22 2 M22 15 L22 28" stroke="currentColor" stroke-width=".8"/><circle cx="22" cy="15" r="5" fill="currentColor"/>`
  }[k] || '';
  return `<svg viewBox="0 0 44 30" aria-hidden="true">${marco}${d}</svg>`;
}
const BARBAS = ['sin barba', 'barba de tres días', 'barba corta', 'barba completa', 'bigote', 'candado'];
const PELOS = [['', 'Libre'], 'negro', 'castaño oscuro', 'castaño claro', 'rubio', 'pelirrojo', 'gris', 'teñido de aqua', 'teñido de coral'];
const ACCES = ['gafas de sol', 'gorra', 'sombrero', 'pañoleta en la cabeza', 'aretes', 'collar', 'reloj', 'audífonos de diadema', 'bufanda'];
const ESTILOS_ROPA = [['', 'Libre'], 'casual', 'deportivo', 'elegante', 'de oficina', 'de trabajo', 'playero'];
const conBarba = p => p.gen !== 'mujer' && !/bebé|niño/.test(p.edad);
const ZONA_TXT = {'mitad izquierda': 'el 40 % izquierdo de la imagen (de arriba abajo)', 'mitad derecha': 'el 40 % derecho de la imagen (de arriba abajo)', 'parte superior': 'el 30 % superior de la imagen (de lado a lado)'};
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

/* ---------- estado, historial y borrador ---------- */
const CAMPOS_S = ['prod','fam','modo','entrega','pz','fondo','cielo','n','people','pets','pal','emo'];
const foto = () => JSON.stringify({S: Object.fromEntries(CAMPOS_S.map(k => [k, S[k]])), F: {...F}});
const poner = txt => { const o = JSON.parse(txt); Object.assign(S, JSON.parse(JSON.stringify(o.S))); Object.assign(F, o.F); S.done = {}; };
const hist = [];
function cambio(fn) { hist.push(foto()); if (hist.length > 60) hist.shift(); fn(); sincronizar(); pintar(); }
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
function pintarFrase() {
  const choque = M.choqueTexto(), gente = !!M.avisoGente();
  let h = `Quiero ${ficha('fam', FAM_T[S.fam])} donde ${F.acc.trim() ? ficha('acc', F.acc.trim()) : ficha('acc', 'escribe qué pasa', 'vacia')}. `;
  h += S.fam !== 'spot' ? `Pasa en ${ficha('fondo', FONDO_ART[S.fondo])}, ${ficha('cielo', CIELO_T[S.cielo])}. ` : `Va sobre ${ficha('fondo', 'fondo blanco')}, sin escenario. `;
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
  if (choque) av.push(`<div class="aviso"><span>El texto y la acción quedan del mismo lado. ChatGPT los va a montar uno encima del otro.</span><button data-fix="lado">Mover la acción</button></div>`);
  if (!S.pz.p && !S.pz.v && S.fam !== 'spot' && !F.recurso) av.push(`<div class="aviso"><span>La escena no tiene personas ni vehículo: saldrá solo el lugar.</span><button data-fix="persona">Agregar una persona</button></div>`);
  $('#avisos').innerHTML = av.join('');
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
  spot:'<svg viewBox="0 0 44 30"><rect x="1" y="1" width="42" height="28" rx="4" fill="#fff" stroke="#AEB5DD"/><circle cx="22" cy="10" r="4" fill="#0332C6"/><path d="M17 24v-6c0-3 2-4 5-4s5 1 5 4v6" fill="#28318C"/><ellipse cx="22" cy="25" rx="8" ry="1.6" fill="#80ACFF"/></svg>',
  vineta:'<svg viewBox="0 0 44 30"><rect x="1" y="1" width="42" height="28" rx="4" fill="#fff" stroke="#AEB5DD"/><path d="M9 12c-1-5 5-8 10-6 4-3 11-2 13 2 5 1 6 7 4 10 1 5-4 8-9 7-4 3-11 2-13-1-5 0-8-5-5-12z" fill="#80ACFF"/><path d="M8 20q14-6 28 0" fill="none" stroke="#28318C" stroke-width="2"/></svg>',
  banner:'<svg viewBox="0 0 44 30"><rect x="1" y="1" width="42" height="28" rx="4" fill="#80ACFF"/><path d="M1 20h42v5a4 4 0 0 1-4 4H5a4 4 0 0 1-4-4z" fill="#28318C"/><rect x="28" y="9" width="8" height="11" fill="#F5F6DD"/><path d="m27 9 5-4 5 4" fill="#FF7768"/></svg>'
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
function pintarLienzo() {
  const [w, h] = AR[F.fmt];
  const L = $('#lienzo');
  L.style.aspectRatio = `${w}/${h}`;
  L.style.maxWidth = h > w ? `calc(52vh * ${w / h})` : '';
  let fondo = '';
  const opBoceto = {n: (S.pz.p ? S.n : 0) + S.pets.length, ar: w / h, maletas: /maletas/.test(F.vestado || '')};
  if (S.fam === 'banner') fondo = `<div class="boceto-c">${FondosWire.svg(S.fondo, opBoceto)}</div>`;
  if (S.fam === 'vineta') fondo = `<div class="mancha">${FondosWire.svg(S.fondo, opBoceto)}</div>`;
  if (S.fam === 'spot') fondo = '<div class="piso-spot"></div>';
  fondo = '<div class="reticula-bp"></div>' + fondo;
  const zt = F.texto ? `<div class="zona-txt" style="${ZONA[F.texto]}"><b>Texto aquí</b><i></i><i></i><i></i></div>` : '';
  const lista = [];
  const cab = /^(cabina|frente|parabrisas)$/.test(S.fondo) && S.fam !== 'spot';  // dentro del carro: las personas ya van en el boceto
  if (S.pz.v && !cab) lista.push({...figVeh(), ir: 'veh', nom: F.vtipo});
  if (S.pz.p && !cab) {
    S.people.forEach((p, i) => { if (p.en !== 'v') lista.push({...Fig.persona(p, '', pielHex(p.piel)), ir: 'p' + i, nom: 'persona ' + (i + 1)}); });
    S.pets.forEach((m, i) => lista.push({...Fig.mascota(m), ir: 'm' + i, nom: m.tipo}));
  }
  const g = grupo(lista);
  // alto del grupo en % del lienzo, limitado para que quepa a lo ancho (máx. 86 %)
  const tm = distTm(), cr = creaTm();
  const TAM = {c_planeta: [26, 0], c_isometrica: [26, 0], c_angular: [70, .1], c_aire: [14, 0], c_contra: [62, 0], c_ras: [34, 0], c_hombro: [80, .2], c_mascota: [60, 0], gpg: [20, 0], pa: [72, .26], pm: [92, .48], pp: [210, .8], pd: [260, .72]};
  const tz = TAM[tm] ? tm : TAM[cr] ? cr : '', corta = CORTA.test(tm) || CORTA.test(cr);
  let alto = tz ? TAM[tz][0] : (S.fam === 'spot' ? 52 : 44);
  const anchoPct = a => g.ancho * a * h / w;
  if (!corta && anchoPct(alto) > 86) alto = 86 * w / (g.ancho * h);
  const medio = anchoPct(alto) / 2;
  const x = corta ? POS[F.libre] : Math.min(100 - medio - 4, Math.max(medio + 4, POS[F.libre]));
  const abajo = tz && TAM[tz][1] ? `bottom:${-(alto * TAM[tz][1]).toFixed(1)}%;` : '';
  const acc = g.html ? `<div class="accion" style="left:${x}%;height:${alto}%;${abajo}">${g.html}</div>` : '';
  // la toma creativa y la luz también se ven en el tablero
  const lz = S.fam === 'spot' ? '' : (F.luz || '');
  const izqLuz = /izquierda/.test(F.libre || '');
  const sombra = (F.luz || '') && g.html ? `<div class="accion sombra-luz ${izqLuz ? 'a-izq' : 'a-der'}${F.luz === 'marcada' ? ' fuerte' : ''}${S.cielo === 'atardecer' || cr === 'c_contraluz' ? ' larga' : ''}" aria-hidden="true" style="left:${x}%;height:${alto}%;${abajo}">${g.html.replace(/ data-ir="[^"]*"/g, '').replace(/ (role|tabindex|aria-label)="[^"]*"/g, '').replace(/class="fg/g, 'class="fg-sombra')}</div>` : '';
  const sol = lz ? `<span class="sol-bp ${cr === 'c_contraluz' ? 'detras' : izqLuz ? 'der' : 'izq'}${S.cielo === 'noche' ? ' luna' : ''}" aria-hidden="true"></span>` : '';
  const ef = cr ? efectoToma(cr, x) : '';
  L.innerHTML = `<div class="escena t-${cr || 'normal'}">${fondo}${ef.atras || ''}${sol}${sombra}${acc}${ef.frente || ''}</div>` + zt + `<span class="fmtTag">${esc(M.FMTN[F.fmt])}</span>`;
  L.setAttribute('aria-label', `Vista previa: ${FAM_T[S.fam]}, ${M.FMTN[F.fmt]}`);
  // en las vistas del carro las personas son parte del boceto: cada cabeza se puede tocar
  if (cab) {
    const np = S.pz.p ? S.n : 0;
    L.querySelectorAll('.boceto .cabeza').forEach(g => {
      const i = +g.dataset.i, ir = i < np ? 'p' + i : (i - np < S.pets.length ? 'm' + (i - np) : '');
      if (!ir) return g.remove();
      g.classList.add('fg'); g.dataset.ir = ir;
      g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', ir[0] === 'p' ? 'Persona ' + (i + 1) + ': tocar para editar o quitar' : S.pets[i - np].tipo + ': tocar para editar o quitar');
    });
  }
  if (typeof marcarSel === 'function' && selPz) requestAnimationFrame(marcarSel);
  const fo = M.FONDOS[S.fondo];
  $('#pie').textContent = S.fam === 'spot'
    ? 'Ilustración suelta: personas u objetos sobre blanco, sin fondo.'
    : `Boceto del lugar: ${fo.n.toLowerCase()}.`;
}

/* ---------- pasos para ChatGPT ---------- */
let pasoVisto = null;
function pintarPasos() {
  const pasos = M.pasos();
  const caja = $('#pasos');
  if (!pasos.length) { caja.innerHTML = '<div class="paso"><p>Agrega personas, un fondo o un vehículo para armar el prompt.</p></div>'; return; }
  const uno = pasos.length === 1;
  caja.className = uno ? '' : 'pasos';
  const ICO_COPIAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
  const despues = `<div class="e-acciones"><button class="btn linea" data-check>Copiar check</button>${S.fam !== 'spot' ? '<button class="btn linea" data-grano>Copiar arreglo de grano</button>' : ''}</div>
        <p class="e-nota">Pega <b>check</b> en el mismo chat para que revise la imagen: no puede hacerlo en el mismo mensaje en que dibuja.${S.fam !== 'spot' ? ' Si salió lisa o con grano en las personas, pega el arreglo de grano.' : ''}</p>`;
  if (uno) {
    const p = pasos[0];
    caja.innerHTML = `
    <div class="paso entrega ${S.done[p.id] ? 'hecho' : ''}">
      <h3>Tu prompt está listo</h3>
      <section class="e-paso">
        <h4>Cópialo y pégalo en un chat nuevo de tu proyecto en ChatGPT</h4>
        <div class="fila">
          <button class="btn prim copiar-grande" data-copiar="0">${ICO_COPIAR}${esc(p.btn)}</button>
          ${p.alt ? `<button class="btn linea" data-alt="0">${esc(p.alt[0])}</button>` : ''}
        </div>
      </section>
      ${p.refs ? `<section class="e-paso e-refs-texto"><h4>Adjunta en el mismo mensaje estas ilustraciones del banco</h4><ul class="refs">${p.refs.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
      <section class="e-paso e-despues">
        <h4>Cuando salga la imagen</h4>
        ${despues}
      </section>
    </div>`;
    if (window.refsBanco) window.refsBanco(caja); // referencias del banco (solo con el kit)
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
      ${p.id === 'inicio' ? '' : `<div class="e-despues-mini">${/^(p|v)$/.test(p.id) ? despues.replace(/<button class="btn linea" data-grano>[^<]*<\/button>/, '').replace(/ Si salió lisa[^<]*/, '') : despues}</div>`}
    </div>`).join('');
  if (window.refsBanco) window.refsBanco(caja); // referencias del banco (solo con el kit local)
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
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 4 4 3-3 6 6"/><path d="M12 2v7m-3-3 3 3 3-3"/></svg>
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
  const caja = $('#revision');
  if (!revi) { caja.innerHTML = `<div class="revi revi-suelta">${zonaSoltar(true)}</div>`; return; }
  const r = revi;
  let h = `<div class="revi"><h3>¿Cómo salió en ChatGPT?</h3>`;
  h += r.foto ? pintarComparacion(r) : zonaSoltar(false);
  if (r.piezas.length > 1) h += `<div class="chips">${r.piezas.map(p => `<button data-pieza="${esc(p)}" aria-pressed="${p === r.pieza}">${esc(p)}</button>`).join('')}</div>`;
  if (r.estado === 'guardado') h += `<p class="nota" style="color:#031163">Guardado. ${F.learnOn ? 'Lo tendremos en cuenta en los próximos prompts.' : ''}</p>`;
  else if (r.estado !== 'mal') h += `<div class="fila" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn prim" data-rev="ok">Salió bien</button><button class="btn linea" data-rev="mal">Hay que corregir</button></div>`;
  else {
    h += `<p class="nota" style="color:#031163">Marca lo que falló. Te armo un prompt corto que corrige solo eso.</p>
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
    $('#revision').scrollIntoView({behavior: 'smooth', block: 'nearest'});
    aviso('Imagen guardada en Mis ilustraciones');
  } catch (e) { aviso('No se pudo leer la imagen.'); }
  finally { URL.revokeObjectURL(url); }
}

/* ---------- prompt completo ---------- */
function pintarPrompt() {
  const caja = $('#prompt');
  if (caja.hidden) return;
  const pasos = M.pasos();
  if (!pasos.length) { caja.innerHTML = ''; return; }
  const i = pasos.findIndex(p => p.k) ;
  const sel = Math.min(pasoVisto ?? i, pasos.length - 1);
  const txt = M.promptDe(pasos[sel]);
  const tabs = pasos.length > 1 ? `<div class="chips" style="padding:6px">${pasos.map((p, j) => `<button data-verpaso="${j}" aria-pressed="${j === sel}">${j + 1}</button>`).join('')}</div>` : '';
  caja.innerHTML = tabs + M.grupos(txt).map(b => { const g = M.GRP[b.g] || {n: '', c: '#AEB5DD'}; return `<div class="bloque" style="--c:${g.c}"><b>${esc(g.n)}</b><pre>${esc(b.t)}</pre></div>`; }).join('');
}

/* ---------- afinar ---------- */
const opt = (lista, val) => lista.map(o => { const [v, t] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(cap(t))}</option>`; }).join('');
const sel = (lbl, path, lista, val) => `<label class="campo">${lbl}<select data-path="${path}">${opt(lista, val)}</select></label>`;
const txt = (lbl, path, val, ph = '') => `<label class="campo">${lbl}<input data-path="${path}" value="${esc(val)}" placeholder="${esc(ph)}"></label>`;
let abiertos = new Set();
const opcion = o => Array.isArray(o) ? o : [o, o];
const seg = (lbl, path, lista, val) => `<div class="campo"><span class="lbl" aria-hidden="true">${lbl}</span><div class="seg" role="group" aria-label="${esc(lbl)}">${lista.map(o => { const [v, t] = opcion(o); return `<button type="button" data-path="${path}" data-v="${esc(v)}" aria-pressed="${v === val}">${esc(cap(t))}</button>`; }).join('')}</div></div>`;
const chs = (lbl, path, lista, val) => `<div class="campo"><span class="lbl" aria-hidden="true">${lbl}</span><div class="chips" role="group" aria-label="${esc(lbl)}">${lista.map(o => { const [v, t] = opcion(o); return `<button type="button" data-path="${path}" data-v="${esc(v)}" aria-pressed="${v === val}">${esc(cap(t))}</button>`; }).join('')}</div></div>`;
const PLACA = {co: ['KMP 482', 'Colombia, amarilla'], cl: ['HJKL·52', 'Chile, blanca']};
function pintarAfinar() {
  const det = (id, tit, res, cuerpo, mini = '') => `<details data-id="${id}" ${abiertos.has(id) ? 'open' : ''}><summary>${tit}<em>${mini}<span>${esc(res)}</span></em></summary><div class="cuerpo">${cuerpo}</div></details>`;
  let h = '';
  if (S.pz.p) {
    const pers = S.people.map((p, i) => `<div class="tarjeta ficha-v" id="t-p${i}">
      <div class="visor"><div class="vfig" aria-hidden="true">${Fig.persona(p, '', pielHex(p.piel)).svg}</div><span>P${i + 1}</span></div>
      <div class="datos"><h3>Persona ${i + 1}<small>${esc(p.gen === 'no especificado' ? 'persona' : p.gen)}, ${esc(p.edad)}</small></h3>
        ${seg('Género', `p.${i}.gen`, M.GEN, p.gen)}
        ${seg('Edad', `p.${i}.edad`, M.EDAD, p.edad)}
        <div class="campo"><span class="lbl">Piel</span><div class="piel">${M.PIEL.map(([n, c]) => `<button style="background:${c}" data-piel="${i}" data-v="${n}" aria-pressed="${p.piel === n}" title="${n}" aria-label="Piel ${n}"></button>`).join('')}</div></div>
        ${seg('Complexión', `p.${i}.cuerpo`, M.CUERPO, p.cuerpo)}
        ${chs('Cabello', `p.${i}.cab`, M.CAB, p.cab)}
        ${chs('Color de cabello', `p.${i}.pelo`, PELOS, p.pelo || '')}
        ${conBarba(p) ? chs('Barba', `p.${i}.barba`, BARBAS, p.barba || 'sin barba') : ''}
        <div class="campo"><span class="lbl" aria-hidden="true">Accesorios</span><div class="chips" role="group" aria-label="Accesorios (puedes elegir varios)">${ACCES.map(a => `<button type="button" data-accp="${i}" data-v="${esc(a)}" aria-pressed="${(p.acc || []).includes(a)}">${esc(cap(a))}</button>`).join('')}</div></div>
        ${chs('Estilo de ropa', `p.${i}.estilo`, ESTILOS_ROPA, p.estilo || '')}
        ${chs('Emoción', `p.${i}.emo`, ['según la escena', ...M.EMO], p.emo)}
        ${chs('Inclusión', `p.${i}.incl`, M.INCL, p.incl)}
        ${S.pz.v ? seg('Dónde está', `p.${i}.en`, [['', 'Según la acción'], ['v', /moto/.test(F.vtipo) ? 'En la moto' : 'Dentro del vehículo'], ['fuera', 'Afuera']], p.en || '') : ''}
        ${txt('Ropa (opcional)', `p.${i}.ropa`, p.ropa, 'chaqueta coral, gorra')}
      </div></div>`).join('');
    const pets = S.pets.map((m, i) => `<div class="tarjeta ficha-v" id="t-m${i}">
      <div class="visor bajo"><div class="vfig" aria-hidden="true">${Fig.mascota(m).svg}</div><span>${esc(cap(m.tipo))}</span></div>
      <div class="datos"><h3>Mascota ${i + 1}<button class="x" data-quitarpet="${i}" aria-label="Quitar mascota">×</button></h3>
        ${seg('Animal', `m.${i}.tipo`, M.PTIPO, m.tipo)}
        ${seg('Tamaño', `m.${i}.tam`, M.PTAM, m.tam)}
        <div class="campo"><span class="lbl">Color</span><div class="piel">${M.PCOL.map(c => `<button style="background:${Fig.PCOL[c] || '#ccc'}" data-path="m.${i}.col" data-v="${esc(c)}" aria-pressed="${m.col === c}" title="${esc(c)}" aria-label="${esc(c)}"></button>`).join('')}</div></div>
        ${chs('Dónde va', `m.${i}.donde`, M.PDONDE, m.donde)}
      </div></div>`).join('');
    const puntos = `<i aria-hidden="true" class="puntos">${S.people.map(p => `<b style="background:${pielHex(p.piel)}"></b>`).join('')}</i>`;
    h += det('gente', 'Personas y mascotas', S.people.map(p => `${p.gen === 'no especificado' ? 'persona' : p.gen} ${p.edad}`).join(', '), pers + pets + `<div><button class="btn linea" data-addpet>+ Agregar mascota</button></div>`, puntos);
  }
  if (S.pz.v) {
    const tipos = `<div class="campo"><span class="lbl">Tipo</span><div class="vtipos">${M.VTIPO.map(v => `<button type="button" data-path="F.vtipo" data-v="${esc(v)}" aria-pressed="${F.vtipo === v}"><span class="vt" aria-hidden="true">${figVeh(v, hexDe(F.vcolor), []).svg}</span>${esc(cap(v))}</button>`).join('')}</div></div>`;
    const colores = `<div class="campo"><span class="lbl">Color</span><div class="piel">${M.VCOL.map(c => `<button style="background:${hexDe(c)}" data-path="F.vcolor" data-v="${esc(c)}" aria-pressed="${F.vcolor === c}" title="${esc(sinHex(c))}" aria-label="${esc(sinHex(c))}"></button>`).join('')}</div></div>`;
    const placas = `<div class="campo"><span class="lbl">Placa</span><div class="placas">${Object.entries(PLACA).map(([k, [n, t]]) => `<button type="button" data-path="F.pais" data-v="${k}" aria-pressed="${F.pais === k}"><span class="placa ${k}">${n}${k === 'cl' ? '<small aria-hidden="true">CHILE</small>' : ''}</span>${t}</button>`).join('')}</div><p class="nota">El prompt inventa la placa con el formato del país. Nunca sale «ABC 123».</p></div>`;
    h += det('veh', 'Vehículo', `${cap(F.vtipo)}, vista ${F.vvista}, placa de ${F.pais === 'co' ? 'Colombia' : 'Chile'}`, `
      <div class="visor ancho" id="t-veh"><div class="vfig" aria-hidden="true">${figVeh().svg}</div><span>${esc(cap(F.vtipo))}</span></div>
      ${tipos}${colores}${seg('Vista', 'F.vvista', M.VVISTA, F.vvista)}${chs('Estado', 'F.vestado', M.VEST, F.vestado)}${placas}`, `<i class="vmini" aria-hidden="true">${figVeh().svg}</i>`);
  }
  h += det('color', 'Colores', `${S.pal.length} colores`, `<p class="nota">La paleta real del banco. Lo ideal son 5 a 7, con azul dominante y uno o dos acentos cálidos.</p>
    <div class="paleta">${M.PAL.map(([n, c]) => `<button class="sw" style="background:${c}" data-pal="${c}" aria-pressed="${S.pal.includes(c)}" title="${n} ${c}" aria-label="${n}"></button>`).join('')}</div>
    <div><button class="btn linea" data-palreset>Volver a la paleta del producto</button></div>`, `<i aria-hidden="true" class="puntos cuad">${S.pal.slice(0, 8).map(c => `<b style="background:${c}"></b>`).join('')}</i>`);
  h += det('acabado', 'Acabado y extras', (F.estilo === 'A' ? 'Limpio y vibrante' : 'Editorial con grano') + (F.recurso ? ', con recurso especial' : ''), `
    <div class="acabados">${M.ESTILOS.map(([v, t]) => `<button type="button" data-path="F.estilo" data-v="${v}" aria-pressed="${F.estilo === v}"><i aria-hidden="true" class="muestra m-${v}"></i><b>${esc(t)}</b><span>${v === 'A' ? 'El principal del banco' : 'Solo cuando se pide'}</span></button>`).join('')}</div>
    ${chs('Recurso especial', 'F.recurso', M.RECURSOS, F.recurso)}
    <div class="rejilla">
    ${S.pz.e ? txt('Lugar exacto', 'F.esc', F.esc, M.FONDOS[S.fondo].lugar) : ''}
    ${S.pz.e ? txt('Un detalle especial', 'F.temporada', F.temporada, 'luces de Navidad, lluvia suave') : ''}
    ${txt('Otros detalles', 'F.extra', F.extra, 'una maleta naranja')}
    ${txt('Nombre del chat', 'F.nombre', F.nombre, M.nombreChat())}</div>`);
  const modos = [['rapido', 'Una imagen con referencias del banco', 'Lo más rápido. Un solo mensaje y adjuntas 2 o 3 ilustraciones del banco.'],
    ['uno', 'Una imagen, sin adjuntar nada', 'Un solo prompt largo con todas las reglas de estilo.'],
    ['tres', 'Piezas por separado y luego unirlas', 'Personajes, fondo y vehículo aparte, y después la escena final con ediciones cortas.'],
    ['pasos', 'Pieza por pieza, un prompt cada una', 'Más control, más pasos.']];
  const nombreModo = modos.find(m => m[0] === S.modo)?.[1] || modos[0][1];
  h += det('modo', 'Cómo trabajar con ChatGPT', nombreModo, `<div class="modos">${modos.map(m => `<button class="modo" data-modo="${m[0]}" aria-pressed="${S.modo === m[0]}"><div><b>${m[1]}</b><span>${m[2]}</span></div></button>`).join('')}</div>
    ${S.modo === 'tres' ? seg('Cómo entrega las piezas', 'S.entrega', [['juntas', 'Todas en un mensaje'], ['galeria', 'Una por mensaje'], ['hoja', 'En una sola hoja']], S.entrega) : ''}
    ${S.modo !== 'rapido' ? `<label class="campo" style="display:flex;gap:8px;align-items:center;color:inherit"><input type="checkbox" data-path="F.refs" ${F.refs ? 'checked' : ''} style="width:auto;min-height:0"> También adjunto ilustraciones del banco</label>` : ''}`);
  $('#afinar').innerHTML = h;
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
    <div class="crea-cab"><h4>Tomas creativas</h4><button type="button" class="crea-azar" data-toma-azar><svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="2.5" width="15" height="15" rx="3.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="7" cy="7" r="1.4" fill="currentColor"/><circle cx="10" cy="10" r="1.4" fill="currentColor"/><circle cx="13" cy="13" r="1.4" fill="currentColor"/></svg>Sorpréndeme</button></div>
    <p class="crea-lee" aria-live="polite">${act ? `<b>${esc(cap(act[0]))}.</b> ${esc(act[1])} Se suma a la distancia de arriba; toca otra vez para quitarla.` : 'Se suma a la distancia de arriba: por ejemplo, plano general en ojo de pez.'}</p>
    ${CREA_GRUPOS.map(([g, ks]) => { const l = ks.filter(k => disp.has(k)); return l.length ? `<div class="crea-grupo" role="group" aria-label="${g}"><h5>${g}</h5><div class="crea-rejilla">${l.map(visor).join('')}</div></div>` : ''; }).join('')}
  </section>`;
}

const op = (attr, val, act, tit, desc = '', ico = '') => `<button class="op" data-${attr}="${esc(val)}" aria-pressed="${act}">${ico}<div><b>${esc(tit)}</b>${desc ? `<span>${esc(desc)}</span>` : ''}</div></button>`;
const ratio = (w, h) => { const k = 26 / Math.max(w, h); return `<svg viewBox="0 0 44 30"><rect x="${22 - w * k / 2}" y="${15 - h * k / 2}" width="${w * k}" height="${h * k}" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>`; };
function contenidoPop(k) {
  switch (k) {
    case 'fam': return `<h4>Tipo de ilustración</h4><div class="ops">${Object.entries(M.FAMD).map(([v, [t, d]]) => op('set-fam', v, S.fam === v, t, d, FAMSVG[v])).join('')}</div>`;
    case 'acc': {
      const ideas = (S.pz.v ? M.ACC_V.map(a => a.replace('{v}', /moto/.test(F.vtipo) ? 'moto' : 'carro')) : M.ACC_N);
      return `<h4>¿Qué pasa en la escena?</h4><textarea id="accTxt" placeholder="una pareja va de paseo en su carro">${esc(F.acc)}</textarea>
        <h4>Ideas</h4><div class="ideas">${ideas.map(a => `<button data-idea="${esc(a)}">${esc(cap(a))}</button>`).join('')}</div>
        <div class="pie-pop"><button class="btn prim" data-listo>Listo</button></div>`;
    }
    case 'fondo': return `<h4>¿Dónde pasa?</h4><div class="fondos"><button data-set-blanco aria-pressed="${S.fam === 'spot'}" title="Personas u objetos sobre blanco, sin piso, cielo ni escenario."><i class="ph ph-blanco"></i><span>Fondo blanco</span></button>${Object.entries(M.FONDOS).map(([v, f]) => `<button data-set-fondo="${v}" aria-pressed="${S.fam !== 'spot' && S.fondo === v}" title="${esc(f.d)}"><i class="ph">${FondosWire.svg(v)}</i><span>${esc(f.n)}</span></button>`).join('')}</div>`;
    case 'cielo': return `<h4>Cielo</h4><div class="ops dos">${Object.entries(M.CIELO).map(([v, c]) => op('set-cielo', v, S.cielo === v, c.n)).join('')}</div>`;
    case 'gente': return `<h4>Personas</h4><div class="conta"><button data-n="-1" aria-label="Una persona menos">−</button><b>${S.pz.p ? S.n : 0}</b><button data-n="1" aria-label="Una persona más">+</button><span class="nota">Exactamente las que aparecen. Ni una más.</span></div>
      ${S.pz.p ? `<div class="fila-fig" aria-hidden="true">${grupo([...S.people.map(p => Fig.persona(p, '', pielHex(p.piel))), ...S.pets.map(m => Fig.mascota(m))]).html}</div>` : ''}
      ${S.pz.p ? `<h4>Mascotas</h4><div class="chips">${M.PTIPO.map(t => `<button data-addpet="${t}">+ ${t}</button>`).join('')}${S.pets.length ? `<button data-quitarpets>Sin mascotas</button>` : ''}</div>` : ''}
      <p class="nota">Edad, piel, cabello y ropa de cada uno están en «Afinar detalles».</p>`;
    case 'veh': return `<h4>Vehículo</h4><div class="ops dos">${op('set-veh', '', !S.pz.v, 'Sin vehículo')}${M.VTIPO.map(v => op('set-veh', v, S.pz.v && F.vtipo === v, cap(v), '', figVeh(v, hexDe(F.vcolor), []).svg)).join('')}</div>
      ${S.pz.v ? `<h4>Color</h4><div class="sws">${M.VCOL.map(c => `<button class="sw" style="background:${hexDe(c)}" data-set-vcolor="${esc(c)}" aria-pressed="${F.vcolor === c}" title="${esc(c)}" aria-label="${esc(sinHex(c))}"></button>`).join('')}</div>` : ''}`;
    case 'emo': return `<h4>¿Qué se siente? Puedes elegir varias</h4><div class="chips">${M.EMO.map(e => `<button data-emo="${e}" aria-pressed="${S.emo.includes(e)}">${e}</button>`).join('')}</div>
      <p class="nota">Las emociones difíciles se dibujan contenidas y con la ayuda en camino.</p>`;
    case 'texto': return `<h4>Espacio para el texto</h4><div class="ops dos">${M.TXT.map(([v, t]) => op('set-texto', v, F.texto === v, t)).join('')}</div>`;
    case 'toma': return `<h4>Distancia</h4><div class="ops">${Object.entries(TOMAS).filter(([v]) => !CREATIVAS[v]).map(([v, [t, d]]) => op('set-toma', v, distTm() === v, cap(t), d, tomaIco(v))).join('')}</div>
      ${creaSeccion()}`;
    case 'luz': return `<h4>Luz y sombra</h4><div class="ops">${Object.entries(LUZ).map(([v, [t, d]]) => op('set-luz', v, (F.luz || '') === v, cap(t), d, luzIco(v))).join('')}</div><p class="nota">Siempre en formas planas, como el banco: nada de brillos, degradados de render ni sombras en la cara.</p>`;
    case 'libre': return `<h4>¿Dónde va la acción?</h4><div class="ops">${M.LIB.map(([v, t]) => op('set-libre', v, F.libre === v, t)).join('')}</div>`;
    case 'fmt': return `<h4>Formato</h4><div class="ops">${Object.entries(M.FMTN).map(([v, t]) => op('set-fmt', v, F.fmt === v, t, '', ratio(...AR[v]))).join('')}</div>`;
  }
  return '';
}
function abrirPop(btn) {
  cerrarPop();
  fichaAbierta = btn.dataset.k;
  btn.setAttribute('aria-expanded', 'true');
  pop.innerHTML = contenidoPop(fichaAbierta);
  pop.hidden = false;
  colocarPop(btn);
  (pop.querySelector('textarea') || pop.querySelector('[aria-pressed=true]') || pop.querySelector('button'))?.focus({preventScroll: true});
}
function colocarPop(btn) {
  if (innerWidth <= 600) return;
  const r = btn.getClientRects()[0] || btn.getBoundingClientRect();
  const w = pop.offsetWidth;
  pop.style.left = Math.max(12, Math.min(scrollX + r.left, scrollX + innerWidth - w - 12)) + 'px';
  pop.style.top = (scrollY + r.bottom + 10) + 'px';
}
function refrescarPop() {
  if (!fichaAbierta) return;
  const b = document.querySelector(`.ficha[data-k="${fichaAbierta}"]`);
  if (!b) return cerrarPop();
  b.setAttribute('aria-expanded', 'true');
  const foco = document.activeElement?.dataset; const clave = foco && Object.keys(foco)[0];
  pop.innerHTML = contenidoPop(fichaAbierta);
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
  pintarFrase(); pintarLienzo(); pintarPasos(); pintarRevision(); pintarPrompt();
  if (conAfinar) pintarAfinar();
  refrescarPop();
  $('#bDeshacer').disabled = !hist.length;
  guardarLS(BORRADOR, foto());
}
let tAviso;
function aviso(t) { const el = $('#toast'); el.textContent = t; el.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => el.classList.remove('ver'), 2400); }

/* ---------- eventos ---------- */
$('#prods').innerHTML = Object.keys(M.PROD).map(p => `<button data-p="${esc(p)}">${esc(p)}</button>`).join('');
$('#prods').addEventListener('click', e => { const b = e.target.closest('button'); if (b) cambio(() => aplicarProducto(b.dataset.p)); });
$('#frase').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.ficha')) { e.preventDefault(); e.target.click(); } });
$('#frase').addEventListener('click', e => { const b = e.target.closest('.ficha'); if (!b) return; if (fichaAbierta === b.dataset.k) cerrarPop(); else abrirPop(b); });
$('#avisos').addEventListener('click', e => {
  const f = e.target.closest('[data-fix]')?.dataset.fix; if (!f) return;
  cambio(() => {
    if (f === 'gente') { S.n = M.contarGente(); S.pz.p = true; }
    if (f === 'lado') F.libre = /izquierda/.test(F.texto) ? 'en la mitad derecha' : /derecha/.test(F.texto) ? 'en la mitad izquierda' : 'en el centro';
    if (f === 'persona') { S.pz.p = true; S.n = Math.max(1, S.n); }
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
document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.ficha') && !e.target.closest('#lienzo')) cerrarPop(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!pop.hidden) cerrarPop(true); else if (!panel.hidden) cerrarPanel(); }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); deshacer(); }
});
addEventListener('resize', () => { if (fichaAbierta) colocarPop(document.querySelector(`.ficha[data-k="${fichaAbierta}"]`)); });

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
  const p = e.target.dataset.path; if (!p || e.target.tagName !== 'INPUT' || e.target.type === 'checkbox') return;
  if (!tInp) hist.push(foto());
  clearTimeout(tInp); tInp = setTimeout(() => { tInp = null; }, 800);
  ponerRuta(p, e.target.value); pintar(false);
});
$('#afinar').addEventListener('toggle', e => { const id = e.target.dataset.id; if (id) e.target.open ? abiertos.add(id) : abiertos.delete(id); }, true);
$('#afinar').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.path && d.v !== undefined) return cambio(() => ponerRuta(d.path, d.v));
  if (d.piel) cambio(() => { S.people[+d.piel].piel = d.v; });
  if (d.accp) cambio(() => { const p = S.people[+d.accp], a = p.acc || []; p.acc = a.includes(d.v) ? a.filter(x => x !== d.v) : [...a, d.v]; });
  if ('addpet' in d) cambio(() => S.pets.push(M.mascota()));
  if (d.quitarpet) cambio(() => S.pets.splice(+d.quitarpet, 1));
  if (d.pal) cambio(() => { S.pal = S.pal.includes(d.pal) ? S.pal.filter(c => c !== d.pal) : [...S.pal, d.pal]; if (!S.pal.length) S.pal = [d.pal]; });
  if ('palreset' in d) cambio(() => { S.pal = [...M.PROD[S.prod].pal]; });
  if (d.modo) cambio(() => { S.modo = d.modo; S.done = {}; pasoVisto = null; });
});

// Pasos y copia
$('#pasos').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const pasos = M.pasos();
  if ('check' in b.dataset) return copiar('check', 'Copiado. Pégalo en el chat cuando salga la imagen.');
  if ('grano' in b.dataset) return copiar(granoArreglo(), 'Copiado. Pégalo en el mismo chat de la imagen.');
  if (b.dataset.alt) { const p = pasos[+b.dataset.alt]; return copiar(p.alt[1](), 'Nombre copiado'); }
  const p = pasos[+b.dataset.copiar]; if (!p) return;
  const texto = M.promptDe(p);
  copiar(texto, pasos.length === 1 ? 'Prompt copiado. Pégalo en ChatGPT.' : `Paso ${+b.dataset.copiar + 1} copiado`);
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

$('#bVer').addEventListener('click', () => { const c = $('#prompt'); c.hidden = !c.hidden; $('#bVer').setAttribute('aria-expanded', !c.hidden); $('#bVer').textContent = c.hidden ? 'Ver el prompt completo' : 'Ocultar el prompt'; pintarPrompt(); });
$('#prompt').addEventListener('click', e => { const b = e.target.closest('[data-verpaso]'); if (b) { pasoVisto = +b.dataset.verpaso; pintarPrompt(); } });

$('#bDeshacer').addEventListener('click', deshacer);
$('#bSorpresa').addEventListener('click', () => cambio(() => {
  const prods = Object.keys(M.PROD).filter(p => p !== S.prod && p !== 'Libre');
  aplicarProducto(prods[Math.floor(Math.random() * prods.length)]);
  M.RAND.escena(); M.RAND.fondo(); M.RAND.personas(); if (S.pz.v) M.RAND.vehiculo();
  revi = null;
}));
$('#bBiblio').addEventListener('click', panelBiblio);
$('#bGpt').addEventListener('click', panelGpt);
$('#marca').addEventListener('click', e => { e.preventDefault(); cambio(() => { S.fam = 'banner'; S.modo = 'rapido'; S.emo = ['alegría']; F.texto = ''; F.libre = 'en el centro'; F.nombre = ''; F.extra = ''; F.temporada = ''; F.recurso = ''; aplicarProducto('Seguro de carro'); revi = null; }); aviso('Escena nueva'); });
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
sincronizar(); contarBiblio(); pintar();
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
  const k = {'': 0, gpg: 1, pg: 2, pa: 3, pm: 4, pp: 5, pd: 6}[v];
  const alto = [0, 8, 16, 22, 28, 40, 40][k], y = 26 - alto;
  return `<svg viewBox="0 0 44 30" aria-hidden="true"><rect x="2" y="2" width="40" height="26" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/>${k ? `<circle cx="22" cy="${y + alto * .12}" r="${alto * .12}" fill="currentColor"/><path d="M${22 - alto * .16} 28 V${y + alto * .3} H${22 + alto * .16} V28" fill="currentColor"/>` : '<path d="M15 15 h14 M22 8 v14" stroke="currentColor" stroke-width="1.6"/>'}</svg>`;
}
function ajustarPrompt(p, t) {
  if (typeof t !== 'string' || !p) return t;
  const id = p.id || '', final = id === 'r' || id === 'u';
  const tm = distTm(), cr = creaTm(), lejos = !CERCA.test(S.fondo);
  const toma = !lejos ? '' : [
    tm ? `TOMA (manda sobre cualquier otra indicación de distancia o de cuerpo entero): ${TOMAS[tm][2]}` : '',
    cr ? `TOMA CREATIVA (${tm ? 'se combina con la distancia de la TOMA; si chocan, manda esta' : 'manda sobre cualquier otra indicación de distancia'}; también manda sobre la perspectiva, el encuadre y "nada cortado"; mantiene el estilo plano del banco): ${TOMAS[cr][2]}` : ''
  ].filter(Boolean).join('\n\n');
  const zona = F.texto && S.fam !== 'spot' ? `ESPACIO PARA TEXTO (obligatorio; revísalo antes de entregar): ${ZONA_TXT[F.texto]} queda como fondo continuo y sencillo (cielo, pared o paisaje lejano con muy poco detalle), sin personas, cabezas, manos, vehículos ni objetos. Toda la acción cabe en el resto del cuadro. Si no cabe, aleja la cámara o achica la escena: nunca invadas esa zona.` : '';
  if (toma && (CORTA.test(tm) || CORTA.test(cr))) t = t.replace(/; nada cortado por el borde/g, '').replace(/, sin cortes:/g, ':').replace(/ nada cortado por el borde\./g, '');
  const extra = [toma, zona].filter(Boolean).join('\n\n');
  if (!extra) return t;
  if (final) return /\nCOMPOSICIÓN/.test(t) ? t.replace(/\nCOMPOSICIÓN/, '\n' + extra + '\n\nCOMPOSICIÓN') : t + '\n\n' + extra;
  if (id === 'f1' && toma) return t + '\n' + toma;
  if ((id === 'e' || id === 'f0') && zona) return t + '\n' + zona;
  return t;
}
/* ---------- pulido final del prompt: sin contradicciones, más corto y con el trazo primero ---------- */
const CERCA = /^(frente|parabrisas|cabina)$/;     // vistas pegadas al carro: no usan la toma
const TRAZO = 'LO MÁS IMPORTANTE · TRAZO: SIN CONTORNO EXTERIOR. Personas, animales, vehículos y objetos se separan del fondo solo por el color, nunca con una línea alrededor de la silueta. La línea fina azul marino #031163, dibujada a mano, va SOLO por dentro: rasgos de la cara, pliegues y costuras de la ropa, puertas, ventanas y rines del vehículo, rizos de las copas. Sin esas líneas interiores la imagen no sirve.';
const REFS = 'REFERENCIA DE ESTILO: si adjunto ilustraciones del banco SURA, son la referencia principal. La imagen debe parecer hecha por el mismo ilustrador (mismo trazo, proporciones, paleta y nivel de detalle), sin copiar sus personajes ni su escena. Nunca un vector genérico de stock.';
const COLOCAR = `CÓMO COLOCAR LOS ELEMENTOS:
- Todo sobre el mismo piso y en la misma perspectiva: pies y llantas tocan el suelo, nada flota; el vehículo sigue las líneas de fuga y va en su carril.
- Escala real: un adulto mide un poco menos que una puerta y la llanta llega a la rodilla. La cámara está a la altura de los ojos: las cabezas de quienes están de pie quedan cerca del horizonte.
- Las personas se miran entre ellas o miran lo que hacen. Si van en el carro, el conductor al volante a la izquierda y todos visibles con el cinturón.
- Lo cercano tapa lo lejano y nada tapa una cara. Sombras planas hacia el mismo lado. Nada pegado al borde.`;
const COLOCAR_SPOT = 'CÓMO COLOCAR LOS ELEMENTOS: escala real entre personas, animales y vehículo; las personas se miran entre ellas o miran lo que hacen; solo una sombra plana de color bajo pies y llantas; mucho aire alrededor y nada cortado.';
const COLOCAR_CERCA = 'CÓMO COLOCAR LOS ELEMENTOS: las caras de los ocupantes son lo principal y nada las tapa; el cinturón cruzado en diagonal en cada uno. Aquí SÍ se permite cortar el carro y a las personas por los bordes.';
function luzIco(v) {
  const sol = '<circle cx="34" cy="8" r="4" fill="currentColor"/>';
  const fig = '<circle cx="16" cy="9" r="3" fill="currentColor"/><rect x="13" y="13" width="6" height="11" rx="2" fill="currentColor"/>';
  const d = v === '' ? '<ellipse cx="16" cy="25" rx="7" ry="1.6" fill="currentColor" opacity=".45"/>'
    : v === 'integrada' ? `${sol}<path d="M13 24 L4 27 L11 27 L19 24Z" fill="currentColor" opacity=".45"/><rect x="16" y="13" width="3" height="11" fill="currentColor" opacity=".45"/>`
    : `${sol}<path d="M13 24 L-1 28 L9 28 L19 24Z" fill="currentColor" opacity=".7"/><rect x="16" y="13" width="3" height="11" fill="currentColor" opacity=".7"/><rect x="24" y="14" width="7" height="10" fill="currentColor" opacity=".7"/>`;
  return `<svg viewBox="0 0 44 30" aria-hidden="true"><path d="M2 24 H42" stroke="currentColor" stroke-width="1"/>${fig}${d}</svg>`;
}
function luzBloque() {
  const nivel = F.luz || '';
  if (!nivel) return '';
  const fuerte = nivel === 'marcada', spot = S.fam === 'spot', fondo = S.fondo, cielo = S.cielo;
  // la luz entra por el lado contrario a la acción, salvo en contraluz
  const lado = /izquierda/.test(F.libre || '') ? 'la derecha' : 'la izquierda', otro = lado === 'la derecha' ? 'la izquierda' : 'la derecha';
  const contraluz = creaTm() === 'c_contraluz';
  let fuente;
  if (spot) fuente = `luz de estudio desde ${lado} y arriba`;
  else if (fondo === 'cabina' || fondo === 'parabrisas') fuente = cielo === 'noche' ? 'la luz de la calle y del tablero entra por el parabrisas' : 'la luz del día entra por el parabrisas y las ventanas';
  else if (fondo === 'interior') fuente = `la luz entra por una ventana a ${lado}`;
  else if (contraluz) fuente = 'el sol está detrás de la acción, frente a la cámara';
  else if (cielo === 'atardecer') fuente = `sol bajo desde ${lado}, cálido`;
  else if (cielo === 'noche') fuente = 'faroles, ventanas encendidas y faros del vehículo';
  else if (cielo === 'blanco') fuente = `luz suave y difusa desde ${lado}`;
  else fuente = `sol alto desde ${lado}`;
  const largo = contraluz ? 'hacia la cámara' : `hacia ${otro}`;
  const sombras = spot
    ? `una sola sombra plana bajo los pies (y bajo las llantas o la mascota), alargada ${largo}${fuerte ? ', bien definida' : ''}; sin piso ni escenario`
    : cielo === 'noche' && !/^(cabina|parabrisas|interior)$/.test(fondo)
      ? `charcos de luz plana en crema o amarillo lima pálido bajo los faroles y delante de los faros; personas y vehículo con su lado iluminado y su sombra plana ${largo}; el resto del ambiente en índigo`
      : `cada persona, mascota, vehículo, árbol y edificio proyecta su sombra plana sobre el piso ${largo}${cielo === 'atardecer' || contraluz || fuerte ? ', larga' : ', corta'}; los edificios y árboles dan sombra plana sobre la calle o el pasto, y si una persona queda dentro de esa sombra, su ropa toma el tono de sombra`;
  const volumen = `en ropa, carrocería, edificios y árboles, el lado que mira a la luz va en su color y el lado contrario lleva un solo plano de sombra con borde limpio${fuerte ? ', más oscuro y con más contraste' : ''}`;
  const borde = cielo === 'atardecer' || contraluz ? ' Un filo cálido plano en coral o crema marca el borde que mira al sol.' : '';
  return `LUZ Y SOMBRA (integra la escena con la luz del ambiente): ${fuente}. Sombras: ${sombras}. Volumen: ${volumen}.${borde} Todo en formas planas de color con borde limpio, como el resto de la ilustración: sombras en lavanda #8089C4 o índigo #28318C con algo de transparencia, nunca negro ni gris; sin degradados de render, desenfoque, brillos, halos ni destellos. Las caras y la piel siguen en un solo color plano, sin sombras. Todas las sombras van hacia el mismo lado.`;
}
function luzPrompt(p, t) {
  if (typeof t !== 'string' || !p || !/^(r|u)$/.test(p.id || '') || !F.luz) return t;
  const b = luzBloque();
  if (!b) return t;
  // lo que hoy dice "solo color plano" ahora deja entrar las sombras planas
  t = t.replace(/carrocería y vidrios en un solo color plano, sin reflejos ni brillos/g, 'carrocería y vidrios en color plano, con un plano de sombra del lado contrario a la luz, sin reflejos ni brillos')
       .replace(/Vidrios, carrocerías y superficies en un solo color plano, sin brillos, reflejos ni destellos\./g, 'Vidrios, carrocerías y superficies en color plano con sus sombras planas (ver LUZ Y SOMBRA), sin brillos, reflejos ni destellos.')
       .replace(/Sin brillos, reflejos, halos ni iluminación cinematográfica\./g, 'Sin brillos, reflejos, halos ni iluminación cinematográfica: la luz y la sombra van solo como formas planas (ver LUZ Y SOMBRA).');
  // el bloque va justo antes de ACABADO (o al final si no hay ACABADO)
  return /\nACABADO:/.test(t) ? t.replace(/\nACABADO:/, `\n${b}\n\nACABADO:`) : t + '\n\n' + b;
}

// GRANO: ChatGPT tiende a dejar los degradados lisos o a poner ruido gris de foto en toda la imagen.
// Este bloque describe el grano real del banco (punteado de dos colores tipo risografía) y dónde va y dónde no.
function granoBloque() {
  if (S.fam === 'spot') return 'GRANO (como en las ilustraciones adjuntas): fondo blanco puro y limpio, sin grano. Solo se permite un punteado fino tipo risografía (stippled grain, puntitos de 1 a 2 px de un color de la paleta) en la sombra del piso y en objetos inertes grandes; nunca en personas, caras, piel, ropa ni animales.';
  const suave = F.estilo === 'A';
  const noche = S.cielo === 'noche', tarde = S.cielo === 'atardecer' || creaTm() === 'c_contraluz';
  const cielo = noche ? 'en el cielo de noche, del azul profundo arriba al azul SURA abajo' : tarde ? 'en el cielo de atardecer, del naranja arriba al amarillo pálido en el horizonte' : S.cielo === 'blanco' ? 'en las fachadas, el piso y lo lejano que se funden a blanco' : 'en el cielo de día, del azul claro arriba al casi blanco del horizonte';
  const dentro = /^(interior|cabina)$/.test(S.fondo);
  return 'GRANO (míralo en las ilustraciones adjuntas y en la muestra de grano): el grano del banco es un punteado fino tipo risografía (stippled / dithered grain): puntitos de 1 a 2 px de dos colores de la paleta que se mezclan para formar los degradados. No es ruido gris de foto, ni película, ni desenfoque, ni una capa encima de toda la imagen. '
    + `Va ${suave ? 'fino pero visible' : 'bien visible'} al ver la imagen al 100 %: ${cielo}; ${dentro ? 'en las paredes y el piso del interior y en lo que se ve por las ventanas' : 'en el piso o la vía, en el pasto lejano y en montañas, árboles y edificios del fondo'}. `
    + 'Es más denso donde un color pasa a otro (el borde oscuro del degradado, el horizonte, el pie de las montañas) y se aclara hacia el centro de cada masa de color. '
    + 'Personas, caras, piel, ropa, animales, vehículos de primer plano y árboles cercanos van en color plano limpio, sin un solo punto de grano: ese contraste entre fondo granulado y figuras limpias es parte del estilo.';
}
function granoPrompt(p, t) {
  if (typeof t !== 'string' || !p || !/^(r|u)$/.test(p.id || '')) return t;
  t = t.replace(/Grano solo sutil en el cielo; nunca en personas, animales ni plantas\./g, 'Grano según el bloque GRANO.')
       .replace(/; grano solo muy sutil en el cielo/g, '; grano según el bloque GRANO')
       .replace(/grano visible en cielo, piso, lejanía y sombras/g, 'grano según el bloque GRANO');
  const b = granoBloque();
  return /\nACABADO:/.test(t) ? t.replace(/\nACABADO:/, `\n${b}\n\nACABADO:`) : t + '\n\n' + b;
}
// arreglo para pedir en el mismo chat cuando la imagen salió lisa o con grano en las personas
function granoArreglo() {
  return 'Edita la imagen anterior sin cambiar nada más (misma composición, personas, colores y líneas). Solo corrige el grano para que sea igual al de las ilustraciones del banco que adjunté: '
    + granoBloque().replace(/^GRANO \([^)]*\): /, '')
    + ' Si alguna persona, cara, ropa o animal tiene grano o textura, déjalo en color plano limpio.';
}

function pulirPrompt(p, t) {
  if (typeof t !== 'string' || !p || !/^(r|u)$/.test(p.id || '')) return t;
  const spot = S.fam === 'spot', cerca = !spot && CERCA.test(S.fondo), pegado = cerca && /^(parabrisas|cabina)$/.test(S.fondo);
  const conVeh = S.pz && S.pz.v, conToma = !!((distTm() || creaTm()) && !cerca);
  // la lista "CÓMO COLOCAR" larga se cambia por la corta (o por la de vista cercana)
  t = t.replace(/CÓMO COLOCAR LOS ELEMENTOS[^\n]*\n(?:- [^\n]*\n?)+/, () => (cerca ? COLOCAR_CERCA : spot ? COLOCAR_SPOT : COLOCAR) + '\n');
  // líneas que sobran o chocan
  const fuera = [
    /^Deja la .* de la imagen limpia y clara para poner texto\.$/,        // lo dice ESPACIO PARA TEXTO (o se pidió sin texto)
    /^ILUSTRACIÓN COMPLETA EN UN SOLO PASO\.$/,
  ];
  if (spot) fuera.push(/^ESPACIO PARA LA ACCIÓN:/);
  if (pegado) fuera.push(/^PLACA:/, /^Completo dentro del lienzo/, /^ESPACIO PARA LA ACCIÓN:/, /^PROFUNDIDAD EN 4 CAPAS/);
  t = t.split('\n').filter(l => !fuera.some(r => r.test(l.trim()))).join('\n');
  // vista pegada al carro: nada de placa, llantas ni "sin cortes"
  if (pegado) t = t.replace(/ Placa [^.]*\.( Caracteres inventados[^.]*\.)?/g, '').replace(/; llantas completas y visibles/g, '').replace(/, sin cortes:/g, ':').replace(/; nada cortado por el borde/g, '').replace(/ nada cortado por el borde\./g, '');
  if (cerca) t = t.replace(/Si no cabe, aleja la cámara o achica la escena: nunca invadas esa zona./, 'En esta vista esa franja es el cielo sobre el techo del carro: nunca invadas esa zona.');
  // la mascota en una vista pegada va atrás, asomada
  if (pegado && S.pets.length) t = t.replace(/(\n\d\. (?:perro|gato|loro|conejo)[^\n;]*)(;|\n)/, '$1, en el asiento de atrás asomado entre los dos de adelante, con arnés$2');
  // el porcentaje de la composición choca con el de la toma
  if (conToma) t = t.replace(/ ?Encuadre: [^.\n]*entre el 25 y el 45 % de la altura\.?/g, '').replace(/ ?Personas entre el 25 y el 45 % de la altura de la imagen\./g, '');
  // la vía para el vehículo: no aplica sin vehículo y en la playa es un camino junto a la arena
  t = t.replace(/, con una vía, calle o camino visible y en perspectiva donde irá el vehículo \(nunca solo arena o pasto\)/,
    !conVeh ? '' : S.fondo === 'playa' ? ', con un camino, malecón o parqueadero junto a la arena donde está el vehículo' : '$&');
  // profundidad en una línea
  t = t.replace(/^PROFUNDIDAD EN 4 CAPAS:.*$/m, 'PROFUNDIDAD: primer plano más oscuro que enmarca un borde; plano medio con línea fina en ventanas y copas; fondo más claro y simple, algunos elementos solo en línea; cielo amplio y limpio.');
  // el check va en otro mensaje: ChatGPT no escribe después de dibujar
  t = t.replace(/muéstrala, dime en una línea qué no cumplió la guía y espera mi indicación\./, 'muéstrala y espera mi indicación. Cuando escriba check, haz el CHECK SURA de las instrucciones del proyecto.');
  // trazo (la corrección que más se repite) y referencia de estilo, arriba de todo
  const cab = t.match(/^TÍTULO[^\n]*\n[^\n]*\n\n/);
  const ini = [TRAZO, /referencia de estilo/i.test(t) ? '' : REFS].filter(Boolean).join('\n\n') + '\n\n';
  t = cab ? cab[0] + ini + t.slice(cab[0].length) : ini + t;
  return t.replace(/\n{3,}/g, '\n\n');
}
{ const base = M.promptDe; M.promptDe = p => granoPrompt(p, luzPrompt(p, pulirPrompt(p, ajustarPrompt(p, base(p))))); pintar(); }

/* ---------- la vista previa reacciona al clic ---------- */
function saltar(el) { el.classList.remove('salta'); void el.offsetWidth; el.classList.add('salta'); }
function irA(dest) {
  const sec = dest === 'veh' ? 'veh' : 'gente';
  abiertos.add(sec); pintarAfinar();
  const t = document.getElementById('t-' + dest);
  if (!t) return;
  t.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
  t.classList.remove('destello'); void t.offsetWidth; t.classList.add('destello');
}
var selPz = null; // pieza seleccionada en la vista previa: 'veh', 'p0', 'm1'…
const nombrePieza = ir => ir === 'veh' ? (F.vtipo === 'SUV' ? 'el SUV' : 'el vehículo') : ir[0] === 'p' ? `la persona ${+ir.slice(1) + 1}` : `${/a$/.test(S.pets[+ir.slice(1)]?.tipo || '') ? 'la' : 'el'} ${S.pets[+ir.slice(1)]?.tipo || 'mascota'}`;
function marcarSel() {
  const L = $('#lienzo');
  L.querySelector('.herr')?.remove();
  L.querySelectorAll('.fg.selPz').forEach(f => f.classList.remove('selPz'));
  const f = selPz && L.querySelector(`.fg[data-ir="${selPz}"]`);
  if (!f) { selPz = null; return; }
  f.classList.add('selPz');
  const rl = L.getBoundingClientRect(), rf = f.getBoundingClientRect();
  const x = Math.min(rl.width - 90, Math.max(90, rf.left - rl.left + rf.width / 2));
  const arriba = rf.top - rl.top > 52;
  L.insertAdjacentHTML('beforeend', `<div class="herr${arriba ? '' : ' abajo'}" role="toolbar" aria-label="Acciones para ${esc(nombrePieza(selPz))}" style="left:${x}px;top:${arriba ? rf.top - rl.top - 10 : rf.bottom - rl.top + 10}px">
    <button data-herr="editar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>Editar</button>
    <button data-herr="quitar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/></svg>Quitar</button></div>`);
}
function quitarPieza(ir) {
  const nom = nombrePieza(ir);
  cambio(() => {
    if (ir === 'veh') { S.pz.v = false; S.people.forEach(p => { if (p.en === 'v') p.en = ''; }); }
    else if (ir[0] === 'p') { S.people.splice(+ir.slice(1), 1); S.n = S.people.length; if (!S.n) { S.pz.p = false; S.n = 1; } }
    else S.pets.splice(+ir.slice(1), 1);
  });
  selPz = null; marcarSel();
  const menciona = ir === 'veh' ? /carro|auto|moto|veh[ií]culo|camioneta|van|suv|gr[uú]a/i.test(F.acc) : false;
  aviso(menciona ? `Quitaste ${nom}. La frase todavía lo menciona: cámbiala si hace falta.` : `Quitaste ${nom}. Puedes deshacerlo.`);
}
function tocarLienzo(e) {
  const h = e.target.closest('[data-herr]');
  if (h) { e.stopPropagation(); const ir = selPz; if (h.dataset.herr === 'quitar') quitarPieza(ir); else { selPz = null; marcarSel(); irA(ir); } return; }
  const f = e.target.closest('.fg[data-ir]');
  if (f) { saltar(f); selPz = selPz === f.dataset.ir ? null : f.dataset.ir; marcarSel(); return; }
  if (selPz) { selPz = null; marcarSel(); return; }
  const z = e.target.closest('.zona-txt');
  const k = z ? 'texto' : (S.fam === 'spot' ? 'fam' : 'fondo');
  saltar($('#lienzo'));
  const b = document.querySelector(`.ficha[data-k="${k}"]`);
  if (b) { b.scrollIntoView({block: 'nearest'}); abrirPop(b); }
}
document.addEventListener('keydown', e => {
  if (!selPz || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); quitarPieza(selPz); }
  if (e.key === 'Escape') { selPz = null; marcarSel(); }
});
$('#lienzo').addEventListener('click', tocarLienzo);
$('#lienzo').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.fg[data-ir]')) { e.preventDefault(); tocarLienzo(e); } });

}
