/* scene-modules: datos de tomas y luz, y bloques por tema (cámara, luz, grano, referencia, interior, pulido).
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js. */
/* ---------- textos de la frase ---------- */
const FONDO_ART = {calle:'una calle de barrio',avenida:'una avenida urbana',aerea:'una ciudad vista desde arriba',rural:'una carretera rural',playa:'la playa',atardecer:'la naturaleza al atardecer',contrapicado:'unas fachadas vistas desde abajo',marco:'una vista desde un balcón',interior:'un interior',cabina:'el interior de un carro, visto desde el asiento de atrás',frente:'una carretera, con el carro de frente',parabrisas:'un carro visto de frente y de cerca'};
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
const ZONA_TXT = {'mitad izquierda': 'el 40 % izquierdo de la imagen (de arriba abajo)', 'mitad derecha': 'el 40 % derecho de la imagen (de arriba abajo)', 'parte superior': 'el 30 % superior de la imagen (de lado a lado)'};
const REF_TOMAS = {
  todo:        {n: 'Todo',           d: 'Misma composición, poses, personajes (cómo se ven), encuadre y lugar.', guia: 'composición, poses, personajes y lugar', arr: 'composición, poses, personajes y lugar'},
  personaje:   {n: 'El personaje',   d: 'Cómo se ve la persona: cabello, barba, piel, ropa y accesorios. La escena sale de la frase.', guia: 'cómo se ve el personaje', arr: 'el aspecto del personaje (cabello, barba, tono de piel, ropa y accesorios)'},
  composicion: {n: 'La composición', d: 'Dónde está cada cosa y el encuadre. Las personas, el lugar y el cielo salen de la frase.', guia: 'composición', arr: 'la composición y el encuadre'},
  poses:       {n: 'Las poses',      d: 'La postura y los gestos de las personas. El resto sale de la frase.', guia: 'poses', arr: 'las poses y los gestos'},
  idea:        {n: 'La idea',        d: 'Solo la situación; ChatGPT compone con libertad.', guia: 'idea', arr: 'la idea general'}
};
const PLACA = {co: ['KMP 482', 'Colombia, amarilla'], cl: ['HJKL·52', 'Chile, blanca']};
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
// mete un bloque antes de ACABADO; si no hay, antes de EVITAR o de la REGLA DE ENTREGA; si no, al final
function meterAntes(t, b) {
  for (const k of ['ACABADO:', 'EVITAR:', 'REGLA DE ENTREGA:']) if (new RegExp('\\n' + k).test(t)) return t.replace(new RegExp('\\n' + k), `\n${b}\n\n${k}`);
  return t + '\n\n' + b;
}
function luzBloque() {
  const nivel = F.luz || '';
  if (!nivel) return '';
  const fuerte = nivel === 'marcada', spot = S.fam === 'spot', fondo = S.fondo, cielo = S.cielo;
  // la luz entra por el lado contrario a la acción, salvo en contraluz
  const sol = solPos(), mandaSol = solManda(), ladoSol = F.sol && !spot ? solLado(sol.x) : '';
  const lado = /izquierda|derecha/.test(ladoSol) ? 'la ' + ladoSol : /izquierda/.test(F.libre || '') ? 'la derecha' : 'la izquierda', otro = lado === 'la derecha' ? 'la izquierda' : 'la derecha';
  const contraluz = creaTm() === 'c_contraluz';
  let fuente;
  if (spot) fuente = `luz de estudio desde ${lado} y arriba`;
  else if (fondo === 'cabina' || fondo === 'parabrisas') fuente = cielo === 'noche' ? 'la luz de la calle y del tablero entra por el parabrisas' : mandaSol ? `la luz ${{alto: 'del día', tarde: 'cálida de media tarde', bajo: 'cálida y baja del atardecer', ocaso: 'coral y muy baja del ocaso'}[sol.nivel]} entra por el parabrisas y las ventanas${/izquierda|derecha/.test(ladoSol) ? ', más fuerte desde ' + lado : ''}` : 'la luz del día entra por el parabrisas y las ventanas';
  else if (fondo === 'interior') fuente = `la luz ${mandaSol ? ({alto: 'clara del día', tarde: 'cálida de media tarde', bajo: 'cálida y baja del atardecer', ocaso: 'coral y muy baja del ocaso'}[sol.nivel]) + ' ' : ''}entra por una ventana a ${lado}`;
  else if (contraluz) fuente = 'el sol está detrás de la acción, frente a la cámara';
  else if (mandaSol) fuente = `es ${SOL_NIVEL[sol.nivel].hora}${ladoSol === 'centro' ? '; el sol está al fondo, hacia el centro' : `; el sol está al fondo, a ${lado}`}${{alto: ', y da luz clara y pareja', tarde: ', y da luz cálida suave', bajo: ', y da luz cálida y rasante', ocaso: ', y da luz coral rasante; el ambiente baja a lavanda e índigo'}[sol.nivel]}`;
  else if (cielo === 'atardecer') fuente = `sol bajo desde ${lado}, cálido`;
  else if (cielo === 'noche') fuente = 'faroles, ventanas encendidas y faros del vehículo';
  else if (cielo === 'blanco') fuente = `luz suave y difusa desde ${lado}`;
  else fuente = `sol alto desde ${lado}`;
  const dentroS = /^(interior|cabina|parabrisas)$/.test(fondo);
  const largo = mandaSol && !spot && !dentroS ? solSombra(sol) : contraluz ? 'hacia la cámara' : `hacia ${otro}`;
  const medida = mandaSol && !spot ? SOL_NIVEL[sol.nivel].sombra : '';
  const dentroL = /^(interior|cabina)$/.test(fondo), conV = S.pz.v, cosas = ['persona', S.pets.length ? 'mascota' : '', conV ? 'vehículo' : ''].filter(Boolean);
  const sombras = spot
    ? `una sola sombra plana bajo los pies (y bajo las llantas o la mascota), alargada ${largo}${fuerte ? ', bien definida' : ''}; sin piso ni escenario`
    : cielo === 'noche' && !/^(cabina|parabrisas|interior)$/.test(fondo)
      ? `charcos de luz plana en crema o amarillo lima pálido bajo los faroles y delante de los faros; personas y vehículo con su lado iluminado y su sombra plana ${largo}; el resto del ambiente en índigo`
      : fondo === 'cabina' ? `los asientos y el marco de las ventanas dejan sombras planas sobre las personas, ${largo}`
      : dentroL ? `cada ${cosas.join(', ')} y mueble proyecta su sombra plana sobre el piso ${largo}, ${medida || (fuerte ? 'larga' : 'corta')}; la ventana deja un rectángulo de luz plano sobre el piso y la pared`
      : `cada ${cosas.join(', ')}, árbol y edificio proyecta su sombra plana sobre el piso ${largo}, ${medida || (cielo === 'atardecer' || contraluz || fuerte ? 'larga' : 'corta')}; los edificios y árboles dan sombra plana sobre la calle o el pasto, y si una persona queda dentro de esa sombra, su ropa toma el tono de sombra`;
  const volumen = `en ${spot ? (conV ? 'ropa y carrocería' : 'ropa') : dentroL ? (fondo === 'cabina' ? 'ropa y asientos' : 'ropa, muebles y paredes') : (conV ? 'ropa, carrocería, edificios y árboles' : 'ropa, edificios y árboles')}, el lado que mira a la luz va en su color y el lado contrario lleva un solo plano de sombra con borde limpio${fuerte ? ', más oscuro y con más contraste' : ''}`;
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
  return meterAntes(t, b);
}

