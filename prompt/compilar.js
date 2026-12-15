/* prompt-compiler: la cadena que envuelve el texto del motor, en orden.
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js. */
function compilarPrompt(base) {
  return p => { const r = camaraPrompt(p, coherenciaPrompt(p, refPrompt(p, granoPrompt(p, luzPrompt(p, pulirPrompt(p, ajustarPrompt(p, base(p)))))))); return typeof r === 'string' ? placaMoto(p, fundidoPrompt(p, solPrompt(p, interiorTxt(r)))) : r; };
}
