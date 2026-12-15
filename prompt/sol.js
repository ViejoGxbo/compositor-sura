/* sol: la posición del sol que se deja en el tablero y la luz que le toca según su altura.
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js.
   F.sol = {x, y} en % del cuadro (0,0 = esquina superior izquierda); null = sin colocar a mano. */
if (!('sol' in F)) F.sol = null;
const SOL_AR = {banner: 2, '16:9': 16 / 9, '1:1': 1, '4:5': 4 / 5, '9:16': 9 / 16};
const SOL_LIM = {x0: 4, x1: 96, y0: 7, y1: 58};
const SOL_BAJO = 40;   // de aquí para abajo el cielo pasa a atardecer
const SOL_NIVEL = {
  alto:  {n: 'Sol alto', frase: 'con el sol alto', hora: 'a pleno día', sombra: 'corta'},
  tarde: {n: 'Media tarde', frase: 'a media tarde', hora: 'a media tarde', sombra: 'de largo medio'},
  bajo:  {n: 'Atardecer', frase: 'con el sol bajo', hora: 'al atardecer', sombra: 'larga'},
  ocaso: {n: 'Ocaso', frase: 'en pleno ocaso', hora: 'en el ocaso, con el sol a punto de ocultarse', sombra: 'muy larga'}
};
const solNivel = y => y < 24 ? 'alto' : y < SOL_BAJO ? 'tarde' : y < 51 ? 'bajo' : 'ocaso';
// posición que se ve en el tablero; si se cambia el cielo a mano, la altura se acomoda a ese cielo
function solPos() {
  const c = S.cielo || 'dia', fijo = !!F.sol;
  let x = fijo ? F.sol.x : 76, y = fijo ? F.sol.y : (c === 'atardecer' ? 46 : 30);
  if (fijo && c === 'dia' && y >= SOL_BAJO) y = 20;
  if (fijo && c === 'atardecer' && y < SOL_BAJO) y = 46;
  return {x, y, fijo, nivel: solNivel(y)};
}
const solLado = x => x < 40 ? 'izquierda' : x > 60 ? 'derecha' : 'centro';
// el sol puesto a mano manda en la luz de día y de atardecer
const solManda = () => !!F.sol && S.fam !== 'spot' && /^(dia|atardecer)$/.test(S.cielo || 'dia');
// ¿el astro se dibuja? (no en interiores, vistas pegadas al carro, cámaras desde arriba ni con el cielo en blanco)
const solSeVe = () => !!F.sol && S.fam !== 'spot' && S.cielo !== 'blanco' && !/^(interior|cabina|parabrisas|aerea)$/.test(S.fondo) && !/^c_(picado|cenital|isometrica|planeta)$/.test(creaTm());
// la imagen se genera en 3:2, 1:1 o 2:3 y después se recorta: el % del tablero se pasa a la imagen completa
function solEnImagen(pos) {
  const r = SOL_AR[F.fmt] || 1.5, g = r > 1.1 ? 1.5 : r < .9 ? 2 / 3 : 1;
  return {x: Math.round(r < g ? 50 + (pos.x - 50) * r / g : pos.x), y: Math.round(r > g ? 50 + (pos.y - 50) * g / r : pos.y), recorta: Math.abs(r - g) > .02};
}
const SOL_CIELO = {
  alto:  'Cielo de día: degradado suave de azul claro a casi blanco, con pocas nubes planas color crema y el sol alto como círculo plano amarillo pálido, sin halo ni rayos.',
  tarde: 'Cielo de media tarde: degradado de azul claro arriba a crema y amarillo pálido cerca del horizonte, con pocas nubes planas color crema y el sol como círculo plano amarillo cálido, sin halo ni rayos.',
  bajo:  'Cielo de atardecer: degradado de naranja (#FFA65D) arriba a amarillo pálido y crema en el horizonte, sol como círculo plano coral, sin halo ni rayos, y nubes planas crema.',
  ocaso: 'Cielo de ocaso: degradado de coral intenso arriba a naranja (#FFA65D), con amarillo pálido solo en la franja del horizonte; el sol como círculo plano coral, muy bajo, casi tocando el horizonte, sin halo ni rayos; lo lejano en lavanda y todo el ambiente más oscuro que en el atardecer.'
};
const SOL_GRANO = {
  tarde: 'en el cielo de media tarde, del azul claro arriba al crema y amarillo pálido del horizonte',
  ocaso: 'en el cielo de ocaso, del coral arriba al naranja y amarillo pálido del horizonte'
};
function solBloque(recorte) {
  const pos = solPos(), im = recorte ? solEnImagen(pos) : {x: Math.round(pos.x), y: Math.round(pos.y), recorta: false}, luna = S.cielo === 'noche', l = solLado(pos.x);
  const astro = luna ? 'la luna' : 'el sol', A = luna ? 'LA LUNA' : 'EL SOL';
  const alto = pos.y < 24 ? 'arriba' : pos.y < SOL_BAJO ? 'a media altura del cielo' : pos.y < 51 ? 'bajo, cerca del horizonte' : 'muy bajo, casi tocando el horizonte';
  const lado = l === 'centro' ? 'hacia el centro' : `hacia la ${l}`;
  const enTexto = (F.texto === 'parte superior' && pos.y <= 30) || (F.texto === 'mitad izquierda' && pos.x <= 40) || (F.texto === 'mitad derecha' && pos.x >= 60);
  return `POSICIÓN DE${luna ? ' LA LUNA' : 'L SOL'} (obligatoria; revísala antes de entregar): el centro de${luna ? ' la luna' : 'l sol'} va al ${im.x} % del ancho contando desde el borde izquierdo y al ${im.y} % del alto contando desde el borde superior${im.recorta ? ', medido en la imagen completa que generas, antes del recorte' : ''}: ${alto}, ${lado}. ${luna ? 'La luna es un círculo plano crema, sin halo. ' : ''}Solo hay un${luna ? 'a luna' : ' sol'}, se ve complet${luna ? 'a' : 'o'} y nada ${luna ? 'la' : 'lo'} tapa: acomoda edificios, árboles y nubes alrededor. No ${luna ? 'la' : 'lo'} centres ni ${luna ? 'la' : 'lo'} muevas para equilibrar la composición.${enTexto ? ` Es lo único que puede quedar dentro del espacio para texto.` : ''}`;
}
// dirección de las sombras: el sol que se ve está frente a la cámara, así que caen hacia ella y hacia el lado contrario
function solSombra(pos) {
  const l = solLado(pos.x);
  if (pos.nivel === 'alto') return l === 'centro' ? 'justo debajo, apenas hacia la cámara' : `hacia la ${l === 'izquierda' ? 'derecha' : 'izquierda'}`;
  return l === 'centro' ? 'hacia la cámara' : `hacia la ${l === 'izquierda' ? 'derecha' : 'izquierda'} y hacia la cámara`;
}
function solPrompt(p, t) {
  if (typeof t !== 'string' || !p || !F.sol || S.fam === 'spot') return t;
  const id = p.id || '', pos = solPos(), manda = solManda(), ve = solSeVe();
  if (/^(r|u|e)$/.test(id)) {
    if (manda && ve) {
      t = t.replace(/Cielo de (?:día|atardecer)(?: en degradado|:)[^\n]*?(?:color crema|sin halo|nubes planas crema|crema en el horizonte)\.(?: Nubes planas color crema[^.\n]*\.)?/, () => SOL_CIELO[pos.nivel]);
      if (SOL_GRANO[pos.nivel]) t = t.replace(/en el cielo de (?:día|atardecer), del [^;]*(?=;)/, SOL_GRANO[pos.nivel]);
      if (creaTm() === 'c_contraluz') {
        t = t.replace('el sol bajo detrás de la acción', 'el sol detrás de la acción');
        if (pos.nivel === 'alto') t = t.replace('un cielo amplio en degradado cálido', 'un cielo amplio en degradado claro');
      }
    }
    if (ve) {
      const b = solBloque(/se recortará a|para recortar a/.test(t));
      if (/^DÓNDE:[^\n]*$/m.test(t)) t = t.replace(/^DÓNDE:[^\n]*$/m, m => m + '\n' + b);
      else if (/\nFORMATO: /.test(t)) t = t.replace(/\nFORMATO: /, () => `\n${b}\nFORMATO: `);
      else t += '\n\n' + b;
    }
  }
  if (manda && /^f[01]$/.test(id)) t = t.replace('todas hacia el mismo lado.', `todas ${solSombra(pos)}, ${{corta: 'cortas', 'de largo medio': 'de largo medio', larga: 'largas', 'muy larga': 'muy largas'}[SOL_NIVEL[pos.nivel].sombra]}${ve ? ', según el sol que ya está en el fondo; el sol no se mueve' : ''}.`);
  return t;
}
