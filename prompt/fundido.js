/* fundido: la parte de arriba de la imagen se disuelve en blanco, a cualquier hora (F.fundido).
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js y solPos de prompt/sol.js. */
if (!('fundido' in F)) F.fundido = false;
// antes era un cielo más ("blanco"); ahora es un cielo de día con el fundido puesto
function normCielo() { if (S.cielo === 'blanco') { S.cielo = 'dia'; F.fundido = true; } }
const FUND_ALTO = 34;   // % del cuadro final que ocupa el paso de blanco a cielo
const FUND_CIELO = {
  dia:       'Cielo de día: blanco puro arriba que pasa a azul claro hacia el horizonte, con pocas nubes planas color crema solo en la parte azul.',
  atardecer: 'Cielo de atardecer: blanco puro arriba que pasa a naranja (#FFA65D) y, en el horizonte, a amarillo pálido y crema; sol como círculo plano coral, sin halo ni rayos.',
  noche:     'Cielo de noche: blanco puro arriba que pasa a azul SURA y a azul profundo con grano hacia el horizonte; estrellas como puntos pequeños solo en la parte azul.',
  alto:      'Cielo de día: blanco puro arriba que pasa a azul claro hacia el horizonte, con pocas nubes planas color crema solo en la parte azul y el sol alto como círculo plano amarillo cálido, sin halo ni rayos.',
  tarde:     'Cielo de media tarde: blanco puro arriba que pasa a azul claro y, cerca del horizonte, a crema y amarillo pálido; el sol como círculo plano amarillo cálido, sin halo ni rayos.',
  bajo:      'Cielo de atardecer: blanco puro arriba que pasa a naranja (#FFA65D) y, en el horizonte, a amarillo pálido y crema; sol como círculo plano coral, sin halo ni rayos.',
  ocaso:     'Cielo de ocaso: blanco puro arriba que pasa a coral intenso, luego a naranja (#FFA65D) y a amarillo pálido solo en la franja del horizonte; el sol como círculo plano coral, muy bajo, casi tocando el horizonte, sin halo ni rayos; lo lejano en lavanda.'
};
function fundidoPrompt(p, t) {
  if (typeof t !== 'string' || !p || !F.fundido || S.fam === 'spot' || !/^(r|u|e)$/.test(p.id || '')) return t;
  const cr = creaTm(), c = S.cielo || 'dia', arriba = /^c_(picado|cenital|isometrica)$/.test(cr);
  const recorte = /se recortará a|para recortar a/.test(t);
  const alto = recorte ? solEnImagen({x: 50, y: FUND_ALTO}).y : FUND_ALTO;
  const medida = `el ${alto} % superior de la imagen${recorte ? ' completa que generas' : ''}`;
  const comun = 'Es un degradado suave con grano (puntitos de dos colores), no una franja, un marco ni una nube, y va de lado a lado.';
  let b;
  if (S.fondo === 'interior') b = `la parte alta de la pared se disuelve en blanco puro (#FFFFFF) hasta el borde de arriba; el paso ocupa más o menos ${medida}. ${comun}`;
  else if (/^(cabina|parabrisas)$/.test(S.fondo)) b = `${medida} se disuelve en blanco puro (#FFFFFF) hasta el borde de arriba, sin tapar ninguna cara. ${comun}`;
  else if (arriba) b = `con esta cámara casi no hay cielo, así que lo más lejano, en ${medida}, se disuelve en blanco puro (#FFFFFF) hasta el borde de arriba. ${comun}`;
  else {
    const key = solManda() && solSeVe() ? solPos().nivel : c;
    t = t.replace(/Cielo de (?:día|media tarde|atardecer|ocaso|noche)[^\n]*?(?= Capas de profundidad|\n|$)/, () => FUND_CIELO[key] || FUND_CIELO.dia);
    const nombre = {noche: 'azul de la noche', atardecer: 'color del atardecer', dia: 'azul del día'}[c] || 'color del cielo';
    b = `el cielo es blanco puro (#FFFFFF) en el borde de arriba y el ${nombre} aparece poco a poco hacia abajo; el paso ocupa más o menos ${medida}. Los edificios y árboles altos que llegan hasta ahí también se disuelven en el blanco. ${comun}${c === 'noche' ? ' El blanco no ilumina la escena: debajo sigue siendo de noche.' : c === 'atardecer' ? ' Debajo, la escena conserva toda la luz cálida.' : ''}`;
    // el sol o la luna que queda sobre la parte blanca se tiene que distinguir
    if (solSeVe() && solPos().y < FUND_ALTO) b += ` ${c === 'noche' ? 'La luna' : 'El sol'} queda sobre esa zona clara y se distingue bien como un círculo plano de color, sin desvanecerse.`;
    t = t.replace('La luna es un círculo plano crema, sin halo.', 'La luna es un círculo plano amarillo pálido, sin halo.')
         .replace(/en el cielo de (?:día|media tarde|atardecer|ocaso|noche), del [^;]*(?=;)/, `en el paso del blanco al ${nombre}, que es donde más se nota, y en el cielo hasta el horizonte`);
  }
  b = 'FUNDIDO A BLANCO ARRIBA (obligatorio; revísalo antes de entregar): ' + b;
  if (/^DÓNDE:[^\n]*$/m.test(t)) return t.replace(/^DÓNDE:[^\n]*$/m, m => m + '\n' + b);
  return /\nFORMATO: /.test(t) ? t.replace(/\nFORMATO: /, () => `\n${b}\nFORMATO: `) : t + '\n\n' + b;
}
