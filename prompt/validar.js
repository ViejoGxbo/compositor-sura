/* Validaciones: qué cabe con qué (lugar, roles, vehículo, personas, mascota) y la nota "OJO, esto manda".
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js. */
// tomas creativas que no tienen sentido en cada lugar
const CREA_NO = {interior: ['c_contraluz', 'c_velocidad', 'c_planeta', 'c_retrovisor', 'c_contra'], cabina: ['c_contraluz', 'c_planeta', 'c_picado', 'c_cenital', 'c_isometrica', 'c_aire', 'c_friso', 'c_ras', 'c_contra', 'c_mascota'], parabrisas: ['c_planeta', 'c_picado', 'c_cenital', 'c_isometrica', 'c_aire', 'c_friso', 'c_hombro', 'c_retrovisor', 'c_mascota'], frente: ['c_planeta', 'c_cenital', 'c_retrovisor'], aerea: ['c_contra', 'c_ras', 'c_mascota', 'c_hombro'], contrapicado: ['c_picado', 'c_cenital', 'c_isometrica', 'c_planeta']};
const creativasDisp = () => Object.keys(CREATIVAS).filter(k => (k !== 'c_mascota' || (S.pz.p && S.pets.length)) && (k !== 'c_retrovisor' || S.pz.v) && !(S.pz.e && S.fam !== 'spot' && (CREA_NO[S.fondo] || []).includes(k)));
// ¿la acción puede pasar en el lugar elegido? (paseos y viajes no caben en una sala; una mesa de oficina no cabe en la playa)
const ACC_FUERA = /pase|camin|viaj|carretera|playa|parque|acampa|varad|grúa|estacion|maletas|corre\b|bicicleta|cancha|monta|llega/i;
const ACC_DENTRO = /mesa|oficina|consultorio|sala\b|cocina|sofá|escritorio|cama\b|en casa\b/i;
function lugarCabe(fondo = S.fondo, acc = F.acc || '') {
  if (!S.pz.e || S.fam === 'spot') return true;
  if (/^(cabina|parabrisas|frente)$/.test(fondo) && (!S.pz.v || /camin|corre\b|pasea a/i.test(acc))) return false;
  if (fondo === 'interior') return !ACC_FUERA.test(acc);
  if (ACC_DENTRO.test(acc)) return false;
  const esc = (F.esc || '').toLowerCase();
  if (/playa/i.test(acc) && fondo !== 'playa' && !/playa|mar\b|costa|malec[oó]n/.test(esc)) return false;
  if (/carretera/i.test(acc) && !/^(rural|frente)$/.test(fondo) && !/carretera|ruta|autopista/.test(esc)) return false;
  if (/acampa/i.test(acc) && !/^(rural|atardecer|playa)$/.test(fondo)) return false;
  return true;
}
/* ---------- coherencia: la acción, las personas, el vehículo y la cámara no se contradicen ---------- */
// (funciones declaradas: pintarFrase las usa antes de que el archivo termine de cargar)
function accMencionaVeh() { return /\b(carro|carros|auto|autom[oó]vil|moto|motos|motocicleta|scooter|veh[ií]culo|camioneta|suv|sed[aá]n|van|gr[uú]a|bus|taxi|cami[oó]n)\b/i.test(F.acc || ''); }
// vehículo: que la vista, el estado, el tipo y quién maneja no se contradigan
function vehCoherente(v) {
  const vt = F.vtipo || '', moto = /moto|scooter/i.test(vt), grua = /gr[uú]a/i.test(vt);
  const EST = /, (puertas cerradas|puerta del (?:conductor|copiloto) abierta|baúl abierto|con maletas en el portaequipajes del techo)(?=\.)/;
  if (moto) {
    v = v.replace(/^(VEHÍCULO: moto (?:urbana|scooter)) genérico/, '$1 genérica').replace(EST, '')
      .replace('carrocería y vidrios en color plano', 'carenado, tanque y asiento en color plano')
      .replace('faros y rejilla simplificados', 'faro y espejos simplificados');
  } else {
    if (grua) v = v.replace(/, con maletas en el portaequipajes del techo(?=\.)/, '');
    // una puerta de lado no se ve desde atrás ni de frente; el baúl no se ve de frente
    const m = v.match(EST), est = m ? m[1] : '';
    if (/puerta del (?:conductor|copiloto) abierta/.test(est) && /vista (?:trasera|frontal)(?: real y simétrica, sin girarla a tres cuartos)?,/.test(v))
      v = v.replace(/vista (trasera|frontal)(?: real y simétrica, sin girarla a tres cuartos)?(?=,)/, (_, l) => `vista tres cuartos ${l} (así se ve la ${est.replace(' abierta', '')} abierta)`);
    if (est === 'baúl abierto' && /vista (?:frontal(?: real y simétrica, sin girarla a tres cuartos)?|tres cuartos frontal),/.test(v))
      v = v.replace(/vista (?:frontal(?: real y simétrica, sin girarla a tres cuartos)?|tres cuartos frontal)(?=,)/, 'vista tres cuartos trasera (así se ve el baúl abierto)');
  }
  // en una moto van máximo 2 personas
  if (moto) v = v.replace(/ ([^.]*?) van montadas en la moto \(conductor adelante y parrillero atrás\)([^.]*)\./, (m, quien, resto) => {
    const nn = quien.match(/^las (\d) personas$/i);
    const lista = nn ? Array.from({length: +nn[1]}, (_, i) => 'la persona ' + (i + 1)) : quien.toLowerCase().split(/ y |, /);
    if (lista.length <= 2) return m;
    const fuera = lista.slice(2);
    return ` ${cap(lista[0])} y ${lista[1]} van montadas en la moto (conductor adelante y parrillero atrás)${resto}. En la moto van solo 2: ${fuera.join(' y ')} ${fuera.length > 1 ? 'están' : 'está'} afuera, junto a la moto.`;
  });
  // quien maneja tiene que ser adulto
  const adulto = (S.people || []).some(p => /adulto/.test(p.edad || 'adulto'));
  if (S.pz.p && !adulto) {
    v = v.replace('; el conductor al volante.', '; el vehículo está estacionado y nadie va manejando: no hay ningún adulto en la escena.')
      .replace(/(va montada|van montadas) en la moto \((?:conductor adelante y parrillero atrás|como conductor)\)/, '$1 en la moto estacionada y apagada, sin manejarla');
  }
  // en un plano cerrado el vehículo se puede cortar
  if (CORTA.test(distTm()) || CORTA.test(creaTm())) v = v.replace('llantas completas y visibles; ', '');
  return v.replace('afuera, de pie junto al vehículo', 'afuera, junto al vehículo');
}
const EXPR_NEG = {'preocupación': 'expresión preocupada pero serena', 'tristeza': 'expresión triste y contenida', 'cansancio': 'expresión cansada', 'nervios': 'expresión nerviosa'};
function quienesCoherente(t) {
  t = t.replace(/Lista cerrada: nadie más, ni pasajeros, ni niños, ni peatones, ni animales o vehículos extra\./,
    S.pz.v ? 'Lista cerrada: nadie más que los de esta lista; ni pasajeros, niños, peatones, animales ni vehículos de más.'
      : 'Lista cerrada: nadie más que los de esta lista; ni pasajeros, niños, peatones ni animales de más. Ningún vehículo: ni carro, ni moto, ni bicicleta, tampoco estacionados ni al fondo.');
  const neg = EXPR_NEG[(S.emo || [])[0]];
  if (neg) t = t.replace(/^(\d+)\. ([^\n]*)expresión tranquila y amable/mg, (m, n, resto) => {
    const p = S.people[+n - 1];
    return p && (!p.emo || p.emo === 'según la escena') ? `${n}. ${resto}${neg}` : m;
  });
  return t;
}
function accMencionaMascota() { return /\b(perros?|gatos?|mascotas?|loros?|conejos?|cachorros?)\b/i.test(F.acc || ''); }
// roles con género y edad que nombra la acción; cada uno necesita UNA persona que cuadre
const ROL_REQ = [[/^abuela/, 'mujer', 'adulto mayor'], [/^abuelo/, 'hombre', 'adulto mayor'], [/^mam/, 'mujer', 'adulto'], [/^pap/, 'hombre', 'adulto'],
  [/^nieta/, 'mujer', 'niño/a'], [/^nieto/, 'hombre', 'niño/a'], [/^hija/, 'mujer', ''], [/^hijo/, 'hombre', ''], [/^(m[eé]dica|doctora|enfermera|esposa|señora|mujer)$/, 'mujer', ''], [/^(m[eé]dico|doctor|enfermero|esposo|señor|hombre)$/, 'hombre', ''], [/^bebé$/, '', 'bebé']];
