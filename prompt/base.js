/* Base compartida del armado del prompt.
   Cargado antes de app.js: todo lo de aquí es global. Usa M, S y F de prompt/base.js. */
const M = window.Motor, S = M.S, F = M.F;
const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
