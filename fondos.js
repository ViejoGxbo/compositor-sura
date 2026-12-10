/* Fondos esquemáticos: bocetos de línea de cada tipología de la Guía de fondos.
   Solo indican perspectiva, horizonte y volúmenes; nada de imagen. */
(() => {
const r = n => Math.round(n * 10) / 10;

// Fachadas en perspectiva hacia un punto de fuga (vx, vy) desde un lado.
function fachadas(lado, vx, vy, base0, bloques) {
  let s = '';
  const X = x => lado === 'izq' ? x : 200 - x;
  const k = x => (vx - x) / vx;                       // 1 en el borde, 0 en el punto de fuga
  const baseY = x => base0 + (vy - base0) * (1 - k(x));
  bloques.forEach(([x0, x1, alto, techo, pisos]) => {
    const b0 = baseY(x0), b1 = baseY(x1), t0 = b0 - alto * k(x0), t1 = b1 - alto * k(x1);
    s += `<path d="M${r(X(x0))} ${r(b0)} L${r(X(x1))} ${r(b1)} L${r(X(x1))} ${r(t1)} L${r(X(x0))} ${r(t0)} Z"/>`;
    for (let p = 1; p < pisos; p++) {
      const f = p / pisos;
      s += `<path class="fino" d="M${r(X(x0))} ${r(b0 - (b0 - t0) * f)} L${r(X(x1))} ${r(b1 - (b1 - t1) * f)}"/>`;
    }
    const xm = (x0 + x1) / 2, ym = (t0 + t1) / 2;
    if (techo) s += `<path d="M${r(X(x0))} ${r(t0)} L${r(X(xm))} ${r(ym - techo * k(xm))} L${r(X(x1))} ${r(t1)}"/>`;
    // una ventana por fachada
    const wx0 = x0 + (x1 - x0) * .3, wx1 = x0 + (x1 - x0) * .6;
    const by0 = baseY(wx0), by1 = baseY(wx1);
    s += `<path class="fino" d="M${r(X(wx0))} ${r(by0 - alto * k(wx0) * .62)} L${r(X(wx1))} ${r(by1 - alto * k(wx1) * .62)} L${r(X(wx1))} ${r(by1 - alto * k(wx1) * .42)} L${r(X(wx0))} ${r(by0 - alto * k(wx0) * .42)} Z"/>`;
  });
  return s;
}
const arbol = (x, y, h, rr) => `<path d="M${x} ${y} V${y - h}"/><circle cx="${x}" cy="${y - h - rr * .7}" r="${rr}"/>`;
const palma = (x, y, h) => `<path d="M${x} ${y} Q${x + 2} ${y - h / 2} ${x + 1} ${y - h}"/><path d="M${x + 1} ${y - h} q-6 -1 -9 4 M${x + 1} ${y - h} q6 -1 9 4 M${x + 1} ${y - h} q-3 -5 -8 -5 M${x + 1} ${y - h} q3 -5 8 -5"/>`;
const horizonte = y => `<path class="hz" d="M0 ${y} H200"/>`;

const D = {
  calle: () => {
    const vx = 100, vy = 50;
    let s = horizonte(vy);
    s += `<path d="M62 100 L${vx - 2} ${vy} M138 100 L${vx + 2} ${vy}"/><path class="fino" d="M30 100 L${vx - 4} ${vy} M170 100 L${vx + 4} ${vy}"/><path class="guia" d="M100 100 V${vy}"/>`;
    s += fachadas('izq', vx, vy, 96, [[0, 30, 62, 10, 3], [30, 52, 46, 8, 2], [52, 70, 52, 0, 3], [70, 84, 38, 6, 2]]);
    s += fachadas('der', vx, vy, 96, [[0, 26, 56, 0, 3], [26, 50, 66, 9, 3], [50, 68, 44, 7, 2], [68, 84, 40, 0, 2]]);
    s += arbol(112, 66, 8, 7);
    return s;
  },
  avenida: () => {
    const vx = 100, vy = 46;
    let s = horizonte(vy);
    s += `<path d="M18 100 L${vx - 3} ${vy} M182 100 L${vx + 3} ${vy}"/><path class="guia" d="M72 100 L${vx - 1} ${vy} M128 100 L${vx + 1} ${vy}"/>`;
    s += `<path d="M95 ${vy} V12 H105 V${vy}"/><path class="fino" d="M95 22 H105 M95 32 H105 M100 12 V6"/>`;
    s += fachadas('izq', vx, vy, 92, [[0, 26, 88, 0, 6], [26, 50, 70, 0, 5], [50, 72, 80, 0, 5], [72, 88, 58, 0, 4]]);
    s += fachadas('der', vx, vy, 92, [[0, 22, 76, 0, 5], [22, 48, 92, 0, 6], [48, 70, 64, 0, 4], [70, 88, 70, 0, 4]]);
    [12, 34, 166, 188].forEach((x, i) => { s += arbol(x, 97 - (i % 2) * 4, 7, 6); });
    return s;
  },
  aerea: () => {
    let s = `<path d="M0 24 L18 14 L34 21 L56 8 L78 20 L98 12 L122 22 L146 10 L170 19 L200 13"/>${horizonte(24)}`;
    s += `<path d="M58 52 H142 L168 96 H32 Z"/><path class="fino" d="M100 52 L100 96 M45 74 H155 M74 52 L60 96 M126 52 L140 96"/>`;
    s += `<circle cx="100" cy="74" r="7"/>`;
    for (let i = 0; i < 9; i++) s += `<circle class="fino" cx="${40 + i * 15}" cy="${40 + (i % 2) * 4}" r="4"/>`;
    s += `<path d="M0 30 H34 V100 H0 M200 26 H166 V100 H200"/><path class="fino" d="M0 44 H34 M0 58 H34 M0 72 H34 M0 86 H34 M166 40 H200 M166 54 H200 M166 68 H200 M166 82 H200 M17 30 V100 M183 26 V100"/>`;
    return s;
  },
  rural: () => {
    let s = `<path d="M0 46 Q30 26 62 42 Q92 24 132 40 Q164 28 200 42"/>${horizonte(50)}`;
    for (let x = 8; x < 200; x += 16) s += arbol(x, 64, 6 + (x % 3) * 2, 4 + (x % 2));
    s += arbol(170, 66, 10, 11);
    s += `<path d="M0 72 H200 M0 76 H200"/>`;
    for (let x = 4; x < 200; x += 12) s += `<path class="fino" d="M${x} 70 V80"/>`;
    s += `<path d="M0 86 H200"/><path class="guia" d="M0 93 H200"/>`;
    return s;
  },
  playa: () => {
    let s = horizonte(48);
    s += `<path d="M138 48 Q160 22 200 28"/>${palma(150, 48, 14)}${palma(166, 44, 16)}${palma(182, 40, 13)}`;
    for (let y = 54; y < 68; y += 5) for (let x = 6 + (y % 2) * 8; x < 196; x += 22) s += `<path class="fino" d="M${x} ${y} h8"/>`;
    s += `<path d="M0 72 Q10 67 20 72 T40 72 T60 72 T80 72 T100 72 T120 72 T140 72 T160 72 T180 72 T200 72"/>`;
    for (let i = 0; i < 14; i++) s += `<circle class="fino" cx="${10 + i * 14}" cy="${84 + (i % 3) * 5}" r=".8"/>`;
    return s;
  },
  atardecer: () => {
    let s = `<circle cx="146" cy="36" r="10"/><path d="M0 52 Q26 28 56 46 Q84 30 112 48 Q146 30 200 50"/>${horizonte(56)}`;
    s += `<path class="fino" d="M0 62 H200 M14 59 h20 M70 60 h26 M130 59 h22"/><path d="M0 66 H200"/>`;
    s += arbol(18, 88, 12, 10) + arbol(36, 92, 9, 8);
    for (let i = 0; i < 16; i++) s += `<circle class="fino" cx="${60 + i * 9}" cy="${78 + (i % 4) * 5}" r=".9"/>`;
    return s;
  },
  contrapicado: () => {
    let s = `<path d="M60 100 L60 58 L108 44 L108 100"/><path d="M52 60 L84 40 L116 42"/><path class="fino" d="M60 72 L108 62 M60 86 L108 80"/>`;
    s += `<path d="M108 100 V40 L160 28 V100"/><path d="M100 44 L134 20 L168 26"/><path class="fino" d="M108 56 L160 46 M108 72 L160 64 M108 88 L160 82"/>`;
    s += `<path d="M160 100 V26 L200 18"/><path d="M154 28 L180 10 L200 8"/>`;
    s += `<path d="M0 100 Q-4 78 12 74 Q14 58 30 62 Q42 54 50 68 Q62 70 58 86 Q64 96 56 100 Z"/>`;
    s += `<circle class="fino" cx="150" cy="10" r="1"/><path class="hz" d="M0 100 H200"/>`;
    return s;
  },
  marco: () => {
    let s = `<path class="fino" d="M0 44 Q30 30 60 40 Q100 26 140 38 Q170 30 200 40"/>${horizonte(48)}`;
    s += `<path class="fino" d="M30 48 V38 H44 V48 M48 48 V34 H58 V48 M140 48 V36 H152 V48 M160 48 V40 H172 V48"/>`;
    s += arbol(80, 50, 4, 4) + arbol(110, 50, 5, 5);
    s += `<path d="M0 66 H200 M0 70 H200 M0 100 H200"/>`;
    for (let x = 6; x < 200; x += 9) s += `<path d="M${x} 70 V100"/>`;
    return s;
  },
  interior: () => {
    let s = `<path d="M0 70 H200"/><path class="fino" d="M0 66 H200"/>`;
    s += `<path d="M118 14 H172 V54 H118 Z M145 14 V54 M118 34 H172"/><path class="fino" d="M114 56 H176"/>`;
    s += `<path d="M22 70 L25 58 H39 L42 70"/><circle cx="32" cy="48" r="7"/><circle cx="26" cy="42" r="5"/><circle cx="38" cy="41" r="5"/>`;
    s += `<path class="fino" d="M60 70 V40 H86 V70 M82 56 h2"/>`;
    s += `<path class="guia" d="M0 100 L60 70 M200 100 L150 70"/>`;
    return s;
  },
  cabina: () => {
    // paisaje visto por el parabrisas
    let s = `<path class="fino" d="M34 50 Q60 38 84 46 Q110 34 140 44 Q156 38 168 46"/>${horizonte(52)}`;
    s += `<path class="guia" d="M92 66 L100 52 L108 66"/>` + arbol(60, 56, 4, 4) + arbol(146, 56, 5, 5);
    // techo, parales y parabrisas
    s += `<path d="M0 0 V22 Q100 2 200 22 V0"/><path d="M0 22 L24 66 M200 22 L176 66"/>`;
    s += `<path class="fino" d="M30 22 Q100 8 170 22"/>`;
    // retrovisor con adorno colgante
    s += `<path d="M100 10 V16"/><rect x="82" y="16" width="36" height="9" rx="4"/><path class="fino" d="M104 25 q2 6 -1 11"/><circle cx="103" cy="38" r="1.6"/>`;
    // tablero, rejillas y pantalla
    s += `<path d="M0 66 Q100 58 200 66 V100 H0 Z"/><path class="fino" d="M0 72 Q100 64 200 72"/>`;
    s += `<rect x="86" y="72" width="28" height="16" rx="2"/><path class="fino" d="M90 80 L98 76 L104 84 L110 78 M72 74 H80 M72 78 H80 M72 82 H80 M120 74 H128 M120 78 H128 M120 82 H128"/>`;
    // volante
    s += `<path d="M34 100 Q34 72 62 72 Q86 72 88 96"/>`;
    // asientos delanteros con las cabezas de las personas, vistos desde atrás
    s += `<circle cx="34" cy="50" r="13"/><path d="M8 100 V70 Q8 60 22 60 H46 Q60 60 60 70 V100"/><path class="fino" d="M22 60 V54 M46 60 V54"/>`;
    s += `<circle cx="166" cy="50" r="13"/><path d="M140 100 V70 Q140 60 154 60 H178 Q192 60 192 70 V100"/><path class="fino" d="M154 60 V54 M178 60 V54"/>`;
    return s;
  }
};

function svg(tipo) {
  const f = D[tipo] || D.calle;
  return `<svg class="boceto" viewBox="0 0 200 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${f()}</svg>`;
}
window.FondosWire = {svg};
})();