const rolEdadOk = (q, e) => !q[2] || (q[2] === 'adulto' ? /adulto/.test(e || 'adulto') : q[2] === 'niño/a' ? /bebé|niño|adolescente/.test(e || '') : e === q[2]);
function rolesAcc() {
  return ((F.acc || '').toLowerCase().match(/(?<![a-záéíóúñ])(abuel[ao]s?|mam[aá]|pap[aá]|hij[ao]s?|niet[ao]s?|m[eé]dic[ao]|doctor[a]?|enfermer[ao]|esposa|esposo|señora|señor|mujer|hombre|bebé)(?![a-záéíóúñ])/g) || []);
}
function rolesChocan() {
  if (!S.pz.p || !(S.people || []).length) return false;
  const pp = S.people.slice(0, S.n);
  return rolesAcc().some(r => { const q = ROL_REQ.find(([re]) => re.test(r)); return q && !pp.some(x => (!q[1] || x.gen === q[1] || x.gen === 'no especificado') && rolEdadOk(q, x.edad)); });
}
// Sorpréndeme: ajusta género y edad de las personas para que cuadren con los roles de la acción
function ajustarRoles() {
  if (!S.pz.p || !(S.people || []).length) return;
  const usados = new Set();
  for (const r of rolesAcc()) {
    const q = ROL_REQ.find(([re]) => re.test(r)); if (!q) continue;
    const pp = S.people.slice(0, S.n);
    if (pp.some((x, i) => !usados.has(i) && (!q[1] || x.gen === q[1]) && rolEdadOk(q, x.edad) && usados.add(i))) continue;
    let i = pp.findIndex((x, j) => !usados.has(j));
    if (i < 0) { if (S.n >= 4) continue; S.people.push({...S.people[0]}); S.n++; i = S.n - 1; }
    if (q[1]) S.people[i].gen = q[1];
    if (q[2] && !rolEdadOk(q, S.people[i].edad)) S.people[i].edad = q[2] === 'adulto' ? 'adulto' : q[2];
    usados.add(i);
  }
}
function coherenciaPrompt(p, t) {
  if (typeof t !== 'string' || !p) return t;
  const notas = [];
  const n = S.pz.p ? S.n : 0, nAcc = S.pz.p ? M.contarGente() : 0;
  if (S.pz.p && nAcc && nAcc !== n) notas.push(`la frase habla de ${nAcc === 1 ? 'una persona' : nAcc + ' personas'}, pero en la escena hay EXACTAMENTE ${n === 1 ? '1 persona' : n + ' personas'}: cuenta la misma acción con ${n === 1 ? 'esa sola persona' : 'esas ' + n + ' personas'}`);
  if (!S.pz.v && accMencionaVeh()) notas.push('en esta escena NO hay ningún vehículo: la acción pasa sin carro, moto ni ningún otro vehículo (ni estacionado ni al fondo)');
  const vt = S.pz.v ? (F.vtipo || '') : '', esMoto = /moto|scooter/i.test(vt), bici = /bici/i.test(vt);
  const accMoto = /\bmotos?\b|motocicleta|scooter/i.test(F.acc || ''), accCarro = /\b(carros?|auto|camioneta|suv|sed[aá]n|van|pick.?up|taxi|bus|cami[oó]n|gr[uú]a)\b/i.test(F.acc || '');
  if (S.pz.v && ((accMoto && !esMoto) || (accCarro && esMoto))) notas.push(`el vehículo es ${vt} (bloque VEHÍCULO): dibuja ese y no el que nombra la frase`);
  // la frase nombra roles con género o edad (abuela, papá, nieto…) que no están en QUIÉNES
  if (rolesChocan()) notas.push(`la frase nombra ${[...new Set(rolesAcc())].map(r => '«' + r + '»').join(' y ')}, pero el género y la edad de cada persona son los de QUIÉNES: manda QUIÉNES`);
  if (S.fam === 'spot' && /\b(playa|parque|calle|carretera|balc[oó]n|casa|hogar|trabajo|oficina|árbol|arbol|mar|monta[nñ]a|ciudad|aeropuerto|hospital|consultorio)\b/i.test(F.acc || '')) notas.push('es una ilustración suelta sobre fondo blanco: del lugar que nombra la frase no se dibuja nada, solo las personas y lo que tienen en las manos');
  if (!lugarCabe()) notas.push(`la escena pasa en ${S.fondo === 'interior' ? 'un interior' : (FONDO_ART[S.fondo] || 'el lugar de DÓNDE')} (bloque DÓNDE): adapta la acción a ese lugar${S.fondo === 'interior' && /pase|camin/i.test(F.acc || '') ? ' (por ejemplo, se preparan para salir, con la correa ya puesta)' : ''}; manda DÓNDE`);
  if (S.pz.p && !(S.pets || []).length && accMencionaMascota()) notas.push('en esta escena NO hay ninguna mascota: la acción pasa sin animales');
  if (notas.length) {
    const ojo = `OJO, esto manda sobre la frase anterior: ${notas.join('; ')}.`;
    t = /^QUÉ PASA:/m.test(t) ? t.replace(/^(QUÉ PASA:[^\n]*)/m, `$1\n${ojo}`) : /^QUIÉNES:/m.test(t) ? t.replace(/^(QUIÉNES:[^\n]*)/m, `$1\n${ojo.replace('sobre la frase anterior', 'sobre la acción')}`) : /^ACCIÓN:/m.test(t) ? t.replace(/^(ACCIÓN:[^\n]*)/m, `$1\n${ojo}`) : t;
  }
  if (!S.pz.v) {
    t = t.replace(/^(TÍTULO DE ESTE CHAT: SURA · )(?:Seguro de carro|Moto|Asistencia|Paseo en carretera) · /m, '$1');
  } else if ((S.prod === 'Moto' && !esMoto) || (/^(Seguro de carro|Paseo en carretera)$/.test(S.prod) && esMoto)) {
    t = t.replace(/^(TÍTULO DE ESTE CHAT: SURA · )(?:Seguro de carro|Moto|Paseo en carretera) · /m, '$1');
  }
  t = quienesCoherente(t).replace(/^VEHÍCULO: [^\n]*/m, vehCoherente);
  // pose: nadie en silla de ruedas queda «de pie»; una suelta no tiene edificios ni árboles que sombrear
  if ((S.people || []).some(x => x.incl === 'silla de ruedas') && S.pz.p) t = t.replace(/de pie, uno al lado del otro/g, 'uno al lado del otro (de pie o en su silla de ruedas, según cada persona)');
  if (S.fam === 'spot' || /^(p|v)$/.test(p.id || '')) t = t.replace('; lo lejano se aclara hacia lavanda o celeste y algunos edificios o árboles del fondo quedan solo en línea', '').replace('grano visible en cielo, piso, lejanía y sombras', 'grano solo en las sombras planas, nunca en personas');
  if (S.pz.p && !(S.people || []).some(x => /adulto/.test(x.edad || 'adulto'))) t = t.replace('Si van en el carro: el conductor al volante en el lado izquierdo, todos visibles', 'Si van en el carro: nadie maneja (no hay adultos en la escena) y el vehículo está estacionado; todos visibles');
  // concordancia de los apoyos de inclusión y detalles que chocan con la escena
  t = t.replace(/con (silla de ruedas|prótesis de (?:pierna|brazo)) integrado/g, 'con $1 integrada').replace(/con (muletas|gafas) integrado/g, 'con $1 integradas').replace(/con tatuajes integrado/g, 'con tatuajes integrados');
  t = t.replace('grano en cielo, piso y lejanía, nunca en personas, animales ni plantas', 'grano según el bloque GRANO');
  if ((S.people || []).some(x => /bebé|niño/.test(x.edad || '')) && S.pz.p) t = t.replace('nada de caras redondas infantiles.', 'nada de caras redondas infantiles en los adultos.');
  t = interiorTxt(t);
  if (!S.pz.v) t = t.replace('Vidrios, carrocerías y superficies', 'Vidrios y superficies');
  if (!S.pz.v) t = t.replace(' El vehículo sigue las líneas de fuga de la calle y va dentro de su carril, nunca sobre el andén ni atravesado.', '').replace('Los pies y las llantas tocan', 'Los pies tocan').replace('el grupo (personas y vehículo)', 'el grupo').replace(/ Si van en el carro: [^\n]*?ni tapando los faros\./, '').replace('bajo pies y llantas', 'bajo los pies').replace(/\n- Si el vehículo está en movimiento[^\n]*/, '');
  else if (S.fondo === 'interior') t = t.replace(' El vehículo sigue las líneas de fuga de la calle y va dentro de su carril, nunca sobre el andén ni atravesado.', ' El vehículo sigue las líneas de fuga del piso.');
  // el texto a un lado: la acción va en el otro 60 %, no en el centro ni "la mitad"
  if (/^mitad (izquierda|derecha)$/.test(F.texto || '')) {
    const lado = F.texto.split(' ')[1], otro = lado === 'derecha' ? 'izquierdo' : 'derecho', ladoM = lado === 'derecha' ? 'derecho' : 'izquierdo';
    t = t.replace(/la acción va [^;.\n]*; deja la mitad (izquierda|derecha) completamente limpia para el texto/, `la acción va en el 60 % ${otro} del cuadro; deja el 40 % ${ladoM} completamente limpio para el texto`);
  }
  t = t.replace(/cabello calvo/g, 'sin cabello (cabeza calva)');
  t = t.replace(/^(QUIÉNES: EXACTAMENTE [^.\n]*?) y (\d+ mascotas?) y (un vehículo)/m, '$1, $2 y $3');
  if (S.n === 1) t = t.replace(/junto a las personas;/g, 'junto a la persona;');
  // "Domina el azul" solo si la paleta tiene azul; si no, dominan sus tonos fríos
  { const col = t.match(/^COLORES:[^\n]*/m);
    if (col && /Domina el azul/.test(col[0]) && !/Azul/.test(col[0])) {
      const frios = [...col[0].matchAll(/([A-ZÁÉÍÓÚ][a-záéíóúñ]+(?: [a-záéíóúñ]+)?) #([0-9A-Fa-f]{6})/g)].filter(m => { const n = parseInt(m[2], 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255; return b > r && b >= g; }).map(m => m[1].toLowerCase());
      const nuevo = frios.length ? `Dominan los tonos fríos de esta paleta (${frios.slice(0, -1).join(', ')}${frios.length > 1 ? (/^[ií]/.test(frios[frios.length - 1]) ? ' e ' : ' y ') : ''}${frios[frios.length - 1]})` : 'Domina el primer color de la paleta';
      t = t.replace(col[0], col[0].replace('Domina el azul', nuevo));
    } }
  // en el paso final del modo completo, SEGURIDAD VISIBLE va después de COMPOSICIÓN (orden fijo)
  { const s = t.match(/\n(SEGURIDAD VISIBLE:[^\n]*)\n/), c = t.match(/^COMPOSICIÓN:[^\n]*$/m);
    if (s && c && t.indexOf(s[1]) < t.indexOf(c[0])) { t = t.replace(s[0], '\n'); t = t.replace(c[0], c[0] + (/\n\n/.test(t.slice(t.indexOf(c[0]) + c[0].length, t.indexOf(c[0]) + c[0].length + 2)) ? '\n\n' : '\n') + s[1]); } }
  // la seguridad va según el vehículo que de verdad está en la escena, no según el producto
  t = t.replace(/^SEGURIDAD VISIBLE: [^\n]*/m, m => {
    const casco = /casco/.test(m), cint = /cintur/.test(m);
    if (!casco && !cint) return m;
    if (!S.pz.v || !S.pz.p) return '';
    if (esMoto && !casco) return 'SEGURIDAD VISIBLE: casco abrochado, guantes y calzado cerrado en quien va en la moto; el acompañante también con casco.';
    if (!esMoto && !bici && casco) return 'SEGURIDAD VISIBLE: cinturón de seguridad abrochado y visible en todos los ocupantes.';
    return m;
  });
  // las notas escritas a mano al revisar una imagen son de esa imagen: no se arrastran a otras escenas
  if (M.LOG && /^EVITAR:/m.test(t)) M.LOG.filter(o => o.estado === 'mal' && o.nota).forEach(o => { const n = o.nota.replace(/\.?$/, '.'); t = t.split(' ' + n).join('').split(n + ' ').join(''); });
  return t.replace(/\n{3,}/g, '\n\n');
}

/* Las motos llevan placa SOLO atrás (Colombia y Chile). Adelante nunca, y desde el frente o de lado no se ve ninguna. */
const MOTO_SIN_PLACA = 'SIN PLACA a la vista: las motos solo llevan placa atrás y desde esta vista no se ve. El frente va limpio: farola, guardabarros y horquilla, sin placa, letrero ni número';
const motoPlacaVisible = () => /trasera/.test(F.vvista || '') && !/^(frente|parabrisas|cabina)$/.test(S.fondo || '') && F.crea !== 'c_cenital';
function placaMoto(p, t) {
  if (typeof t !== 'string' || !S.pz.v || !/moto|scooter/i.test(F.vtipo || '')) return t;
  const ve = motoPlacaVisible();
  // prompt rápido: la placa va dentro de la línea VEHÍCULO
  t = t.replace(/^VEHÍCULO: [^\n]*/m, l => {
    if (p.id === 'v') return l;
    const limpia = l.replace(/ Placa ((?:amarilla|blanca)[^.\n]*)\./, ve ? ' Placa SOLO atrás, debajo de la luz trasera: $1. Adelante no lleva placa.' : '');
    return ve || /SIN PLACA/.test(limpia) ? limpia : limpia + ' ' + MOTO_SIN_PLACA + '.';
  });
  // paso del vehículo aislado
  t = t.replace(/^PLACA: ([^\n]*)/m, (_, r) => ve ? `PLACA: SOLO atrás, debajo de la luz trasera; adelante no lleva placa. Es ${r}` : `PLACA: ${MOTO_SIN_PLACA}.`);
  // pasos que juntan las imágenes
  if (!ve) t = t.replace(/mismo modelo, color, vista y placa/g, 'mismo modelo, color y vista; sin placa, porque la moto solo la lleva atrás').replace('el vehículo con su placa y el fondo', 'la moto (sin placa al frente) y el fondo');
  return t.replace(/ Si van en el carro: [^\n]*?ni tapando los faros\./, ve ? ' Si están fuera: al lado de la moto, sin tapar la placa trasera.' : ' Si están fuera: al lado de la moto, sin tapar la farola.');
}