// GRANO: ChatGPT tiende a dejar los degradados lisos o a poner ruido gris de foto en toda la imagen.
// Este bloque describe el grano real del banco (punteado de dos colores tipo risografía) y dónde va y dónde no.
function granoBloque() {
  if (S.fam === 'spot') return 'GRANO (como en las ilustraciones adjuntas): fondo blanco puro y limpio, sin grano. Solo se permite un punteado fino tipo risografía (stippled grain, puntitos de 1 a 2 px de un color de la paleta) en la sombra del piso y en objetos inertes grandes; nunca en personas, caras, piel, ropa ni animales.';
  const suave = F.estilo === 'A';
  const noche = S.cielo === 'noche', tarde = S.cielo === 'atardecer' || creaTm() === 'c_contraluz';
  const cielo = noche ? 'en el cielo de noche, del azul profundo arriba al azul SURA abajo' : tarde ? 'en el cielo de atardecer, del naranja arriba al amarillo pálido en el horizonte' : S.cielo === 'blanco' ? 'en las fachadas, el piso y lo lejano que se funden a blanco' : 'en el cielo de día, del azul claro arriba al casi blanco del horizonte';
  const dentro = /^(interior|cabina)$/.test(S.fondo);
  const cieloG = dentro ? (S.fondo === 'cabina' ? 'en lo que se ve por las ventanas' : 'en lo que se ve por la ventana') : cielo;
  return 'GRANO (míralo en las ilustraciones adjuntas y en la muestra de grano): el grano del banco es un punteado fino tipo risografía (stippled / dithered grain): puntitos de 1 a 2 px de dos colores de la paleta que se mezclan para formar los degradados. No es ruido gris de foto, ni película, ni desenfoque, ni una capa encima de toda la imagen. '
    + `Va ${suave ? 'fino pero visible' : 'bien visible'} al ver la imagen al 100 %: ${cieloG}; ${dentro ? 'en las paredes, el techo y el piso del interior' : 'en el piso o la vía, en el pasto lejano y en montañas, árboles y edificios del fondo'}. `
    + `Es más denso donde un color pasa a otro (${dentro ? 'las esquinas entre pared y piso, el borde de la ventana, la zona en sombra' : 'el borde oscuro del degradado, el horizonte, el pie de las montañas'}) y se aclara hacia el centro de cada masa de color. `
    + `Personas, caras, piel, ropa, animales${dentro ? ' y muebles de primer plano' : ', vehículos de primer plano y árboles cercanos'} van en color plano limpio, sin un solo punto de grano: ese contraste entre fondo granulado y figuras limpias es parte del estilo.`;
}
function granoPrompt(p, t) {
  if (typeof t !== 'string' || !p || !/^(r|u)$/.test(p.id || '')) return t;
  t = t.replace(/Grano solo sutil en el cielo; nunca en personas, animales ni plantas\./g, 'Grano según el bloque GRANO.')
       .replace(/; grano solo muy sutil en el cielo/g, '; grano según el bloque GRANO')
       .replace(/grano visible en cielo, piso, lejanía y sombras/g, 'grano según el bloque GRANO');
  const b = granoBloque();
  return meterAntes(t, b);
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
function refBloque() {
  if (!F.ref || !F.ref.usar) return '';
  const k = REF_TOMAS[F.ref.toma] ? F.ref.toma : 'todo';
  const PJ = 'Toma de cada persona de la foto sus rasgos visibles y llévalos al estilo SURA: tono de piel, forma, largo y color del cabello, barba o bigote, gafas y accesorios, complexión y la ropa (tipo de prenda, color y estampado, por ejemplo una camisa a cuadros), con los colores llevados al tono más cercano de la paleta SURA. Dibújala con las proporciones y la cara simple del banco (ojos pequeños, nariz de una línea, boca cerrada de una línea): debe reconocerse por su cabello, su barba y su ropa, no ser un retrato realista.';
  if (k === 'personaje') return `IMAGEN DE REFERENCIA DEL USUARIO (la PRIMERA imagen adjunta): es solo la guía de cómo se ve el personaje. Las demás imágenes adjuntas son del banco SURA y son la guía de estilo. ${PJ} La persona de la foto es la persona 1 de QUIÉNES${F.ref.manual ? ': en lo que QUIÉNES describe de ella (piel, cabello, ropa o accesorios) manda el prompt; en lo demás, la foto' : ''}; las demás personas son personajes SURA genéricos. La pose, la acción, el lugar y la composición salen de este prompt, no de la foto. No copies el fondo, las texturas, las luces ni los colores fotográficos, ni logos, marcas o texto de la ropa.`;
  if (k === 'todo') return `IMAGEN DE REFERENCIA DEL USUARIO (la PRIMERA imagen adjunta): es la guía de composición, poses, personajes y lugar. Las demás imágenes adjuntas son del banco SURA y son la guía de estilo. Redibuja todo en el estilo del banco SURA: trazo fino azul marino solo por dentro, formas planas, paleta SURA y el grano del bloque GRANO. ${PJ} No copies texturas, luces ni colores fotográficos, ni logos, marcas o texto. Conserva el número de personas, sus poses, el encuadre y el lugar de la referencia; si algo choca con este prompt, manda la referencia.`;
  const extra = k === 'todo'
    ? ''
    : k === 'idea'
      ? ' Puedes cambiar el encuadre y la composición.'
      : '';
  return `IMAGEN DE REFERENCIA DEL USUARIO (la PRIMERA imagen adjunta): es solo la guía de ${REF_TOMAS[k].guia}. Las demás imágenes adjuntas son del banco SURA y son la guía de estilo. Redibuja todo en el estilo del banco SURA: trazo fino azul marino solo por dentro, formas planas, paleta SURA y el grano del bloque GRANO. No copies texturas, luces ni colores de la foto, ni logos, marcas, texto o caras reconocibles: las personas son personajes SURA genéricos, que no se parezcan a nadie real.${extra}`;
}
function refPrompt(p, t) {
  if (typeof t !== 'string' || !p || !/^(r|u)$/.test(p.id || '') || !F.ref || !F.ref.usar) return t;
  const b = refBloque();
  if (!b) return t;
  t = refQuienes(t);
  if (/^REFERENCIA DE ESTILO:[^\n]*/m.test(t)) return t.replace(/^REFERENCIA DE ESTILO:[^\n]*/m, m => `${m}\n\n${b}`);
  if (/\nACABADO:/.test(t)) return t.replace(/\nACABADO:/, `\n${b}\n\nACABADO:`);
  return t + '\n\n' + b;
}
// el personaje sale de la foto: sus rasgos se fijan (no se personalizan) salvo que el usuario pida hacerlo a mano
function refManda(i) {
  if (!F.ref || !F.ref.usar || F.ref.manual) return false;
  const k = F.ref.toma || 'todo';
  return k === 'todo' || (k === 'personaje' && i === 0);
}
function refTomaPj(i) { const k = F.ref && F.ref.usar ? F.ref.toma || 'todo' : ''; return k === 'todo' || (k === 'personaje' && i === 0); }
function refPjNota() {
  return `<p class="ref-pj-nota"><span>Estás personalizando a mano: lo que elijas aquí manda sobre tu imagen.</span><button type="button" data-ref-auto>Tomarlo de mi imagen</button></p>`;
}
function refQuienes(t) {
  if (!F.ref || !F.ref.usar || F.ref.manual) return t;
  return t.replace(/^(\d+)\. ([^\n]*)$/mg, (m, n, resto) => {
    if (!/\bpiel\b/.test(resto) || !refManda(+n - 1)) return m;
    const ex = (resto.match(/expresi[oó]n [^.;]*/) || [''])[0];
    const quien = F.ref.toma === 'todo' ? `la persona ${n} de mi foto (contando de izquierda a derecha)` : 'la persona de mi foto';
    return `${n}. ${quien}, tal como se ve allí: género, edad aproximada, tono de piel, cabello, barba, complexión, ropa y accesorios iguales a la foto, llevados al estilo SURA${ex ? '; ' + ex : ''}.`;
  });
}
function refArreglo() {
  const k = F.ref && REF_TOMAS[F.ref.toma] ? F.ref.toma : 'todo';
  return `Edita la imagen anterior: acércala más a mi imagen de referencia en ${REF_TOMAS[k].arr}, sin perder el estilo SURA (trazo, paleta, formas planas, grano). No cambies nada más.`;
}
// en interiores, las tomas y bloques que hablan de calle, pasto o cielo se dicen con lo que hay en una habitación
function interiorTxt(t) {
  if (S.pz.e && S.fam !== 'spot' && S.fondo === 'interior') {
    t = t.replace('se ve mucho piso alrededor (calle, arena o pasto)', 'se ve mucho piso alrededor (el piso de la habitación, con tapete y muebles vistos desde arriba)').replace('casi no se ve el cielo', 'no se ve el techo')
      .replace(/\(con esta cámara casi no hay cielo: [^)]*\)|\(cielo, pared o paisaje lejano con muy poco detalle\)/, '(pared lisa o piso liso del interior, con muy poco detalle)')
      .replace('Arriba fundido a blanco, sin cielo pintado.', 'La parte alta de la pared se funde a blanco.')
      .replace(/ Cielo de (día|atardecer|noche):/, ' Por la ventana se ve el cielo de $1:').replace('se ven techos, cabezas y hombros', 'se ven cabezas, hombros y muebles').replace('(líneas de la calle, olas, caminos)', '(baldosas, tapete, muebles vistos desde arriba)').replace('pasto, arena, una llanta o unos zapatos', 'el piso, un tapete o unos zapatos')
      .replace('algunos edificios o árboles del fondo solo en línea; vegetación del banco', 'por la ventana, edificios o árboles claros y solo en línea; plantas del banco');
  }
  return t;
}
// cámara: va arriba, con el nombre que entiende el modelo, y desactiva la regla fija del horizonte
const CAM_EN = {gpg: 'extreme wide shot', pg: 'full shot', pa: 'cowboy shot', pm: 'medium shot', pp: 'close-up', pd: 'extreme close-up (detail shot)'};
const CAM_ANG = {
  c_picado: ['high-angle shot, la cámara mira hacia abajo en diagonal (unos 45 grados)', 'alto, cerca del borde superior o fuera del cuadro', 'desde arriba en tres cuartos: se ven el techo y el capó'],
  c_cenital: ["top-down overhead shot (bird's-eye view, 90 grados)", 'fuera del cuadro: no se ve el cielo ni el horizonte', 'desde arriba, de techo completo, como un rectángulo'],
  c_contra: ["low-angle shot (worm's-eye view), la cámara mira hacia arriba", 'muy bajo, cerca del borde inferior; el cielo ocupa buena parte del cuadro', 'desde abajo: las llantas y la parte baja de la carrocería se ven grandes'],
  c_ras: ['ground-level shot, la cámara casi toca el piso', 'muy bajo, casi a ras del piso', 'desde el piso: las llantas se ven enormes'],
  c_isometrica: ['isometric view, vista en diagonal desde arriba sin punto de fuga', 'no hay horizonte: es una vista isométrica', 'en vista isométrica, como un juguete de maqueta'],
  c_planeta: ['tiny planet view', 'curvo: el piso se dobla en un círculo', 'apoyado sobre la curva del piso']
};
function camaraPrompt(p, t) {
  if (typeof t !== 'string' || !p) return t;
  const tm = distTm(), cr = creaTm();
  if (!/^(r|u)$/.test(p.id || '')) {
    // modos por pasos: la toma va en el paso de composición; se le agrega el horizonte y el aviso de las referencias
    const a = CAM_ANG[cr];
    if (a && cr && CREATIVAS[cr]) {
      t = t.replace(/^- Altura de los ojos: [^\n]*/m, `- Altura de los ojos: aquí la cámara NO está a la altura de los ojos (${CREATIVAS[cr][0]}, en inglés ${a[0]}). ${S.pz.v ? 'Personas y vehículo siguen' : 'Las personas siguen'} exactamente la misma perspectiva del fondo.`);
      if (p.id === 'e' && !/CÁMARA DEL FONDO/.test(t)) t = t.replace(/\n(FORMATO: )/, `\nCÁMARA DEL FONDO (dibuja el fondo ya con esta cámara; ${S.pz.v ? 'las personas y el vehículo se agregan' : 'las personas se agregan'} después con la misma): ${CREATIVAS[cr][2]} En inglés: ${a[0]}. Horizonte: ${a[1]}. Esto manda sobre la regla del horizonte a la altura de los ojos y sobre la vista que describa el lugar.\n$1`);
    }
    return a && /^TOMA CREATIVA \(/m.test(t) ? t.replace(/^(TOMA CREATIVA \([^\n]*)/m, `$1\nEn inglés: ${a[0]}. Horizonte: ${a[1]}. Esta cámara reemplaza la regla del horizonte a la altura de los ojos de las instrucciones del proyecto; copia el estilo de las referencias, nunca su ángulo de cámara.`) : t;
  }
  const bloques = [];
  t = t.replace(/\n\n(TOMA(?: CREATIVA)? \([^\n]*)/g, (_, b) => { bloques.push(b); return ''; });
  if (!bloques.length) return t;
  const ang = CAM_ANG[cr];
  const nombre = [ang ? ang[0] : '', CAM_EN[tm] || ''].filter(Boolean).join(' + ');
  let cam = `CÁMARA (lo segundo más importante; revísalo antes de entregar${nombre ? `; en inglés: ${nombre}` : ''}):\n${bloques.join('\n')}`;
  if (!ang && cr && /^(aerea|contrapicado)$/.test(S.fondo)) cam += '\nEsta cámara manda sobre la vista que describa DÓNDE.';
  if (ang) {
    cam += `\nHorizonte: ${ang[1]}. Esta cámara reemplaza la regla del horizonte a la altura de los ojos de las instrucciones del proyecto y manda sobre la vista que describa DÓNDE.`;
    if (S.pz.v) cam += ` El vehículo se ve ${/moto|scooter/i.test(F.vtipo || '') ? ang[2].replace('se ven el techo y el capó', 'se ven el asiento, el tanque y el manubrio').replace('de techo completo, como un rectángulo', 'como una silueta alargada vista desde encima') : ang[2]} (esto manda sobre la vista del bloque VEHÍCULO).`;
    if (/^c_(picado|cenital|isometrica)$/.test(cr) && S.fondo !== 'interior') {
      const hora = {dia: 'de día', noche: 'de noche', atardecer: 'al atardecer'}[S.cielo];
      if (hora) t = t.replace(/ Cielo de (día|noche|atardecer)[^.]*\./, cr === 'c_picado' ? ` Es ${hora}: con esta cámara el cielo casi no se ve (como mucho una franja arriba), así que la hora se nota en los colores y la luz del piso.` : ` Es ${hora}: con esta cámara no se ve el cielo, así que la hora se nota en los colores y la luz del piso.`)
                     .replace(/en el cielo de (día|noche|atardecer)[^;]*; /, cr === 'c_picado' ? 'en la franja de cielo si se ve; ' : '');
    }
    if (/^c_(picado|cenital|isometrica)$/.test(cr)) t = t.replace('(cielo, pared o paisaje lejano con muy poco detalle)', '(con esta cámara casi no hay cielo: piso liso de calle, pasto o arena, o una pared, con muy poco detalle)');
    cam += ' Las ilustraciones del banco que adjunto están dibujadas a la altura de los ojos: copia su estilo, nunca su ángulo de cámara.';
    // el piso que se ve con la cámara alta es el del lugar (después de que el espacio para texto ya habla de piso)
    if (/^c_(picado|cenital|isometrica)$/.test(cr) && S.fondo !== 'interior') {
      const piso = S.fondo === 'playa' ? 'arena y orilla' : /^(rural|atardecer|frente)$/.test(S.fondo) ? 'carretera, pasto o camino' : 'calle, andén y cruces';
      cam = cam.replace('se ve mucho piso alrededor (calle, arena o pasto)', `se ve mucho piso alrededor (${piso})`);
      t = t.replace('piso liso de calle, pasto o arena, o una pared', `piso liso de ${piso.split(/,| y /)[0]} o una pared`);
    }
  }
  // justo después del bloque de TRAZO, para que se lea al principio
  if (/\n\nIlustración editorial/.test(t)) return t.replace(/\n\nIlustración editorial/, '\n\n' + cam + '\n\nIlustración editorial');
  if (/^LO MÁS IMPORTANTE · TRAZO[^\n]*$/m.test(t)) return t.replace(/^(LO MÁS IMPORTANTE · TRAZO[^\n]*)$/m, `$1\n\n${cam}`);
  return /^TÍTULO DE ESTE CHAT/.test(t) ? t.replace(/\n\n/, `\n\n${cam}\n\n`) : cam + '\n\n' + t;
}
