/* Tablero jugable — Compositor SURA (Prototipo)
   Pointer Events (mouse + dedo), péndulo rAF, reglas emergentes, teclado completo y reduced-motion. */
(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const board = $('#board');
  const stageWorld = $('#stageWorld');
  const piecesLayer = $('#piecesLayer');
  const fxLayer = $('#fxLayer');
  const dragLayer = $('#dragLayer');
  const skyBtn = $('#skyBtn');
  const astro = $('#astro');
  const bubble = $('#bubble');
  const tray = $('#tray');
  const fraseEl = $('#fraseViva');
  const kbStatus = $('#kbStatus');
  const selloLista = $('#selloLista');
  const btnCopiar = $('#btnCopiar');
  const btnCamara = $('#btnCamara');
  const camLabel = $('#camLabel');
  const btnDado = $('#btnDado');
  const skyPillIco = $('#skyPillIco');
  const skyPillTxt = $('#skyPillTxt');
  const toastEl = $('#toast');

  const rmMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const sinMov = () => rmMQ.matches;

  /* ---------- Configuración de siluetas y casillas ---------- */
  const KINDS = [
    { kind: 'persona', label: 'Persona', color: '#0332C6' },
    { kind: 'nino',    label: 'Niño',    color: '#00AEC7' },
    { kind: 'perro',   label: 'Perro',   color: '#FF7768' },
    { kind: 'carro',   label: 'Carro',   color: '#031163' },
    { kind: 'moto',    label: 'Moto',    color: '#28318C' },
    { kind: 'arbol',   label: 'Árbol',   color: '#60D991' }
  ];

  const CAR_COLORS = [
    { hex: '#031163', dark: '#020B42', name: 'azul marino' },
    { hex: '#0332C6', dark: '#022291', name: 'azul SURA' },
    { hex: '#00AEC7', dark: '#008296', name: 'aqua' },
    { hex: '#FF7768', dark: '#D95547', name: 'coral' }
  ];

  const SLOTS = {
    'bg-izq': { id: 'bg-izq', row: 0, col: 0, x: 20, y: 74, scale: .70, label: 'al fondo, a la izquierda' },
    'bg-cen': { id: 'bg-cen', row: 0, col: 1, x: 50, y: 74, scale: .70, label: 'al fondo, al centro' },
    'bg-der': { id: 'bg-der', row: 0, col: 2, x: 80, y: 74, scale: .70, label: 'al fondo, a la derecha' },
    'fg-izq': { id: 'fg-izq', row: 1, col: 0, x: 20, y: 92, scale: 1.0, label: 'en primer plano, a la izquierda' },
    'fg-cen': { id: 'fg-cen', row: 1, col: 1, x: 50, y: 92, scale: 1.0, label: 'en primer plano, al centro' },
    'fg-der': { id: 'fg-der', row: 1, col: 2, x: 80, y: 92, scale: 1.0, label: 'en primer plano, a la derecha' }
  };
  const SLOT_GRID = [
    ['bg-izq', 'bg-cen', 'bg-der'],
    ['fg-izq', 'fg-cen', 'fg-der']
  ];
  const SLOT_LIST = Object.values(SLOTS);

  const SKIES = [
    { id: 'dia',       txt: 'de día',       pill: 'De día',       ico: 'ph-sun' },
    { id: 'atardecer', txt: 'al atardecer', pill: 'Al atardecer', ico: 'ph-sun-horizon' },
    { id: 'noche',     txt: 'de noche',     pill: 'De noche',     ico: 'ph-moon-stars' }
  ];

  const CAMS = [
    { id: 'normal', label: 'Normal',       frase: '' },
    { id: 'cerca',  label: 'Cerca',        frase: 'en primer plano cercano' },
    { id: 'abajo',  label: 'Desde abajo',  frase: 'vista desde abajo' },
    { id: 'arriba', label: 'Desde arriba', frase: 'vista desde arriba' }
  ];

  /* ---------- Estado ---------- */
  let nextId = 1;
  const state = {
    pieces: [],        // { id, kind, slot, mood, action, flip, colorIdx, inVehicle, riders:[], following, holding }
    skyIdx: 0,
    camIdx: 0,
    sunX: 76,          // 10..90 (% horizontal del cielo)
    selectedId: null,
    readyWas: false
  };

  const prevFrase = {};
  let kbGrab = null;   // { source: 'tray'|'board', kind, pieceId, slotId }
  let drag = null;

  const byId = id => state.pieces.find(p => p.id === id);
  const freePieces = () => state.pieces.filter(p => !p.inVehicle);
  const isHuman = k => k === 'persona' || k === 'nino';

  /* ---------- Siluetas SVG editoriales SURA (curvas Bezier limpias, 100 % planas, articuladas) ---------- */
  function svgSilueta(kind, opts = {}) {
    if (kind === 'persona') {
      const col = '#0332C6', dark = '#022290', acc = '#6D98FF', shoe = '#031163';
      return `<svg class="sil-svg" viewBox="0 0 96 144" aria-hidden="true">
        <g class="p-root" style="transform-origin:48px 138px">
          <!-- Pierna trasera (profundidad plana) -->
          <g class="p-leg-l" style="transform-origin:40px 84px">
            <path d="M34 82 Q33 106 34 130 L43 130 Q45 106 46 82 Z" fill="${dark}"/>
            <path d="M32 132 Q32 127 38 127 H45 Q50 127 50 132 Q50 137 45 137 H35 Q32 137 32 132 Z" fill="${shoe}"/>
            <rect x="34" y="135" width="15" height="2.4" rx="1.2" fill="#E6EEFF"/>
          </g>
          <!-- Pierna delantera -->
          <g class="p-leg-r" style="transform-origin:56px 84px">
            <path d="M50 82 Q51 106 53 130 L62 130 Q63 106 62 82 Z" fill="${col}"/>
            <path d="M52 132 Q52 127 58 127 H65 Q70 127 70 132 Q70 137 65 137 H55 Q52 137 52 132 Z" fill="${shoe}"/>
            <rect x="54" y="135" width="15" height="2.4" rx="1.2" fill="#E6EEFF"/>
          </g>
          <!-- Parte superior articulada -->
          <g class="p-upper" style="transform-origin:48px 84px">
            <!-- Brazo trasero -->
            <g class="p-arm-l" style="transform-origin:32px 46px">
              <path d="M35 42 Q24 44 21 60 L18 82 Q17 88 23 89 Q28 89 30 83 L34 62 Q37 50 37 44 Z" fill="${dark}"/>
              <circle cx="23" cy="87" r="5.5" fill="${acc}"/>
            </g>
            <!-- Torso estilizado tipo suéter editorial SURA -->
            <g class="p-torso">
              <path d="M34 40 Q48 36 62 40 Q68 42 66 56 L63 85 Q62 89 56 89 H40 Q34 89 33 85 L30 56 Q28 42 34 40 Z" fill="${col}"/>
              <path d="M40 40 Q48 47 56 40" fill="none" stroke="${acc}" stroke-width="3.2" stroke-linecap="round"/>
              <path d="M34 84 H62" stroke="${dark}" stroke-width="2.4" stroke-linecap="round" opacity=".55"/>
            </g>
            <!-- Brazo delantero -->
            <g class="p-arm-r" style="transform-origin:64px 46px">
              <path d="M61 42 Q72 44 75 60 L78 82 Q79 88 73 89 Q68 89 66 83 L62 62 Q59 50 59 44 Z" fill="${col}"/>
              <circle cx="73" cy="87" r="5.5" fill="${acc}"/>
            </g>
            <!-- Cabeza ovalada con silueta de peinado moderno (sin cara) -->
            <g class="p-head" style="transform-origin:48px 37px">
              <rect x="44" y="31" width="8" height="10" rx="4" fill="${dark}"/>
              <ellipse cx="48" cy="22" rx="12.5" ry="13.5" fill="${col}"/>
              <path d="M35 21 Q34 8 48 7 Q60 7 62 17 Q56 12 46 13 Q39 14 35 21 Z" fill="${shoe}"/>
              <circle cx="38" cy="14" r="5.5" fill="${shoe}"/>
            </g>
          </g>
        </g>
      </svg>`;
    }

    if (kind === 'nino') {
      const col = '#00AEC7', dark = '#008599', acc = '#8EE8F2', shoe = '#031163';
      return `<svg class="sil-svg" viewBox="0 0 88 124" aria-hidden="true">
        <g class="p-root" style="transform-origin:44px 118px">
          <g class="p-leg-l" style="transform-origin:37px 76px">
            <path d="M31 74 L32 109 L40 109 L42 74 Z" fill="${dark}"/>
            <path d="M30 112 Q30 107 36 107 H43 Q47 107 47 112 Q47 116 43 116 H33 Q30 116 30 112 Z" fill="${shoe}"/>
            <rect x="32" y="114" width="13" height="2.4" rx="1.2" fill="#FFFFFF"/>
          </g>
          <g class="p-leg-r" style="transform-origin:51px 76px">
            <path d="M46 74 L48 109 L56 109 L57 74 Z" fill="${col}"/>
            <path d="M47 112 Q47 107 53 107 H60 Q64 107 64 112 Q64 116 60 116 H50 Q47 116 47 112 Z" fill="${shoe}"/>
            <rect x="49" y="114" width="13" height="2.4" rx="1.2" fill="#FFFFFF"/>
          </g>
          <g class="p-upper" style="transform-origin:44px 76px">
            <g class="p-arm-l" style="transform-origin:29px 46px">
              <path d="M31 43 Q22 46 19 60 L17 75 Q17 80 22 80 Q27 80 28 75 L31 60 Z" fill="${dark}"/>
              <circle cx="22" cy="78" r="4.8" fill="${acc}"/>
            </g>
            <g class="p-torso">
              <path d="M30 42 Q44 38 58 42 Q63 45 61 58 L59 77 Q58 81 52 81 H36 Q30 81 29 77 L27 58 Q25 45 30 42 Z" fill="${col}"/>
              <rect x="29" y="57" width="30" height="5.5" rx="2.7" fill="${acc}" opacity=".75"/>
            </g>
            <g class="p-arm-r" style="transform-origin:59px 46px">
              <path d="M57 43 Q66 46 69 60 L71 75 Q71 80 66 80 Q61 80 60 75 L57 60 Z" fill="${col}"/>
              <circle cx="66" cy="78" r="4.8" fill="${acc}"/>
            </g>
            <g class="p-head" style="transform-origin:44px 39px">
              <rect x="40" y="34" width="8" height="8" rx="4" fill="${dark}"/>
              <circle cx="44" cy="23" r="14" fill="${col}"/>
              <path d="M30 22 Q30 8 44 8 Q57 8 58 19 Q51 14 42 15 Q35 16 30 22 Z" fill="${dark}"/>
              <path d="M40 9 Q46 2 52 7 Q46 10 40 9 Z" fill="${dark}"/>
            </g>
          </g>
        </g>
      </svg>`;
    }

    if (kind === 'perro') {
      const col = '#FF7768', dark = '#D95547', cream = '#FFF0EC', navy = '#031163';
      return `<svg class="sil-svg" viewBox="0 0 112 78" aria-hidden="true">
        <g class="p-root" style="transform-origin:56px 74px">
          <!-- Cola curva esponjosa -->
          <g class="p-tail" style="transform-origin:24px 38px">
            <path d="M26 40 Q10 35 8 18 Q8 11 14 13 Q20 15 21 26 Q22 33 28 36 Z" fill="${col}"/>
            <circle cx="13" cy="15" r="4.5" fill="${cream}"/>
          </g>
          <!-- Patas traseras (profundidad plana) -->
          <g class="p-leg-bl" style="transform-origin:32px 46px">
            <path d="M26 44 Q25 58 26 70 Q26 74 31 74 H35 Q38 74 37 70 L36 46 Z" fill="${dark}"/>
          </g>
          <g class="p-leg-fl" style="transform-origin:66px 46px">
            <path d="M61 44 L62 70 Q62 74 67 74 H71 Q74 74 73 70 L71 44 Z" fill="${dark}"/>
          </g>
          <!-- Cuerpo orgánico con pecho crema -->
          <g class="p-torso">
            <path d="M22 41 Q21 29 36 29 H64 Q79 29 80 41 Q80 54 66 54 Q52 52 38 54 Q23 55 22 41 Z" fill="${col}"/>
            <path d="M67 33 Q78 35 78 44 Q76 52 67 52 Q71 43 67 33 Z" fill="${cream}"/>
            <!-- Collarín lima SURA -->
            <path d="M67 27 Q76 29 79 37 L74 39 Q71 33 65 31 Z" fill="#E2E92D"/>
          </g>
          <!-- Patas delanteras -->
          <g class="p-leg-br" style="transform-origin:38px 48px">
            <path d="M32 45 Q31 59 33 70 Q33 74 38 74 H42 Q45 74 44 70 L42 46 Z" fill="${col}"/>
            <ellipse cx="40" cy="72.5" rx="4.5" ry="2.2" fill="${cream}"/>
          </g>
          <g class="p-leg-fr" style="transform-origin:72px 48px">
            <path d="M67 45 L68 70 Q68 74 73 74 H78 Q81 74 79 70 L77 45 Z" fill="${col}"/>
            <ellipse cx="76" cy="72.5" rx="4.5" ry="2.2" fill="${cream}"/>
          </g>
          <!-- Cabeza amigable con oreja caída y nariz plana -->
          <g class="p-head" style="transform-origin:75px 30px">
            <path d="M68 29 Q67 14 80 12 Q91 11 94 20 L103 22 Q107 23 106 28 Q105 33 98 33 L85 35 Q70 36 68 29 Z" fill="${col}"/>
            <path d="M76 14 Q68 18 70 30 Q74 33 78 29 Q81 21 79 15 Z" fill="${dark}"/>
            <ellipse cx="105" cy="24.5" rx="3.4" ry="2.6" fill="${navy}"/>
          </g>
        </g>
      </svg>`;
    }

    if (kind === 'carro') {
      const cc = CAR_COLORS[opts.colorIdx || 0];
      const col = cc.hex, dark = cc.dark;
      const riders = opts.riders || [];
      const ridersSvg = riders.slice(0, 2).map((r, idx) => {
        const rc = r.kind === 'nino' ? '#00AEC7' : '#0332C6';
        const rd = r.kind === 'nino' ? '#008599' : '#031163';
        const rx = idx === 0 ? 124 : 88;
        const rad = r.kind === 'nino' ? 8 : 9.5;
        return `<g class="c-rider-head">
          <path d="M${rx - 11} 45 Q${rx} 38 ${rx + 11} 45 V49 H${rx - 11} Z" fill="${rc}"/>
          <circle cx="${rx}" cy="${34 + (r.kind === 'nino' ? 1.5 : 0)}" r="${rad}" fill="${rc}"/>
          <path d="M${rx - rad} 33 Q${rx - rad} 24 ${rx} 24 Q${rx + rad} 24 ${rx + rad} 31 Q${rx + 2} 28 ${rx - rad} 33 Z" fill="${rd}"/>
        </g>`;
      }).join('');
      const wheel = (cx) => {
        const spokes = [0, 1, 2, 3, 4].map(i => {
          const a = i * 1.2566 - 1.57;
          return `<line x1="${cx}" y1="74" x2="${(cx + Math.cos(a) * 8.2).toFixed(1)}" y2="${(74 + Math.sin(a) * 8.2).toFixed(1)}" stroke="#031163" stroke-width="2" stroke-linecap="round"/>`;
        }).join('');
        return `<g class="c-wheel-${cx < 105 ? 'l' : 'r'}" style="transform-origin:${cx}px 74px">
          <circle cx="${cx}" cy="74" r="15.5" fill="#031163"/>
          <circle cx="${cx}" cy="74" r="9.5" fill="#DCE6FA"/>
          ${spokes}
          <circle cx="${cx}" cy="74" r="3.2" fill="#031163"/>
        </g>`;
      };
      return `<svg class="sil-svg" viewBox="0 0 210 96" aria-hidden="true">
        <g class="p-root" style="transform-origin:105px 90px">
          <g class="c-body" style="transform-origin:105px 68px">
            <!-- Haz plano de faro nocturno -->
            <polygon class="c-beam" points="198,52 276,30 276,84 198,66" fill="#E2E92D"/>
            <!-- Barra de techo sutil -->
            <rect x="64" y="13" width="68" height="4" rx="2" fill="${dark}"/>
            <!-- Carrocería SUV compacta aerodinámica -->
            <path d="M16 70 V50 Q16 42 25 40 L42 38 L58 19 Q64 14 76 14 H130 Q141 14 148 21 L168 40 L191 44 Q201 46 201 55 V68 Q201 75 193 75 H176 A19 19 0 0 0 138 75 H72 A19 19 0 0 0 34 75 H23 Q16 75 16 70 Z" fill="${col}"/>
            <!-- Faldón inferior en tono más oscuro (volumen plano) -->
            <path d="M18 66 H199 V70 Q199 75 193 75 H176 A19 19 0 0 0 138 75 H72 A19 19 0 0 0 34 75 H23 Q18 75 18 70 Z" fill="${dark}"/>
            <!-- Ventanales estilizados #E6EEFF + reflejo diagonal plano -->
            <path d="M54 42 L68 21 Q71 19 76 19 H128 Q134 19 139 24 L156 42 Z" fill="#E6EEFF"/>
            <polygon points="82,19 96,19 80,42 68,42" fill="#FFFFFF" opacity=".65"/>
            <g class="c-riders">${ridersSvg}</g>
            <!-- Pilar central y línea de puerta -->
            <rect x="103" y="18" width="5.5" height="25" fill="${col}"/>
            <line x1="106" y1="45" x2="106" y2="66" stroke="${dark}" stroke-width="1.6" opacity=".5"/>
            <rect x="114" y="48" width="9" height="2.6" rx="1.3" fill="#E6EEFF" opacity=".75"/>
            <rect x="78" y="48" width="9" height="2.6" rx="1.3" fill="#E6EEFF" opacity=".75"/>
            <!-- Retrovisor, faro delantero y luz trasera coral -->
            <rect x="147" y="37" width="8" height="5" rx="2.5" fill="${dark}"/>
            <rect class="c-lamp" x="188" y="49" width="11" height="7.5" rx="3.5"/>
            <rect x="16" y="48" width="6.5" height="9" rx="2.5" fill="#FF7768"/>
          </g>
          ${wheel(53)}${wheel(157)}
        </g>
      </svg>`;
    }

    if (kind === 'moto') {
      const col = '#28318C', dark = '#161D5C';
      const riders = opts.riders || [];
      const riderSvg = riders.length ? (() => {
        const r = riders[0];
        const rc = r.kind === 'nino' ? '#00AEC7' : '#0332C6';
        return `<g class="c-riders">
          <!-- Pierna y cuerpo del piloto -->
          <path d="M52 50 Q66 50 74 62 L71 72 H61 L64 62 Q58 58 49 58 Z" fill="${rc}"/>
          <path d="M52 34 Q63 32 68 44 L64 56 Q56 59 48 54 L46 42 Q46 35 52 34 Z" fill="${rc}"/>
          <path d="M62 38 Q78 39 94 35 Q98 35 98 39 Q98 42 93 43 L64 46 Z" fill="${rc}"/>
          <!-- Cabeza con casco plano SURA + visera -->
          <circle cx="66" cy="21" r="12.5" fill="#E2E92D"/>
          <path d="M68 15 H78 Q81 15 80 21 Q79 25 73 25 H67 Z" fill="#E6EEFF"/>
          <path d="M54 22 Q58 31 68 32" fill="none" stroke="#031163" stroke-width="2.2" stroke-linecap="round"/>
        </g>`;
      })() : '';
      const wheel = (cx) => {
        const spokes = [0, 1, 2, 3, 4].map(i => {
          const a = i * 1.2566 - 1.57;
          return `<line x1="${cx}" y1="73" x2="${(cx + Math.cos(a) * 8).toFixed(1)}" y2="${(73 + Math.sin(a) * 8).toFixed(1)}" stroke="#031163" stroke-width="2" stroke-linecap="round"/>`;
        }).join('');
        return `<g class="c-wheel-${cx < 78 ? 'l' : 'r'}" style="transform-origin:${cx}px 73px">
          <circle cx="${cx}" cy="73" r="14.5" fill="#031163"/>
          <circle cx="${cx}" cy="73" r="8.8" fill="#DCE6FA"/>
          ${spokes}
          <circle cx="${cx}" cy="73" r="2.8" fill="#031163"/>
        </g>`;
      };
      return `<svg class="sil-svg" viewBox="0 0 156 96" aria-hidden="true">
        <g class="p-root" style="transform-origin:78px 90px">
          ${wheel(38)}${wheel(118)}
          <g class="c-body" style="transform-origin:78px 62px">
            <polygon class="c-beam" points="116,32 184,16 184,66 116,46" fill="#E2E92D"/>
            ${riderSvg}
            <!-- Scooter / moto urbana estilizada -->
            <path d="M22 65 Q24 47 46 47 H74 Q82 47 84 61 H98 L106 32 Q107 28 112 28 H117 L112 57 Q122 57 127 65 Q123 73 114 73 H98 Q92 73 88 68 H60 Q54 73 42 73 H28 Q21 73 22 65 Z" fill="${col}"/>
            <path d="M40 46 Q56 43 76 47 Q78 52 72 53 H42 Q37 51 40 46 Z" fill="${dark}"/>
            <path d="M108 29 L98 25" stroke="${dark}" stroke-width="4" stroke-linecap="round"/>
            <rect class="c-lamp" x="111" y="31" width="9" height="9" rx="4.5"/>
            <rect x="23" y="54" width="5" height="7" rx="2.5" fill="#FF7768"/>
          </g>
        </g>
      </svg>`;
    }

    // Árbol botánico editorial SURA (#60D991 + #3EC275 + #8BEBB1)
    return `<svg class="sil-svg" viewBox="0 0 104 148" aria-hidden="true">
      <g class="p-root" style="transform-origin:52px 142px">
        <path d="M45 142 Q47 110 46 82 L58 82 Q57 110 59 142 Z" fill="#1F5E52"/>
        <path d="M50 100 L35 84 M54 96 L68 82" stroke="#1F5E52" stroke-width="5" stroke-linecap="round"/>
        <g class="t-canopy" style="transform-origin:52px 84px">
          <circle cx="32" cy="64" r="24" fill="#3EC275"/>
          <circle cx="72" cy="66" r="22" fill="#3EC275"/>
          <circle cx="52" cy="44" r="32" fill="#60D991"/>
          <circle cx="34" cy="56" r="21" fill="#60D991"/>
          <circle cx="68" cy="58" r="20" fill="#60D991"/>
          <path d="M36 28 A22 22 0 0 1 68 28 Q54 34 36 28 Z" fill="#8BEBB1"/>
        </g>
      </g>
    </svg>`;
  }

  /* ---------- Bandeja inferior ---------- */
  function pintarBandeja() {
    tray.innerHTML = KINDS.map(k => `
      <button type="button" class="tray-item" role="listitem" data-tray-kind="${k.kind}"
        aria-label="${k.label}: arrastra al tablero o presiona Enter para colocar">
        ${svgSilueta(k.kind)}
        <span>${k.label}</span>
      </button>
    `).join('');
  }

  /* ---------- Posiciones en casilla (con ligero desfase si comparten casilla) ---------- */
  function coordsDe(piece) {
    const slot = SLOTS[piece.slot] || SLOTS['fg-cen'];
    const compas = freePieces().filter(p => p.slot === piece.slot);
    let dx = 0;
    if (compas.length > 1) {
      const idx = compas.findIndex(p => p.id === piece.id);
      const step = piece.kind === 'perro' || compas.some(p => p.kind === 'perro') ? 7.5 : 8.5;
      dx = (idx - (compas.length - 1) / 2) * step;
    }
    return { x: Math.max(8, Math.min(92, slot.x + dx)), y: slot.y, scale: slot.scale, isBack: slot.row === 0 };
  }

  function ariaDe(piece) {
    const k = KINDS.find(x => x.kind === piece.kind)?.label || piece.kind;
    const slot = SLOTS[piece.slot] || SLOTS['fg-cen'];
    const extras = [];
    if (piece.riders && piece.riders.length) extras.push('con pasajero');
    if (piece.mood && piece.mood !== 'tranquila') extras.push(piece.mood);
    return `${k}${extras.length ? ' ' + extras.join(', ') : ''} ${slot.label}`;
  }

  /* ---------- Render reconciliado de piezas en el tablero ---------- */
  function clasePieza(p) {
    const slot = SLOTS[p.slot] || SLOTS['fg-cen'];
    const cls = ['piece', slot.row === 0 ? 'is-back' : 'is-front'];
    if (state.selectedId === p.id) cls.push('is-selected');
    if (isHuman(p.kind)) {
      cls.push('pose-' + (p.mood || 'tranquila'));
      if (p.action) cls.push('act-' + p.action);
      if (p.holding) cls.push('is-holding-' + p.holding);
    } else if (p.kind === 'perro') {
      cls.push('dog-' + (p.action || 'sentado'));
    }
    return cls.join(' ');
  }

  function crearElPieza(p) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.id = p.id;
    btn.dataset.kind = p.kind;
    btn.innerHTML = `
      <svg class="plumbob" viewBox="0 0 20 30" aria-hidden="true">
        <polygon points="10,1 19,15 10,29 1,15" fill="#E2E92D" stroke="#031163" stroke-width="2"/>
      </svg>
      <span class="piece-shadow" aria-hidden="true"></span>
      <span class="piece-flip">${svgSilueta(p.kind, { colorIdx: p.colorIdx, riders: p.riders })}</span>
    `;
    btn._svgSig = `${p.kind}|${p.colorIdx}|${(p.riders || []).map(r => r.kind).join(',')}`;
    piecesLayer.appendChild(btn);
    return btn;
  }

  function actualizarDOMPiezas(animarPos = false) {
    const visibles = freePieces();
    const idsVis = new Set(visibles.map(p => p.id));

    // Quitar del DOM las que ya no son visibles (removidas o subidas a vehículo)
    piecesLayer.querySelectorAll(':scope > .piece').forEach(el => {
      if (!idsVis.has(el.dataset.id)) el.remove();
    });

    visibles.forEach(p => {
      let el = piecesLayer.querySelector(`:scope > .piece[data-id="${p.id}"]`);
      const esNuevo = !el;
      if (esNuevo) el = crearElPieza(p);

      // Preservar clases de animación transitorias
      const keep = ['is-moving', 'is-walking', 'is-rolling', 'is-rolling-rev', 'is-hidden-drag',
        'anim-drop', 'anim-greet', 'anim-tap', 'anim-celebrate', 'anim-fade',
        'gesto-reloj', 'gesto-estira', 'gesto-salta', 'gesto-rasca', 'gesto-brisa']
        .filter(c => el.classList.contains(c));
      el.className = clasePieza(p) + (keep.length ? ' ' + keep.join(' ') : '');
      el.setAttribute('aria-label', ariaDe(p));
      el.style.setProperty('--flip', p.flip || 1);

      const sig = `${p.kind}|${p.colorIdx}|${(p.riders || []).map(r => r.kind).join(',')}`;
      if (el._svgSig !== sig) {
        el.querySelector('.piece-flip').innerHTML = svgSilueta(p.kind, { colorIdx: p.colorIdx, riders: p.riders });
        el._svgSig = sig;
      }

      const c = coordsDe(p);
      if (animarPos && !esNuevo && !sinMov()) el.classList.add('is-moving');
      el.style.setProperty('--px', c.x + '%');
      el.style.setProperty('--py', c.y + '%');
      el.style.setProperty('--ps', c.scale);
    });

    if (state.selectedId && !idsVis.has(state.selectedId)) cerrarGlobito();
    else if (state.selectedId) posicionarGlobito();
  }

  function pulsoClase(id, cls, ms) {
    const el = piecesLayer.querySelector(`:scope > .piece[data-id="${id}"]`);
    if (!el) return;
    if (sinMov()) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    clearTimeout(el['_t_' + cls]);
    el['_t_' + cls] = setTimeout(() => el.classList.remove(cls), ms);
  }

  function efectoPuf(xPct, yPct) {
    if (sinMov()) return;
    const d = document.createElement('div');
    d.className = 'puf';
    d.style.left = xPct + '%';
    d.style.top = yPct + '%';
    d.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
    fxLayer.appendChild(d);
    setTimeout(() => d.remove(), 320);
  }

  /* ---------- Reglas del juego ("Vida propia") ---------- */
  function limpiarManos() {
    state.pieces.forEach(p => { p.holding = ''; });
  }

  function evaluarRelaciones(triggerId) {
    limpiarManos();
    const libres = freePieces();

    // 1. Persona / Niño junto o sobre Carro / Moto → camina hasta el vehículo y se sube
    const humanos = libres.filter(p => isHuman(p.kind));
    const vehiculos = libres.filter(p => p.kind === 'carro' || p.kind === 'moto');

    for (const h of humanos) {
      const sh = SLOTS[h.slot];
      const vehCerca = vehiculos.find(v => {
        const cap = v.kind === 'carro' ? 2 : 1;
        if ((v.riders || []).length >= cap) return false;
        const sv = SLOTS[v.slot];
        return sv.row === sh.row && Math.abs(sv.col - sh.col) <= 1;
      });
      if (vehCerca) {
        subirAVehiculo(h, vehCerca);
        return; // re-evaluará al terminar de subir
      }
    }

    // 2. Perro cerca de una persona → se vincula y se sienta a su lado
    const perros = libres.filter(p => p.kind === 'perro');
    for (const dog of perros) {
      const sd = SLOTS[dog.slot];
      if (dog.following && !byId(dog.following)) dog.following = null;
      if (!dog.following) {
        const personaCerca = humanos.find(h => {
          const sh = SLOTS[h.slot];
          return (sh.row === sd.row && Math.abs(sh.col - sd.col) <= 1) || sh.col === sd.col;
        });
        if (personaCerca) {
          dog.following = personaCerca.id;
          dog.action = 'sentado';
          const sh = SLOTS[personaCerca.slot];
          dog.flip = sh.col < sd.col ? -1 : 1;
        }
      }
    }

    // 3. Dos personas juntas (adyacentes en la misma fila) → se miran, saludan o se dan la mano
    for (let i = 0; i < humanos.length; i++) {
      for (let j = i + 1; j < humanos.length; j++) {
        const a = humanos[i], b = humanos[j];
        const sa = SLOTS[a.slot], sb = SLOTS[b.slot];
        if (sa.row === sb.row && Math.abs(sa.col - sb.col) === 1) {
          const izq = sa.col < sb.col ? a : b;
          const der = sa.col < sb.col ? b : a;
          izq.flip = 1;
          der.flip = -1;
          if ((izq.kind === 'persona' && der.kind === 'nino') || (izq.kind === 'nino' && der.kind === 'persona')) {
            izq.holding = 'right';
            der.holding = 'left';
          } else if (triggerId === a.id || triggerId === b.id) {
            pulsoClase(izq.id, 'anim-greet', 1100);
          }
        }
      }
    }

    actualizarDOMPiezas(true);
    actualizarFrase();
  }

  function subirAVehiculo(persona, veh) {
    if (persona.inVehicle) return;
    const elP = piecesLayer.querySelector(`:scope > .piece[data-id="${persona.id}"]`);
    const cv = coordsDe(veh);
    const cp = coordsDe(persona);
    persona.flip = cv.x >= cp.x ? 1 : -1;

    const completar = () => {
      if (!byId(persona.id) || !byId(veh.id)) return;
      persona.inVehicle = veh.id;
      persona.slot = veh.slot;
      veh.riders = veh.riders || [];
      if (!veh.riders.some(r => r.id === persona.id)) {
        veh.riders.push({ id: persona.id, kind: persona.kind });
      }
      if (state.selectedId === persona.id) cerrarGlobito();
      actualizarDOMPiezas(false);
      pulsoClase(veh.id, 'anim-drop', 480);
      // Si un perro seguía a esta persona, corre a sentarse junto al vehículo
      seguirConPerro(persona.id, veh.slot);
      evaluarRelaciones(veh.id);
    };

    if (!elP || sinMov()) {
      completar();
      return;
    }

    elP.style.setProperty('--flip', persona.flip);
    elP.classList.add('is-moving', 'is-walking');
    elP.style.setProperty('--px', cv.x + '%');
    elP.style.setProperty('--py', cv.y + '%');
    setTimeout(() => {
      elP.classList.remove('is-moving', 'is-walking');
      completar();
    }, 460);
  }

  function seguirConPerro(personaId, destinoSlotId) {
    const perros = freePieces().filter(p => p.kind === 'perro' && p.following === personaId);
    if (!perros.length) return;
    const dst = SLOTS[destinoSlotId];
    if (!dst) return;

    perros.forEach(dog => {
      // Buscar la casilla libre adyacente en la misma fila (o la misma casilla si no hay otra)
      const cols = [dst.col + 1, dst.col - 1, dst.col].filter(c => c >= 0 && c <= 2);
      let mejor = SLOT_GRID[dst.row][cols[0]];
      for (const c of cols) {
        const sid = SLOT_GRID[dst.row][c];
        const ocup = freePieces().some(p => p.id !== dog.id && p.slot === sid);
        if (!ocup) { mejor = sid; break; }
      }
      if (dog.slot === mejor) {
        dog.action = 'sentado';
        actualizarDOMPiezas(false);
        return;
      }
      const elD = piecesLayer.querySelector(`:scope > .piece[data-id="${dog.id}"]`);
      const cAntes = coordsDe(dog);
      dog.slot = mejor;
      dog.action = 'corriendo';
      const cDesp = coordsDe(dog);
      dog.flip = cDesp.x >= cAntes.x ? 1 : -1;

      if (!elD || sinMov()) {
        dog.action = 'sentado';
        actualizarDOMPiezas(false);
        actualizarFrase();
        return;
      }
      elD.classList.add('is-moving', 'is-walking');
      actualizarDOMPiezas(true);
      setTimeout(() => {
        if (!byId(dog.id)) return;
        dog.action = 'sentado';
        const dEl = piecesLayer.querySelector(`:scope > .piece[data-id="${dog.id}"]`);
        if (dEl) dEl.classList.remove('is-moving', 'is-walking');
        actualizarDOMPiezas(false);
        pulsoClase(dog.id, 'anim-tap', 360);
        actualizarFrase();
      }, 500);
    });
  }

  function bajarPasajeros(veh) {
    const riders = veh.riders || [];
    if (!riders.length) return;
    const sv = SLOTS[veh.slot];
    riders.forEach((r, idx) => {
      const p = byId(r.id);
      if (!p) return;
      p.inVehicle = null;
      const colAlt = idx === 0 ? (sv.col === 0 ? 1 : 0) : (sv.col === 2 ? 1 : 2);
      p.slot = SLOT_GRID[sv.row][colAlt];
      p.mood = 'feliz';
    });
    veh.riders = [];
    actualizarDOMPiezas(false);
    riders.forEach(r => pulsoClase(r.id, 'anim-drop', 480));
    actualizarFrase();
  }

  /* ---------- Gestos espontáneos en reposo (cada 4 a 8 s) ---------- */
  let idleTimer = null;
  function programarGesto() {
    clearTimeout(idleTimer);
    const delay = 4000 + Math.random() * 4000;
    idleTimer = setTimeout(() => {
      if (!sinMov() && !drag && !kbGrab) {
        const candidatos = freePieces().filter(p => p.kind !== 'carro' && p.kind !== 'moto');
        if (candidatos.length) {
          const p = candidatos[Math.floor(Math.random() * candidatos.length)];
          const el = piecesLayer.querySelector(`:scope > .piece[data-id="${p.id}"]`);
          if (el && !el.classList.contains('is-moving')) {
            if (p.kind === 'persona') {
              const g = Math.random() < .5 ? 'gesto-reloj' : 'gesto-estira';
              pulsoClase(p.id, g, 1650);
            } else if (p.kind === 'nino') {
              pulsoClase(p.id, 'gesto-salta', 1150);
            } else if (p.kind === 'perro') {
              pulsoClase(p.id, 'gesto-rasca', 1450);
            } else if (p.kind === 'arbol') {
              pulsoClase(p.id, 'gesto-brisa', 1650);
            }
          }
        }
      }
      programarGesto();
    }, delay);
  }

  /* ---------- Soltar / crear / quitar piezas ---------- */
  function crearPiezaEn(kind, slotId) {
    const p = {
      id: 'p' + (nextId++),
      kind,
      slot: slotId,
      mood: 'tranquila',
      action: kind === 'perro' ? 'sentado' : '',
      flip: 1,
      colorIdx: 0,
      inVehicle: null,
      riders: [],
      following: null,
      holding: ''
    };
    state.pieces.push(p);
    actualizarDOMPiezas(false);
    if (sinMov()) {
      pulsoClase(p.id, 'anim-fade', 200);
    } else {
      pulsoClase(p.id, 'anim-drop', 480);
      if (isHuman(kind) || kind === 'perro') {
        setTimeout(() => pulsoClase(p.id, 'anim-greet', 1100), 340);
      }
    }
    setTimeout(() => evaluarRelaciones(p.id), sinMov() ? 10 : 280);
    actualizarFrase();
    return p;
  }

  function moverPiezaA(piece, slotId) {
    const cambio = piece.slot !== slotId;
    piece.slot = slotId;
    actualizarDOMPiezas(false);
    if (sinMov()) {
      pulsoClase(piece.id, 'anim-fade', 200);
    } else {
      pulsoClase(piece.id, 'anim-drop', 480);
      if (cambio && (isHuman(piece.kind) || piece.kind === 'perro')) {
        setTimeout(() => pulsoClase(piece.id, 'anim-greet', 1100), 340);
      }
    }
    if (isHuman(piece.kind)) seguirConPerro(piece.id, slotId);
    setTimeout(() => evaluarRelaciones(piece.id), sinMov() ? 10 : 260);
    actualizarFrase();
  }

  function quitarPieza(id) {
    const p = byId(id);
    if (!p) return;
    const c = coordsDe(p);
    efectoPuf(c.x, c.y - 10);
    // Si era un vehículo con pasajeros, quitarlos también o liberarlos
    if (p.riders && p.riders.length) {
      const rIds = new Set(p.riders.map(r => r.id));
      state.pieces = state.pieces.filter(x => !rIds.has(x.id));
    }
    state.pieces = state.pieces.filter(x => x.id !== id);
    state.pieces.forEach(x => { if (x.following === id) x.following = null; });
    if (state.selectedId === id) cerrarGlobito();
    actualizarDOMPiezas(true);
    evaluarRelaciones(null);
    actualizarFrase();
  }

  /* ---------- Arrastre con Pointer Events + Péndulo rAF ---------- */
  function casillaMasCercana(clientX, clientY) {
    const r = board.getBoundingClientRect();
    const pad = 36;
    if (clientX < r.left - pad || clientX > r.right + pad || clientY < r.top - pad || clientY > r.bottom + pad) {
      return null;
    }
    const px = ((clientX - r.left) / r.width) * 100;
    const py = ((clientY - r.top) / r.height) * 100;
    let best = null, bestD = 1e9;
    SLOT_LIST.forEach(s => {
      const dx = (px - s.x);
      const dy = (py - (s.y - 8)) * 1.45;
      const d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = s.id; }
    });
    return best;
  }

  function marcarCasillaHot(slotId) {
    board.querySelectorAll('.slot').forEach(el => {
      el.classList.toggle('is-hot', el.dataset.slot === slotId);
    });
  }

  function iniciarArrastre(e, opts) {
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    ghost.dataset.kind = opts.kind;
    const piece = opts.pieceId ? byId(opts.pieceId) : null;
    ghost.innerHTML = svgSilueta(opts.kind, piece ? { colorIdx: piece.colorIdx, riders: piece.riders } : {});
    dragLayer.appendChild(ghost);

    if (piece) {
      const orig = piecesLayer.querySelector(`:scope > .piece[data-id="${piece.id}"]`);
      if (orig) orig.classList.add('is-hidden-drag');
    }

    cerrarGlobito();
    board.classList.add('show-slots');

    drag = {
      ...opts,
      pointerId: e.pointerId,
      ghost,
      x: e.clientX,
      y: e.clientY,
      lastX: e.clientX,
      angle: 0,
      angVel: 0,
      hotSlot: casillaMasCercana(e.clientX, e.clientY),
      raf: 0
    };
    marcarCasillaHot(drag.hotSlot);

    const step = () => {
      if (!drag) return;
      const vx = Math.max(-45, Math.min(45, drag.x - drag.lastX));
      drag.lastX = drag.x;

      if (!sinMov()) {
        // Física de péndulo amortiguado por velocidad horizontal
        const target = Math.max(-34, Math.min(34, -vx * 1.35));
        drag.angVel += (target - drag.angle) * 0.18;
        drag.angVel *= 0.80;
        drag.angle += drag.angVel;
      } else {
        drag.angle = 0;
      }

      const w = drag.ghost.offsetWidth || 80;
      const h = drag.ghost.offsetHeight || 100;
      const bodyTilt = (drag.kind === 'carro' || drag.kind === 'moto')
        ? Math.max(-18, Math.min(18, -drag.angle * 0.72))
        : Math.max(-14, Math.min(14, drag.angle * 0.42));

      drag.ghost.style.transform = `translate3d(${(drag.x - w / 2).toFixed(1)}px, ${(drag.y - h * .28).toFixed(1)}px, 0) rotate(${bodyTilt.toFixed(1)}deg)`;
      if (isHuman(drag.kind)) {
        drag.ghost.style.setProperty('--pend-l', (drag.angle * 1.15).toFixed(1) + 'deg');
        drag.ghost.style.setProperty('--pend-r', (drag.angle * 0.85 - 6).toFixed(1) + 'deg');
      }
      drag.raf = requestAnimationFrame(step);
    };
    drag.raf = requestAnimationFrame(step);
  }

  function terminarArrastre(cancelado) {
    if (!drag) return;
    cancelAnimationFrame(drag.raf);
    const d = drag;
    drag = null;

    board.classList.remove('show-slots');
    marcarCasillaHot(null);

    if (d.pieceId) {
      const orig = piecesLayer.querySelector(`:scope > .piece[data-id="${d.pieceId}"]`);
      if (orig) orig.classList.remove('is-hidden-drag');
    }

    if (!cancelado && d.hotSlot) {
      d.ghost.remove();
      if (d.source === 'tray') {
        crearPiezaEn(d.kind, d.hotSlot);
      } else {
        const p = byId(d.pieceId);
        if (p) moverPiezaA(p, d.hotSlot);
      }
      return;
    }

    // Soltado fuera del tablero
    if (d.source === 'board' && !cancelado) {
      d.ghost.remove();
      quitarPieza(d.pieceId);
      return;
    }

    // Volver a la bandeja caminando o rodando
    if (d.source === 'tray' && d.trayBtn && !sinMov() && typeof d.ghost.animate === 'function') {
      const tr = d.trayBtn.getBoundingClientRect();
      const g = d.ghost;
      const w = g.offsetWidth || 80, h = g.offsetHeight || 100;
      if (d.kind === 'carro' || d.kind === 'moto') g.classList.add('is-rolling-rev');
      else g.classList.add('is-walking');
      const anim = g.animate([
        { transform: `translate3d(${d.x - w / 2}px, ${d.y - h * .28}px, 0) scale(1)`, opacity: 1 },
        { transform: `translate3d(${tr.left + tr.width / 2 - w / 2}px, ${tr.top + tr.height / 2 - h / 2}px, 0) scale(.55)`, opacity: 0 }
      ], { duration: 360, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      anim.onfinish = () => g.remove();
      anim.oncancel = () => g.remove();
    } else {
      d.ghost.remove();
    }
  }

  /* Eventos de puntero en bandeja y tablero */
  let pending = null;

  tray.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.tray-item');
    if (!btn || e.button > 0) return;
    btn.classList.add('is-primed');
    setTimeout(() => btn.classList.remove('is-primed'), 400);
    pending = {
      source: 'tray',
      kind: btn.dataset.trayKind,
      trayBtn: btn,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY
    };
  });

  piecesLayer.addEventListener('pointerdown', e => {
    const btn = e.target.closest('.piece');
    if (!btn || e.button > 0) return;
    e.stopPropagation();
    pending = {
      source: 'board',
      pieceId: btn.dataset.id,
      kind: btn.dataset.kind,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY
    };
  });

  window.addEventListener('pointermove', e => {
    if (drag && e.pointerId === drag.pointerId) {
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.hotSlot = casillaMasCercana(e.clientX, e.clientY);
      marcarCasillaHot(drag.hotSlot);
      return;
    }
    if (pending && e.pointerId === pending.pointerId) {
      const dx = e.clientX - pending.startX;
      const dy = e.clientY - pending.startY;
      // En móvil, dejar que un deslizamiento horizontal en la bandeja haga scroll; arrastrar hacia arriba levanta la pieza
      if (pending.source === 'tray' && innerWidth <= 720 && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        pending = null;
        return;
      }
      if (Math.hypot(dx, dy) >= 8) {
        const p = pending;
        pending = null;
        iniciarArrastre(e, p);
      }
    }
  });

  window.addEventListener('pointerup', e => {
    if (drag && e.pointerId === drag.pointerId) {
      terminarArrastre(false);
      return;
    }
    if (pending && e.pointerId === pending.pointerId) {
      const p = pending;
      pending = null;
      if (p.source === 'board') {
        tocarPieza(p.pieceId);
      } else if (p.source === 'tray') {
        // Toque rápido en la bandeja: la pieza cobra vida y también puede colocarse con un toque si quiere o arrastrar
        p.trayBtn.classList.add('is-primed');
        setTimeout(() => p.trayBtn.classList.remove('is-primed'), 420);
      }
    }
  });

  window.addEventListener('pointercancel', e => {
    if (drag && e.pointerId === drag.pointerId) terminarArrastre(true);
    if (pending && e.pointerId === pending.pointerId) pending = null;
  });

  /* ---------- Tocar una silueta: saltito + rombo Sims + globito ---------- */
  function tocarPieza(id) {
    const p = byId(id);
    if (!p) return;
    if (state.selectedId === id) {
      cerrarGlobito();
      return;
    }
    state.selectedId = id;
    actualizarDOMPiezas(false);
    pulsoClase(id, 'anim-tap', 360);
    pintarGlobito(p);
  }

  function cerrarGlobito() {
    state.selectedId = null;
    bubble.hidden = true;
    piecesLayer.querySelectorAll('.piece.is-selected').forEach(el => el.classList.remove('is-selected'));
  }

  function pintarGlobito(p) {
    let h = '';
    if (isHuman(p.kind)) {
      const moods = [
        ['feliz', 'Feliz', 'ph-smiley'],
        ['tranquila', 'Tranquila', 'ph-smiley-meh'],
        ['preocupada', 'Preocupada', 'ph-smiley-nervous']
      ];
      const acts = [
        ['caminar', 'Caminar', 'ph-person-simple-walk'],
        ['sentarse', 'Sentarse', 'ph-chair'],
        ['saludar', 'Saludar', 'ph-hand-waving']
      ];
      h += moods.map(([v, t, ic]) => `<button type="button" class="b-btn" data-bmood="${v}" aria-pressed="${p.mood === v}"><i class="ph-duotone ${ic}" aria-hidden="true"></i><span>${t}</span></button>`).join('');
      h += '<span class="bubble-sep" aria-hidden="true"></span>';
      h += acts.map(([v, t, ic]) => `<button type="button" class="b-btn" data-bact="${v}" aria-pressed="${p.action === v}"><i class="ph-duotone ${ic}" aria-hidden="true"></i><span>${t}</span></button>`).join('');
      h += '<span class="bubble-sep" aria-hidden="true"></span>';
      h += `<button type="button" class="b-btn" data-bflip><i class="ph-duotone ph-flip-horizontal" aria-hidden="true"></i><span>Voltear</span></button>`;
      h += `<button type="button" class="b-btn b-del" data-bdel><i class="ph-duotone ph-trash" aria-hidden="true"></i><span>Quitar</span></button>`;
    } else if (p.kind === 'perro') {
      h += `<button type="button" class="b-btn" data-bact="sentado" aria-pressed="${p.action === 'sentado'}"><i class="ph-duotone ph-paw-print" aria-hidden="true"></i><span>Sentado</span></button>`;
      h += `<button type="button" class="b-btn" data-bact="corriendo" aria-pressed="${p.action === 'corriendo'}"><i class="ph-duotone ph-dog" aria-hidden="true"></i><span>Corriendo</span></button>`;
      h += `<button type="button" class="b-btn" data-bflip><i class="ph-duotone ph-flip-horizontal" aria-hidden="true"></i><span>Voltear</span></button>`;
      h += `<button type="button" class="b-btn b-del" data-bdel><i class="ph-duotone ph-trash" aria-hidden="true"></i><span>Quitar</span></button>`;
    } else if (p.kind === 'carro') {
      const cc = CAR_COLORS[p.colorIdx || 0];
      h += `<button type="button" class="b-btn" data-bcolor><span class="b-swatch" style="background:${cc.hex}" aria-hidden="true"></span><span>Color</span></button>`;
      if (p.riders && p.riders.length) {
        h += `<button type="button" class="b-btn" data-bunboard><i class="ph-duotone ph-sign-out" aria-hidden="true"></i><span>Bajar</span></button>`;
      }
      h += `<button type="button" class="b-btn" data-bflip><i class="ph-duotone ph-flip-horizontal" aria-hidden="true"></i><span>Voltear</span></button>`;
      h += `<button type="button" class="b-btn b-del" data-bdel><i class="ph-duotone ph-trash" aria-hidden="true"></i><span>Quitar</span></button>`;
    } else if (p.kind === 'moto') {
      if (p.riders && p.riders.length) {
        h += `<button type="button" class="b-btn" data-bunboard><i class="ph-duotone ph-sign-out" aria-hidden="true"></i><span>Bajar</span></button>`;
      }
      h += `<button type="button" class="b-btn" data-bflip><i class="ph-duotone ph-flip-horizontal" aria-hidden="true"></i><span>Voltear</span></button>`;
      h += `<button type="button" class="b-btn b-del" data-bdel><i class="ph-duotone ph-trash" aria-hidden="true"></i><span>Quitar</span></button>`;
    } else {
      h += `<button type="button" class="b-btn b-del" data-bdel><i class="ph-duotone ph-trash" aria-hidden="true"></i><span>Quitar</span></button>`;
    }

    bubble.innerHTML = h;
    bubble.hidden = false;
    posicionarGlobito();
  }

  function posicionarGlobito() {
    if (bubble.hidden || !state.selectedId) return;
    const el = piecesLayer.querySelector(`:scope > .piece[data-id="${state.selectedId}"]`);
    if (!el) return cerrarGlobito();
    const rb = board.getBoundingClientRect();
    const re = el.getBoundingClientRect();
    const bw = bubble.offsetWidth || 240;
    const bh = bubble.offsetHeight || 64;
    const cx = re.left - rb.left + re.width / 2;
    const x = Math.max(bw / 2 + 10, Math.min(rb.width - bw / 2 - 10, cx));
    const yTop = re.top - rb.top - 10;
    const y = yTop < bh + 12 ? Math.min(rb.height - 10, re.bottom - rb.top + bh + 10) : yTop;
    bubble.style.left = Math.round(x) + 'px';
    bubble.style.top = Math.round(y) + 'px';
  }

  bubble.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !state.selectedId) return;
    const p = byId(state.selectedId);
    if (!p) return;
    const d = b.dataset;
    if (d.bmood) {
      p.mood = d.bmood;
      actualizarDOMPiezas(false);
      pintarGlobito(p);
      actualizarFrase();
    } else if (d.bact) {
      p.action = p.action === d.bact && isHuman(p.kind) ? '' : d.bact;
      actualizarDOMPiezas(false);
      pintarGlobito(p);
      actualizarFrase();
    } else if ('bflip' in d) {
      p.flip = (p.flip || 1) * -1;
      actualizarDOMPiezas(false);
    } else if ('bcolor' in d) {
      p.colorIdx = ((p.colorIdx || 0) + 1) % CAR_COLORS.length;
      actualizarDOMPiezas(false);
      pulsoClase(p.id, 'anim-tap', 320);
      pintarGlobito(p);
      actualizarFrase();
    } else if ('bunboard' in d) {
      bajarPasajeros(p);
      pintarGlobito(p);
    } else if ('bdel' in d) {
      quitarPieza(p.id);
    }
  });

  // Tocar fuera del globito y las piezas lo cierra
  document.addEventListener('pointerdown', e => {
    if (bubble.hidden) return;
    if (!bubble.contains(e.target) && !e.target.closest('.piece')) cerrarGlobito();
  });

  /* ---------- El mundo es un juguete: cielo, sol/luna, cámara y dado ---------- */
  function aplicarCielo() {
    const sk = SKIES[state.skyIdx];
    board.classList.remove('cielo-dia', 'cielo-atardecer', 'cielo-noche');
    board.classList.add('cielo-' + sk.id);
    skyPillTxt.textContent = sk.pill;
    skyPillIco.className = 'ph-duotone ' + sk.ico;
    skyBtn.setAttribute('aria-label', `Cambiar cielo: ahora ${sk.txt}. Toca para cambiar.`);
    actualizarFrase();
  }

  skyBtn.addEventListener('click', () => {
    state.skyIdx = (state.skyIdx + 1) % SKIES.length;
    aplicarCielo();
  });

  /* Arrastrar el sol / luna por un arco en el cielo y girar sombras en vivo */
  function aplicarSol(xPct) {
    state.sunX = Math.max(10, Math.min(90, xPct));
    const norm = (state.sunX - 50) / 40; // -1 (izq) .. 0 (centro) .. +1 (der)
    const yPct = 15 + norm * norm * 14;  // arco suave
    astro.style.setProperty('--astro-x', state.sunX.toFixed(1) + '%');
    astro.style.setProperty('--astro-y', yPct.toFixed(1) + '%');
    // Sombras planas al lado opuesto del sol/luna
    const shDx = (-norm * 26).toFixed(1) + 'px';
    const shSkew = (norm * 38).toFixed(1) + 'deg';
    const shSx = (1 + Math.abs(norm) * 0.42).toFixed(2);
    board.style.setProperty('--sh-dx', shDx);
    board.style.setProperty('--sh-skew', shSkew);
    board.style.setProperty('--sh-sx', shSx);
  }

  let sunDrag = false;
  astro.addEventListener('pointerdown', e => {
    e.stopPropagation();
    sunDrag = true;
    astro.classList.add('dragging');
    astro.setPointerCapture(e.pointerId);
  });
  astro.addEventListener('pointermove', e => {
    if (!sunDrag) return;
    const r = board.getBoundingClientRect();
    aplicarSol(((e.clientX - r.left) / r.width) * 100);
  });
  astro.addEventListener('pointerup', () => { sunDrag = false; astro.classList.remove('dragging'); });
  astro.addEventListener('pointercancel', () => { sunDrag = false; astro.classList.remove('dragging'); });
  astro.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); aplicarSol(state.sunX - 8); }
    if (e.key === 'ArrowRight') { e.preventDefault(); aplicarSol(state.sunX + 8); }
  });

  /* Botón de cámara */
  function aplicarCamara() {
    const cam = CAMS[state.camIdx];
    board.classList.remove('cam-normal', 'cam-cerca', 'cam-abajo', 'cam-arriba');
    board.classList.add('cam-' + cam.id);
    camLabel.textContent = cam.label;
    btnCamara.setAttribute('aria-label', `Cambiar cámara: ${cam.label}`);
    actualizarFrase();
  }
  btnCamara.addEventListener('click', () => {
    state.camIdx = (state.camIdx + 1) % CAMS.length;
    aplicarCamara();
  });

  /* Dado "Sorpréndeme": gira, rebota, cambia cielo y todo camina o rueda a nuevas casillas */
  btnDado.addEventListener('click', () => {
    cerrarGlobito();
    if (!sinMov()) {
      btnDado.classList.remove('rolling');
      void btnDado.offsetWidth;
      btnDado.classList.add('rolling');
      setTimeout(() => btnDado.classList.remove('rolling'), 580);
    }

    // Cambiar a un cielo distinto
    const otrosCielos = [0, 1, 2].filter(i => i !== state.skyIdx);
    state.skyIdx = otrosCielos[Math.floor(Math.random() * otrosCielos.length)];
    aplicarCielo();
    aplicarSol(20 + Math.random() * 60);

    // Si el tablero está vacío, generar una escena inicial entretenida que entra caminando/rodando
    if (!state.pieces.length) {
      const combos = [
        [['persona', 'fg-izq'], ['perro', 'fg-cen'], ['arbol', 'bg-der']],
        [['persona', 'fg-izq'], ['carro', 'fg-der'], ['arbol', 'bg-izq']],
        [['persona', 'fg-izq'], ['nino', 'fg-cen'], ['perro', 'bg-der']]
      ];
      const pick = combos[Math.floor(Math.random() * combos.length)];
      pick.forEach(([k, sl], i) => {
        setTimeout(() => {
          const p = crearPiezaEn(k, sl);
          if (!sinMov()) {
            const el = piecesLayer.querySelector(`:scope > .piece[data-id="${p.id}"]`);
            if (el) {
              const cls = (k === 'carro' || k === 'moto') ? 'is-rolling' : 'is-walking';
              el.classList.add(cls);
              setTimeout(() => el.classList.remove(cls), 520);
            }
          }
        }, sinMov() ? 0 : i * 160);
      });
      return;
    }

    // Reacomodar todas las piezas libres caminando o rodando hacia nuevas casillas
    const libres = freePieces();
    const pool = [...Object.keys(SLOTS)].sort(() => Math.random() - .5);
    libres.forEach((p, i) => {
      const dest = pool[i % pool.length];
      setTimeout(() => {
        if (!byId(p.id) || p.inVehicle) return;
        const antes = coordsDe(p);
        p.slot = dest;
        const desp = coordsDe(p);
        p.flip = desp.x >= antes.x ? 1 : -1;
        const el = piecesLayer.querySelector(`:scope > .piece[data-id="${p.id}"]`);
        const moveCls = (p.kind === 'carro' || p.kind === 'moto')
          ? (desp.x >= antes.x ? 'is-rolling' : 'is-rolling-rev')
          : 'is-walking';
        if (el && !sinMov()) el.classList.add('is-moving', moveCls);
        actualizarDOMPiezas(true);
        setTimeout(() => {
          const e2 = piecesLayer.querySelector(`:scope > .piece[data-id="${p.id}"]`);
          if (e2) e2.classList.remove('is-moving', 'is-walking', 'is-rolling', 'is-rolling-rev');
          if (i === libres.length - 1) evaluarRelaciones(p.id);
        }, sinMov() ? 10 : 520);
      }, sinMov() ? 0 : i * 110);
    });
  });

  /* ---------- Frase viva + resaltado lima de la palabra que cambia + Recompensa ---------- */
  function construirTokensFrase() {
    const all = state.pieces;
    if (!all.length) {
      return { vacia: true, partes: [{ k: 'vacia', t: 'Arrastra siluetas al tablero para empezar a crear tu escena.' }] };
    }

    const adultos = all.filter(p => p.kind === 'persona');
    const ninos = all.filter(p => p.kind === 'nino');
    const humanos = [...adultos, ...ninos];
    const carros = all.filter(p => p.kind === 'carro');
    const motos = all.filter(p => p.kind === 'moto');
    const perros = all.filter(p => p.kind === 'perro');
    const arboles = all.filter(p => p.kind === 'arbol');

    const enCarro = carros.find(c => (c.riders || []).length > 0);
    const enMoto = motos.find(m => (m.riders || []).length > 0);
    const deLaMano = humanos.some(h => h.holding);

    // Quién
    let quien = '';
    if (humanos.length === 0) {
      if (carros.length) quien = `Un carro ${CAR_COLORS[carros[0].colorIdx || 0].name}`;
      else if (motos.length) quien = 'Una moto';
      else if (perros.length) quien = 'Un perro';
      else quien = 'Un árbol';
    } else if (adultos.length === 1 && ninos.length === 1) {
      quien = 'Un adulto y un niño';
    } else if (adultos.length === 2 && ninos.length === 0) {
      quien = 'Una pareja';
    } else if (adultos.length === 1 && ninos.length === 0) {
      quien = 'Una persona';
    } else if (adultos.length === 0 && ninos.length === 1) {
      quien = 'Un niño';
    } else if (ninos.length > 0 && adultos.length >= 2) {
      quien = 'Una familia';
    } else {
      quien = `${humanos.length} personas`;
    }

    // Acción principal
    const plural = humanos.length > 1;
    let accion = '';
    if (enCarro) {
      const colC = CAR_COLORS[enCarro.colorIdx || 0].name;
      accion = plural ? `van de paseo en su carro ${colC}` : `va en su carro ${colC}`;
    } else if (enMoto) {
      accion = plural ? 'viajan en moto con casco' : 'viaja en moto con casco';
    } else if (deLaMano) {
      accion = 'van de la mano';
    } else if (humanos.length) {
      const h0 = humanos[0];
      if (h0.mood === 'preocupada') accion = plural ? 'se ven preocupadas' : 'se ve preocupada';
      else if (h0.mood === 'feliz') accion = plural ? 'celebran felices' : 'celebra feliz';
      else if (h0.action === 'sentarse') accion = plural ? 'descansan sentadas' : 'descansa sentada';
      else if (h0.action === 'caminar') accion = plural ? 'caminan juntas' : 'camina tranquila';
      else if (h0.action === 'saludar') accion = plural ? 'saludan con alegría' : 'saluda con alegría';
      else if (humanos.length >= 2) accion = 'conversan y se saludan';
      else accion = 'saluda ' + SLOTS[h0.slot].label;
    } else if (perros.length) {
      accion = perros[0].action === 'corriendo' ? 'corre alegre' : 'espera sentado';
    } else if (carros.length || motos.length) {
      accion = 'está estacionado';
    } else {
      accion = 'decora la esquina';
    }

    // Compañía y extras
    const extras = [];
    if (perros.length && humanos.length) extras.push('con su perro');
    if (carros.length && !enCarro && humanos.length) extras.push(`junto a un carro ${CAR_COLORS[carros[0].colorIdx || 0].name}`);
    if (motos.length && !enMoto && humanos.length) extras.push('junto a una moto');
    if (arboles.length && (humanos.length || carros.length || motos.length || perros.length)) extras.push('junto a un árbol');

    const compania = extras.join(' ');
    const cielo = SKIES[state.skyIdx].txt;
    const cam = CAMS[state.camIdx].frase;

    const partes = [
      { k: 'quien', t: quien },
      { k: 'accion', t: accion },
      ...(compania ? [{ k: 'compania', t: compania }] : []),
      { k: 'lugar', t: 'en una calle de barrio' },
      { k: 'cielo', t: cielo },
      ...(cam ? [{ k: 'cam', t: cam }] : [])
    ];
    return { vacia: false, partes };
  }

  function fraseTextoPlano() {
    const r = construirTokensFrase();
    if (r.vacia) return r.partes[0].t;
    const [a, b, ...rest] = r.partes;
    const mid = rest.filter(x => x.k === 'compania').map(x => x.t).join(' ');
    const tail = rest.filter(x => x.k !== 'compania').map(x => x.t).join(', ');
    return `${a.t} ${b.t}${mid ? ' ' + mid : ''}, ${tail}.`;
  }

  function actualizarFrase() {
    const r = construirTokensFrase();
    if (r.vacia) {
      fraseEl.innerHTML = `<span class="ft" data-fk="vacia">${r.partes[0].t}</span>`;
      prevFrase.vacia = r.partes[0].t;
    } else {
      let html = '';
      r.partes.forEach((p, idx) => {
        if (idx === 1 || p.k === 'compania') html += ' ';
        else if (idx > 1) html += ', ';
        html += `<span class="ft" data-fk="${p.k}">${p.t}</span>`;
      });
      html += '.';
      fraseEl.innerHTML = html;

      // Resaltar solo las palabras que cambiaron
      r.partes.forEach(p => {
        if (prevFrase[p.k] != null && prevFrase[p.k] !== p.t) {
          const sp = fraseEl.querySelector(`[data-fk="${p.k}"]`);
          if (sp && !sinMov()) {
            sp.classList.add('flash');
            requestAnimationFrame(() => setTimeout(() => sp.classList.remove('flash'), 60));
          }
        }
        prevFrase[p.k] = p.t;
      });
    }

    // Recompensa: al menos 1 persona/niño + algo que hacer (carro, moto, perro u otra persona)
    const humanos = state.pieces.filter(p => isHuman(p.kind));
    const algo = state.pieces.some(p => p.kind === 'carro' || p.kind === 'moto' || p.kind === 'perro') || humanos.length >= 2;
    const lista = humanos.length >= 1 && algo;

    btnCopiar.disabled = !lista;
    if (lista && !state.readyWas) {
      selloLista.hidden = false;
      if (!sinMov()) {
        selloLista.classList.remove('pop');
        void selloLista.offsetWidth;
        selloLista.classList.add('pop');
      }
    } else if (!lista) {
      selloLista.hidden = true;
    }
    state.readyWas = lista;
  }

  /* ---------- Copiar prompt + Celebración ---------- */
  let toastT = null;
  function mostrarToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('ver');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('ver'), 2400);
  }

  btnCopiar.addEventListener('click', async () => {
    const prompt = `${fraseTextoPlano()}\nEstilo: ilustración editorial plana del banco SURA, colores planos sin sombras difusas, línea fina interior, composición frontal clara.`;
    try {
      await navigator.clipboard.writeText(prompt);
    } catch (_) {
      const ta = document.createElement('textarea');
      ta.value = prompt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (__) {}
      ta.remove();
    }
    mostrarToast('¡Prompt copiado! Listo para pegar en ChatGPT.');
    // Todos los personajes celebran saltando y levantando brazos
    freePieces().forEach((p, idx) => {
      setTimeout(() => pulsoClase(p.id, 'anim-celebrate', 820), sinMov() ? 0 : idx * 60);
    });
  });

  /* ---------- Accesibilidad por teclado completo ---------- */
  function actualizarKbUI() {
    if (!kbGrab) {
      board.classList.remove('show-slots');
      marcarCasillaHot(null);
      kbStatus.textContent = '';
      return;
    }
    board.classList.add('show-slots');
    marcarCasillaHot(kbGrab.slotId);
    const kNom = KINDS.find(x => x.kind === kbGrab.kind)?.label || kbGrab.kind;
    kbStatus.textContent = `${kNom} levantada: usa las flechas para mover (${SLOTS[kbGrab.slotId].label}), Enter para soltar o Esc para cancelar.`;
  }

  document.addEventListener('keydown', e => {
    if (kbGrab) {
      const s = SLOTS[kbGrab.slotId];
      if (e.key === 'ArrowLeft') { e.preventDefault(); kbGrab.slotId = SLOT_GRID[s.row][Math.max(0, s.col - 1)]; actualizarKbUI(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); kbGrab.slotId = SLOT_GRID[s.row][Math.min(2, s.col + 1)]; actualizarKbUI(); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); kbGrab.slotId = SLOT_GRID[0][s.col]; actualizarKbUI(); return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); kbGrab.slotId = SLOT_GRID[1][s.col]; actualizarKbUI(); return; }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const g = kbGrab;
        kbGrab = null;
        actualizarKbUI();
        if (g.source === 'tray') {
          const np = crearPiezaEn(g.kind, g.slotId);
          setTimeout(() => piecesLayer.querySelector(`.piece[data-id="${np.id}"]`)?.focus(), 40);
        } else {
          const p = byId(g.pieceId);
          if (p) moverPiezaA(p, g.slotId);
        }
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        kbGrab = null;
        actualizarKbUI();
        return;
      }
    }

    if (e.key === 'Escape' && !bubble.hidden) {
      cerrarGlobito();
      return;
    }

    // Enter sobre pieza de la bandeja o del tablero la levanta
    if (e.key === 'Enter') {
      const ti = document.activeElement?.closest?.('.tray-item');
      if (ti) {
        e.preventDefault();
        kbGrab = { source: 'tray', kind: ti.dataset.trayKind, slotId: 'fg-izq' };
        actualizarKbUI();
        return;
      }
      const pi = document.activeElement?.closest?.('.piece');
      if (pi) {
        e.preventDefault();
        const p = byId(pi.dataset.id);
        if (p) {
          kbGrab = { source: 'board', pieceId: p.id, kind: p.kind, slotId: p.slot };
          actualizarKbUI();
        }
        return;
      }
    }

    // Espacio sobre una pieza del tablero abre su globito de acciones
    if (e.key === ' ' && document.activeElement?.closest?.('.piece')) {
      e.preventDefault();
      tocarPieza(document.activeElement.closest('.piece').dataset.id);
    }
  });

  window.addEventListener('resize', posicionarGlobito);

  /* ---------- Arranque ---------- */
  pintarBandeja();
  aplicarCielo();
  aplicarSol(76);
  aplicarCamara();
  actualizarFrase();
  programarGesto();
})();
