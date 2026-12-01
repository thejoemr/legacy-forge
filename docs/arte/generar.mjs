// Genera las imágenes pixel art del README (docs/arte/*.svg).
// Uso: node docs/arte/generar.mjs
// Todo se dibuja con rectángulos: una fuente de 5x7 y sprites en texto.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '..', '..');
const VERSION = fs.readFileSync(path.join(ROOT, 'VERSION'), 'utf8').trim();

// ------------------------------------------------------------ paleta

const C = {
  noche: '#0f0e17', cielo: '#1b1a2e', tinta: '#fffffe', gris: '#a7a9be',
  oro: '#ffd803', naranja: '#ff8906', rojo: '#e53170', verde: '#2cb67d',
  verdeOsc: '#1a7a52', azul: '#3da9fc', morado: '#7f5af0', cafe: '#8b5a2b',
  cafeOsc: '#5c3a1a', piel: '#f2c094', acero: '#6b7a8f', aceroClaro: '#94a3b8',
  negro: '#000000', ladrillo: '#b5523b', ladrilloOsc: '#7a3326',
};

// ------------------------------------------------------------ fuente 5x7

const F = {
  A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110',
  C: '01110 10001 10000 10000 10000 10001 01110', D: '11110 10001 10001 10001 10001 10001 11110',
  E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000',
  G: '01110 10001 10000 10111 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001',
  I: '01110 00100 00100 00100 00100 00100 01110', J: '00111 00010 00010 00010 00010 10010 01100',
  K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111',
  M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 10001 11001 10101 10011 10001 10001',
  O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000',
  Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100',
  U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 10001 01010 00100',
  W: '10001 10001 10001 10101 10101 10101 01010', X: '10001 10001 01010 00100 01010 10001 10001',
  Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
  0: '01110 10001 10011 10101 11001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110',
  2: '01110 10001 00001 00010 00100 01000 11111', 3: '11111 00010 00100 00010 00001 10001 01110',
  4: '00010 00110 01010 10010 11111 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110',
  6: '00110 01000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 01000 01000 01000',
  8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00010 01100',
  '/': '00000 00001 00010 00100 01000 10000 00000', '-': '00000 00000 00000 11111 00000 00000 00000',
  '.': '00000 00000 00000 00000 00000 01100 01100', ':': '00000 01100 01100 00000 01100 01100 00000',
  '!': '00100 00100 00100 00100 00100 00000 00100', '?': '01110 10001 00001 00010 00100 00000 00100',
  '+': '00000 00100 00100 11111 00100 00100 00000', '>': '01000 00100 00010 00001 00010 00100 01000',
  '*': '00000 01010 11111 11111 01110 00100 00000',
  '(': '00010 00100 01000 01000 01000 00100 00010', ')': '01000 00100 00010 00010 00010 00100 01000',
  ',': '00000 00000 00000 00000 01100 00100 01000', ' ': '00000 00000 00000 00000 00000 00000 00000',
};

function ancho(text, s) { return text.length * 6 * s - s; }

// Une los píxeles de una fila en tramos para que el SVG pese poco.
function filas(grid, x, y, s, color, out) {
  grid.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      if (row[c] !== '1') { c++; continue; }
      const start = c;
      while (row[c] === '1') c++;
      out.push(`<rect x="${x + start * s}" y="${y + r * s}" width="${(c - start) * s}" height="${s}" fill="${color}"/>`);
    }
  });
}

function texto(text, x, y, s, color, { sombra = null, centro = false } = {}) {
  const out = [];
  const x0 = centro ? Math.round(x - ancho(text, s) / 2) : x;
  const pinta = (dx, dy, col) => {
    [...text.toUpperCase()].forEach((ch, i) => {
      const g = (F[ch] || F['?']).split(' ');
      filas(g, x0 + dx + i * 6 * s, y + dy, s, col, out);
    });
  };
  if (sombra) pinta(s, s, sombra);
  pinta(0, 0, color);
  return out.join('');
}

// Sprite: filas de letras; cada letra es un color de `pal`, '.' es vacío.
function sprite(rows, x, y, s, pal) {
  const out = [];
  rows.forEach((row, r) => {
    let c = 0;
    while (c < row.length) {
      const k = row[c];
      if (k === '.' || !pal[k]) { c++; continue; }
      const start = c;
      while (row[c] === k) c++;
      out.push(`<rect x="${x + start * s}" y="${y + r * s}" width="${(c - start) * s}" height="${s}" fill="${pal[k]}"/>`);
    }
  });
  return out.join('');
}

function svg(w, h, body, titulo) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges" role="img" aria-label="${titulo}">
<title>${titulo}</title>
${body}
</svg>
`;
}

// Números pseudoaleatorios fijos, para que el SVG no cambie en cada corrida.
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
}

function estrellas(w, h, n, seed) {
  const r = rng(seed);
  const out = [];
  for (let i = 0; i < n; i++) {
    const x = Math.floor(r() * w / 4) * 4;
    const y = Math.floor(r() * h / 4) * 4;
    const col = r() > 0.85 ? C.oro : r() > 0.5 ? C.gris : C.tinta;
    const big = r() > 0.9;
    out.push(`<rect x="${x}" y="${y}" width="${big ? 4 : 2}" height="${big ? 4 : 2}" fill="${col}" opacity="${big ? 1 : 0.6}"/>`);
  }
  return out.join('');
}

function ladrillos(y, w, s = 4) {
  const out = [`<rect x="0" y="${y}" width="${w}" height="${s * 8}" fill="${C.ladrillo}"/>`];
  for (let row = 0; row < 2; row++) {
    const yy = y + row * s * 4;
    out.push(`<rect x="0" y="${yy}" width="${w}" height="${s}" fill="${C.ladrilloOsc}"/>`);
    for (let x = (row % 2) * s * 4; x < w; x += s * 8) {
      out.push(`<rect x="${x}" y="${yy}" width="${s}" height="${s * 4}" fill="${C.ladrilloOsc}"/>`);
    }
  }
  return out.join('');
}

// ------------------------------------------------------------ sprites

const YUNQUE = [
  '....HH..........',
  '...HHHH.........',
  '....HH....*.....',
  '....WW...*.*....',
  '....WW..........',
  '................',
  'KKKKKKKKKKKKKK..',
  'KGGGGGGGGGGGGGKK',
  '.KLLGGGGGGGGGK..',
  '..KKGGGGGGGGK...',
  '....KGGGGGGK....',
  '.....KGGGGK.....',
  '....KGGGGGGK....',
  '...KGGGGGGGGK...',
  '...KKKKKKKKKK...',
];
const YUNQUE_PAL = { K: C.negro, G: C.acero, L: C.aceroClaro, H: C.aceroClaro, W: C.cafe, '*': C.oro };

// Héroe base: H sombrero, S piel, E ojos, R túnica, A accesorio, B botas.
const HEROE = [
  '...HH...',
  '..HHHH..',
  '.HHHHHH.',
  '..SSSS..',
  '..ESES..',
  '..SSSS..',
  '.RRRRRR.',
  'SRRAARRS',
  '.RRRRRR.',
  '.RR..RR.',
  '.BB..BB.',
];

const ESCUDO = [
  'KKKKKKKKK',
  'KMMMMMMMK',
  'KMMLLLMMK',
  'KMLLLLLMK',
  'KMMLLLMMK',
  'KMMMLMMMK',
  '.KMMMMMK.',
  '..KMMMK..',
  '...KMK...',
  '....K....',
];

const BANDERA = [
  'PRRRR.',
  'PRRRRR',
  'PRRRR.',
  'P.....',
  'P.....',
  'P.....',
  'P.....',
  'PP....',
];
const CASTILLO = [
  '......RR......',
  '......RRR.....',
  '......K.......',
  'K.K..KKK..K.K.',
  'KKK.KGGGK.KKK.',
  'KGK.KGKGK.KGK.',
  'KGKKKGGGKKKGK.',
  'KGGGGGGGGGGGK.',
  'KGGGGKKKGGGGK.',
  'KGGGK...KGGGK.',
  'KGGGK...KGGGK.',
  'KKKKK...KKKKK.',
];
const ARBOL = [
  '..VVV..',
  '.VVVVV.',
  'VVOVVVV',
  'VVVVVOV',
  '.VVVVV.',
  '...T...',
  '...T...',
];

// ------------------------------------------------------------ pantallas

function titulo() {
  const W = 960, H = 260;
  const b = [`<rect width="${W}" height="${H}" fill="${C.noche}"/>`, estrellas(W, 190, 90, 7)];
  b.push(sprite(YUNQUE, 120, 50, 7, YUNQUE_PAL));
  // chispas animadas
  b.push(`<g fill="${C.naranja}"><rect x="198" y="74" width="7" height="7"><animate attributeName="opacity" values="1;0;1" dur="0.8s" repeatCount="indefinite"/></rect><rect x="226" y="60" width="7" height="7"><animate attributeName="opacity" values="0;1;0" dur="0.8s" repeatCount="indefinite"/></rect><rect x="212" y="46" width="7" height="7" fill="${C.oro}"><animate attributeName="opacity" values="1;0;1" dur="1.1s" repeatCount="indefinite"/></rect></g>`);
  b.push(texto('LEGACY', 300, 30, 8, C.oro, { sombra: C.rojo }));
  b.push(texto('FORGE', 300, 98, 8, C.tinta, { sombra: C.morado }));
  b.push(texto('MANTIENE SISTEMAS HEREDADOS SIN ROMPERLOS', 300, 176, 2, C.gris));
  b.push(texto(`V${VERSION}`, W - 16, 16, 2, C.verde, { centro: false }).replace(/x="(\d+)"/g, (m, x) => `x="${Number(x) - ancho(`V${VERSION}`, 2)}"`));
  b.push(`<g>${texto('PRESIONA APPLY PARA CONTINUAR', 300 + ancho('MANTIENE SISTEMAS HEREDADOS SIN ROMPERLOS', 2) / 2, 204, 2, C.oro, { centro: true })}<animate attributeName="opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.2s" repeatCount="indefinite"/></g>`);
  b.push(ladrillos(H - 32, W));
  return svg(W, H, b.join('\n'), 'LegacyForge: pantalla de título');
}

function mapa() {
  const W = 960, H = 350;
  const b = [`<rect width="${W}" height="${H}" fill="${C.cielo}"/>`, estrellas(W, 80, 40, 3)];
  b.push(`<rect x="0" y="120" width="${W}" height="${H - 120}" fill="${C.verdeOsc}"/>`);
  for (let x = 0; x < W; x += 16) b.push(`<rect x="${x}" y="120" width="8" height="4" fill="${C.verde}"/>`);
  const arbolPal = { V: C.verde, O: C.verdeOsc, T: C.cafe };
  [[30, 250], [200, 132], [560, 132], [730, 132], [900, 250]].forEach(([x, y]) => b.push(sprite(ARBOL, x, y, 5, arbolPal)));
  const niveles = [
    ['1-1', 'INSTALAR', C.azul], ['1-2', '/LF-CONFIGURAR', C.verde], ['1-3', 'TU PREGUNTA', C.oro],
    ['1-4', 'APPLY', C.rojo], ['1-5', '/LF-CERRAR', C.morado],
  ];
  const xs = niveles.map((_, i) => 120 + i * 170);
  const y = 196;
  // camino punteado
  for (let x = xs[0]; x < xs[xs.length - 1]; x += 16) b.push(`<rect x="${x}" y="${y + 10}" width="8" height="8" fill="${C.cafe}"/>`);
  b.push(sprite(BANDERA, 40, y - 30, 6, { P: C.gris, R: C.rojo }));
  niveles.forEach(([n, nombre, col], i) => {
    const x = xs[i];
    b.push(`<rect x="${x - 24}" y="${y - 6}" width="56" height="40" fill="${C.negro}"/>`);
    b.push(`<rect x="${x - 20}" y="${y - 2}" width="48" height="32" fill="${col}"/>`);
    b.push(texto(n, x + 4, y + 7, 2, C.noche, { centro: true }));
    const arriba = i % 2 === 0;
    const ty = arriba ? y - 66 : y + 50;
    const w = ancho(nombre, 2) + 16;
    b.push(`<rect x="${x + 4 - w / 2}" y="${ty - 8}" width="${w}" height="30" fill="${C.noche}" opacity="0.85"/>`);
    b.push(texto(nombre, x + 4, ty, 2, C.tinta, { centro: true }));
  });
  // Qué se hace una vez y qué se repite en cada requerimiento.
  const llave = (x1, x2, yy, col, txt) => {
    b.push(`<rect x="${x1}" y="${yy}" width="${x2 - x1}" height="4" fill="${col}"/>`);
    b.push(`<rect x="${x1}" y="${yy - 12}" width="4" height="12" fill="${col}"/>`);
    b.push(`<rect x="${x2 - 4}" y="${yy - 12}" width="4" height="12" fill="${col}"/>`);
    const w = ancho(txt, 2) + 16, cx = (x1 + x2) / 2;
    b.push(`<rect x="${cx - w / 2}" y="${yy + 8}" width="${w}" height="26" fill="${C.noche}"/>`);
    b.push(texto(txt, cx, yy + 14, 2, col, { centro: true }));
  };
  llave(xs[0] - 30, xs[1] + 40, y + 90, C.azul, 'UNA VEZ');
  llave(xs[2] - 30, xs[4] + 40, y + 90, C.oro, 'CADA REQUERIMIENTO');
  // flecha de regreso de 1-5 a 1-3
  for (let x = xs[2] + 4; x < xs[4] + 4; x += 12) b.push(`<rect x="${x}" y="${y + 74}" width="6" height="4" fill="${C.oro}" opacity="0.7"/>`);
  b.push(sprite(['..K', '.KK', 'KKK', '.KK', '..K'], xs[2] - 2, y + 70, 3, { K: C.oro }));
  b.push(sprite(CASTILLO, W - 96, y - 44, 6, { K: C.negro, G: C.gris, R: C.rojo }));
  b.push(texto('MUNDO 1: TU PROYECTO HEREDADO', W / 2, 24, 3, C.oro, { centro: true, sombra: C.noche }));
  // el héroe (tú) camina por el camino
  const yo = sprite(HEROE, 0, 0, 3, { H: C.rojo, S: C.piel, E: C.negro, R: C.azul, A: C.oro, B: C.cafeOsc });
  const yoY = y - 40;
  b.push(`<g transform="translate(${xs[0] - 8} ${yoY})">${yo}<animateTransform attributeName="transform" type="translate" values="${xs[0] - 8} ${yoY};${xs[4] - 8} ${yoY}" dur="8s" repeatCount="indefinite"/></g>`);
  return svg(W, H, b.join('\n'), 'LegacyForge: mapa de uso, del 1-1 instalar al 1-5 cerrar');
}

const AGENTES = [
  ['INVESTIGADOR', C.azul, C.oro, 'RECORRE EL FLUJO'], ['HISTORIADOR', C.cafe, C.gris, 'LEE LA HISTORIA'],
  ['LECTOR', C.gris, C.azul, 'LEE LOGS Y TRAZAS'], ['SIMULADOR', C.morado, C.verde, 'CASOS DE CAJA NEGRA'],
  ['DISENADOR', C.verde, C.tinta, 'DISENA PRUEBAS'], ['EVALUADOR', C.oro, C.morado, 'PESA CADA OPCION'],
  ['IMPACTO', C.naranja, C.rojo, 'MIDE EL ALCANCE'], ['CRITICO', C.rojo, C.negro, 'BUSCA LA FALLA'],
  ['VERIFICADOR', C.verdeOsc, C.oro, 'REVISA EL CAMBIO'], ['DEPENDENCIAS', C.acero, C.naranja, 'REVISA PAQUETES'],
  ['DOCUMENTADOR', C.tinta, C.azul, 'SETUP, ARCHITECTURE'], ['REDACTOR', C.ladrillo, C.tinta, 'TEXTO PARA OTRAS AREAS'],
  ['CONCILIADOR', C.azul, C.verde, 'CUADRA DOS FUENTES'],
];

function party() {
  const cols = 5, cw = 188, ch = 120, top = 56;
  const W = cols * cw + 20, H = top + Math.ceil(AGENTES.length / cols) * ch + 10;
  const b = [`<rect width="${W}" height="${H}" fill="${C.noche}"/>`];
  b.push(texto('LA PARTY: 13 AGENTES DE SOLO LECTURA', W / 2, 18, 3, C.oro, { centro: true, sombra: C.rojo }));
  AGENTES.forEach(([nombre, tunica, sombrero, hab], i) => {
    const x = 10 + (i % cols) * cw, y = top + Math.floor(i / cols) * ch;
    b.push(`<rect x="${x + 4}" y="${y}" width="${cw - 8}" height="${ch - 10}" fill="${C.cielo}"/>`);
    b.push(`<rect x="${x + 4}" y="${y}" width="${cw - 8}" height="4" fill="${tunica}"/>`);
    b.push(sprite(HEROE, x + cw / 2 - 16, y + 12, 4, { H: sombrero, S: C.piel, E: C.negro, R: tunica, A: C.oro, B: C.cafeOsc }));
    b.push(texto(nombre, x + cw / 2, y + 66, 2, C.tinta, { centro: true }));
    b.push(texto(hab, x + cw / 2, y + 88, 1, C.oro, { centro: true }));
  });
  return svg(W, H, b.join('\n'), 'LegacyForge: los 13 agentes');
}

const GUARDIANES = [
  ['APPLY', C.rojo], ['AGENTES', C.morado], ['SECRETOS', C.oro], ['GIT', C.naranja],
  ['PRODUCCION', C.rojo], ['RESPALDO', C.verde], ['FORMATO', C.azul], ['SALIDAS', C.gris],
  ['INFORME', C.morado], ['INICIO', C.verde], ['CIERRE', C.azul], ['PREGUNTAS', C.naranja],
];

function guardianes() {
  const cols = 6, cw = 156.67, ch = 112, top = 56;
  const W = 960, H = top + Math.ceil(GUARDIANES.length / cols) * ch + 10;
  const b = [`<rect width="${W}" height="${H}" fill="${C.noche}"/>`];
  b.push(texto(`${GUARDIANES.length} GUARDIANES (HOOKS) VIGILAN FUERA DEL MODELO`, W / 2, 18, 2, C.oro, { centro: true, sombra: C.rojo }));
  GUARDIANES.forEach(([nombre, col], i) => {
    const fila = Math.floor(i / cols);
    const enFila = fila === 0 ? cols : GUARDIANES.length - cols;
    const offset = (W - 20 - enFila * cw) / 2;
    const x = 10 + offset + (i % cols) * cw, y = top + fila * ch;
    b.push(sprite(ESCUDO, x + cw / 2 - 22, y, 5, { K: C.negro, M: col, L: C.tinta }));
    b.push(texto(nombre, x + cw / 2, y + 62, 2, C.tinta, { centro: true }));
  });
  return svg(W, H, b.join('\n'), `LegacyForge: los ${GUARDIANES.length} hooks`);
}

function separador() {
  const W = 960, H = 24;
  const b = [];
  for (let x = 0; x < W; x += 24) {
    b.push(sprite(['..*..', '.***.', '*****', '.***.', '..*..'], x + 6, 4, 3, { '*': x % 48 ? C.oro : C.naranja }));
  }
  return svg(W, H, b.join('\n'), 'separador');
}

const salidas = { 'titulo.svg': titulo(), 'mapa.svg': mapa(), 'party.svg': party(),
  'guardianes.svg': guardianes(), 'separador.svg': separador() };
for (const [f, s] of Object.entries(salidas)) {
  fs.writeFileSync(path.join(DIR, f), s);
  console.log(`docs/arte/${f}  ${(s.length / 1024).toFixed(1)} KB`);
}
