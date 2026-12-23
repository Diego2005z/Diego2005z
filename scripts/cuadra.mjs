// Dibuja la cuadra de proyectos: cinco locales que, uno al lado del otro, forman una sola calle.
//
//   node scripts/cuadra.mjs

import { mkdir, writeFile } from 'node:fs/promises';
import { Lienzo, tono } from './lienzo.mjs';

const ANCHO = 84;
const ALTO = 88;
const SUELO = 82;
const VITRINA = { x: 8, y: 46, ancho: 48, alto: 28 };
const SALIDA = new URL('../cuadra/', import.meta.url);

const NEGRO = '#17121f';
const METAL = '#cfd6dc';
const CABLE = '#7b7386';

// Letra de 5 × 7 para los letreros.
const LETRA = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#..##', '#...#', '#...#', '.####'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#.#.#', '#..##', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
};

// Texto centrado, en degradado vertical y con sombra, como los afiches chicha. `k` es el tamaño de cada píxel.
function rotular(lienzo, texto, y, colores, sombra, k = 1) {
  const largo = [...texto].reduce((suma, letra) => suma + (LETRA[letra][0].length + 1) * k, -k);
  for (const capa of ['sombra', 'letra']) {
    let x = Math.round((ANCHO - largo) / 2);
    for (const letra of texto) {
      LETRA[letra].forEach((fila, j) => {
        [...fila].forEach((c, i) => {
          if (c !== '#') return;
          if (capa === 'sombra') lienzo.rect(x + i * k + 1, y + j * k + 1, k, k, sombra);
          else lienzo.rect(x + i * k, y + j * k, k, k, colores[Math.floor((j * colores.length) / 7)]);
        });
      });
      x += (LETRA[letra][0].length + 1) * k;
    }
  }
}

// ---------- vitrinas, de 48 × 28 ----------

function refrigerador(v) {
  v.rect(6, 1, 21, 27, NEGRO);
  v.rect(7, 2, 19, 25, '#dfe9ee');
  v.rect(7, 2, 1, 25, '#ffffff');
  v.rect(9, 4, 13, 20, '#2f6f8f');
  v.rect(9, 4, 13, 1, '#bff1ff');
  v.rect(9, 10, 13, 1, '#d7eef5');
  v.rect(9, 17, 13, 1, '#d7eef5');
  v.rect(23, 11, 1, 7, '#7c8b95');
  const frasco = (x, y, tapa) => {
    v.rect(x, y, 2, 1, tapa);
    v.rect(x, y + 1, 2, 3, '#f4fbff');
    v.punto(x + 1, y + 2, tapa);
  };
  frasco(10, 6, '#ff7a59');
  frasco(13, 6, '#4bd0a0');
  frasco(16, 6, '#ffd15c');
  frasco(19, 6, '#ff7a59');
  frasco(10, 13, '#4bd0a0');
  frasco(13, 13, '#4bd0a0');
  frasco(19, 13, '#ffd15c');
  v.rect(9, 20, 6, 4, '#ffffff');
  v.rect(11, 21, 2, 2, '#e8504a');
  v.rect(17, 20, 5, 4, '#f3d9c0');

  // termómetro y copo de nieve
  v.rect(33, 2, 7, 20, NEGRO);
  v.rect(32, 17, 9, 8, NEGRO);
  v.rect(34, 3, 5, 15, '#ffffff');
  v.rect(33, 18, 7, 6, '#ffffff');
  v.rect(35, 11, 3, 9, '#3f9df0');
  v.rect(34, 19, 5, 4, '#3f9df0');
  v.punto(35, 19, '#c9e8ff');
  for (const y of [5, 8, 11, 14]) v.punto(38, y, '#7c8b95');
  v.sprite(['#.#.#', '.###.', '#####', '.###.', '#.#.#'], 42, 5, { '#': '#bff1ff' });
}

function repisas(v) {
  for (const y of [13, 26]) {
    v.rect(1, y, 46, 1, '#e3b06d');
    v.rect(1, y + 1, 46, 1, '#7a4a24');
  }
  // robot, copa y nave
  v.sprite(['..#..', '#####', '#a#a#', '#####', '.###.', '#####', '#.#.#', '.#.#.'], 4, 5, { '#': '#8fd0d8', a: '#ff5c5c' });
  v.sprite(['y###y', 'y###y', '.###.', '..#..', '..#..', '.###.', '#####'], 15, 6, { '#': '#ffc93c', y: '#d99a1c' });
  v.sprite(['......##....', '....#aaaa#..', '..#########.', '.###########', '..o..o..o...'], 26, 8, {
    '#': '#d7dbe6', a: '#5ec8ff', o: '#ff8a3c',
  });
  // cámara, cartas y dinosaurio
  v.sprite(['..###......', '###########', '###kkkkk#r#', '###kawak###', '###kaaak###', '###kkkkk###'], 3, 20, {
    '#': '#a99bd0', k: NEGRO, r: '#ff5c5c', a: '#7fd1ff', w: '#ffffff',
  });
  v.rect(18, 18, 6, 8, '#f6f1e4');
  v.rect(19, 19, 4, 3, '#e8504a');
  v.rect(22, 19, 6, 7, '#f6f1e4');
  v.rect(23, 20, 4, 3, '#3f9df0');
  v.sprite(['.....####', '.....#k##', '.....####', '#...###..', '##.####..', '.######..', '..#..#...', '..#..#...'], 34, 18, {
    '#': '#57b86a', k: NEGRO,
  });
}

function valvula(v) {
  const luz = '#79b4ff';
  const sombra = '#1c4c96';
  const pieza = (x, y, ancho, alto) => {
    v.rect(x - 1, y - 1, ancho + 2, alto + 2, NEGRO);
    v.rect(x, y, ancho, alto, '#2f78d8');
    v.rect(x, y, ancho, 1, luz);
    v.rect(x, y + alto - 1, ancho, 1, sombra);
  };
  // volante y vástago
  v.rect(22, 3, 4, 9, NEGRO);
  v.rect(23, 3, 2, 9, METAL);
  pieza(14, 2, 20, 2);
  // bonete y cuerpo
  pieza(20, 9, 8, 3);
  pieza(17, 13, 14, 3);
  pieza(14, 17, 20, 9);
  // bridas
  pieza(8, 15, 3, 12);
  pieza(37, 15, 3, 12);
  v.rect(11, 18, 3, 7, '#2f78d8');
  v.rect(34, 18, 3, 7, '#2f78d8');
  v.rect(17, 19, 3, 5, luz);
  v.rect(28, 19, 4, 6, sombra);
  for (const y of [16, 20, 24]) {
    v.rect(7, y, 1, 2, METAL);
    v.rect(40, y, 1, 2, METAL);
  }
  for (const x of [18, 23, 28]) v.punto(x, 14, '#e6edf2');
}

function tubos(v) {
  const HIERRO = '#8f9aa6';
  const COBRE = '#c2703a';
  const tubo = (x, y, color) => {
    v.sprite(['..####..', '.#oooo#.', '#o####o#', '#o#ii#o#', '#o#ii#o#', '#o####o#', '.#oooo#.', '..####..'], x, y, {
      '#': NEGRO, o: color, i: '#0c0a12',
    });
    v.rect(x + 3, y + 1, 2, 1, tono(color, 50));
  };
  tubo(2, 19, COBRE);
  tubo(10, 19, HIERRO);
  tubo(18, 19, COBRE);
  tubo(6, 12, HIERRO);
  tubo(14, 12, COBRE);
  tubo(10, 5, HIERRO);
  // brida con sus pernos
  v.rect(34, 23, 8, 4, NEGRO);
  v.rect(35, 23, 6, 4, '#8a6424');
  v.sprite([
    '.....######.....', '...##aaaaaa##...', '..#aabaaaabaa#..', '.#aaaaaaaaaaaa#.', '.#abaa####aaba#.',
    '#aaaa#iiii#aaaa#', '#aaa#iiiiii#aaa#', '#aba#iiiiii#aba#', '#aaa#iiiiii#aaa#', '#aaaa#iiii#aaaa#',
    '.#abaa####aaba#.', '.#aaaaaaaaaaaa#.', '..#aabaaaabaa#..', '...##aaaaaa##...', '.....######.....',
  ], 30, 8, { '#': NEGRO, a: '#d8a03c', b: '#5c3d12', i: '#0c0a12' });
}

function yunque(v) {
  // terminal
  v.rect(2, 2, 21, 14, NEGRO);
  v.rect(3, 3, 19, 12, '#241b2c');
  v.rect(3, 3, 19, 2, '#5b4a68');
  v.punto(4, 3, '#ff6b5c');
  v.punto(6, 3, '#ffc94d');
  v.punto(8, 3, '#57c878');
  v.sprite(['#..', '.#.', '..#', '.#.', '#..'], 5, 8, { '#': '#ff9d42' });
  v.rect(10, 12, 5, 1, '#ffe2b0');
  // yunque con el metal al rojo vivo, martillo y chispas
  v.sprite([
    '..............####........', '............##yyyy##......', '..kkkkkkkkkkkkkkkkkkkkkkkk', '.kggggggggggggggggggggggk.',
    'kaaaaaaaaaaaaaaaaaaaaaak..', '.kkkkaaaaaaaaaaaaaaakkk...', '.....kkaaaaaaaaaaakk......', '.......kaaaaaaaaak........',
    '.......kaaaaaaaaak........', '......kaaaaaaaaaaak.......', '....kkaaaaaaaaaaaaakk.....', '....kkkkkkkkkkkkkkkkk.....',
  ], 20, 15, { '#': '#ff7a2f', y: '#ffe27a', k: NEGRO, g: '#aeb6c4', a: '#667086' });
  v.sprite(['kkkkkk', 'kggggk', 'kaaaak', 'kkttkk', '..tt..', '..tt..'], 36, 2, {
    k: NEGRO, g: '#d4dae4', a: '#8791a5', t: '#a86a3a',
  });
  const chispas = [[28, 13], [26, 10], [43, 12], [45, 9], [30, 9], [42, 15], [24, 13]];
  chispas.forEach(([x, y], i) => v.punto(x, y, i % 2 ? '#ffe27a' : '#ff9d42'));
}

// ---------- lo que hay arriba de cada letrero ----------

function segundoPiso(l, pared) {
  l.rect(5, 9, 74, 14, NEGRO);
  l.rect(6, 10, 72, 13, pared);
  l.rect(4, 8, 76, 3, NEGRO);
  l.rect(5, 9, 74, 1, tono(pared, 40));
  [10, 27, 44, 61].forEach((x, i) => {
    const prendida = i === 1 || i === 3;
    l.rect(x, 12, 13, 9, NEGRO);
    l.rect(x + 1, 13, 11, 7, prendida ? '#ffc94f' : '#1b3444');
    l.rect(x + 1, 13, 11, 1, prendida ? '#fff0b8' : '#2f5468');
    l.rect(x + 6, 13, 1, 7, NEGRO);
  });
}

function azotea(l) {
  // tanque de agua y tendal
  l.rect(9, 10, 13, 13, NEGRO);
  l.rect(10, 11, 11, 11, '#4a5174');
  l.rect(10, 11, 11, 1, '#8890b4');
  l.rect(12, 12, 1, 10, '#646c92');
  l.rect(12, 8, 7, 2, NEGRO);
  l.rect(34, 10, 1, 13, CABLE);
  l.rect(72, 10, 1, 13, CABLE);
  l.rect(34, 11, 39, 1, CABLE);
  l.rect(38, 12, 7, 8, '#d9d3e2');
  l.rect(48, 12, 5, 6, '#e8504a');
  l.rect(56, 12, 6, 9, '#ffc93c');
  l.rect(65, 12, 4, 6, '#5ec8ff');
}

function enObra(l) {
  // columnas con fierros y un muro de ladrillo a medio subir
  for (const x of [8, 31, 54, 73]) {
    l.rect(x, 13, 5, 10, NEGRO);
    l.rect(x + 1, 13, 3, 10, '#a8a2a8');
    l.rect(x + 1, 8 + (x % 3), 1, 6, '#c06a3c');
    l.rect(x + 3, 9 + (x % 2), 1, 5, '#c06a3c');
  }
  l.rect(36, 16, 18, 7, NEGRO);
  l.rect(36, 17, 18, 6, '#b0573f');
  for (let y = 17; y < 23; y += 2) {
    l.rect(36, y + 1, 18, 1, '#8a3f2e');
    for (let x = 38 + (y % 4 === 1 ? 0 : 3); x < 54; x += 6) l.punto(x, y, '#8a3f2e');
  }
}

function antena(l) {
  l.rect(20, 9, 1, 14, CABLE);
  l.rect(15, 11, 11, 1, CABLE);
  l.rect(17, 14, 7, 1, CABLE);
  // gallinazo
  l.sprite(['..aa.......', '.baaa......', '..aaaa.....', '..aaaaaaa..', '...aaaaaaaa', '....aaaa...', '.....b.b...'], 50, 16, {
    a: '#4b4358', b: '#a48f86',
  });
}

function chimenea(l) {
  l.rect(58, 10, 11, 13, NEGRO);
  l.rect(59, 11, 9, 12, '#8a4a3a');
  for (let y = 13; y < 23; y += 3) l.rect(59, y, 9, 1, '#6a3429');
  l.rect(57, 9, 13, 3, NEGRO);
  l.rect(58, 10, 11, 1, '#b0675a');
  l.sprite(['........####', '.......#####', '...###..###.', '..#####.....', '...####.....', '...##.......'], 60, 2, { '#': '#aca4b1' });
}

// ---------- la calle ----------

function colgarCables(l, lugar) {
  for (const [alto, caida] of [[1, 3], [3, 4]]) {
    for (let x = 0; x < ANCHO; x++) {
      const t = (x + 0.5) / ANCHO;
      l.punto(x, Math.round(alto + caida * 4 * t * (1 - t)), CABLE);
    }
  }
  if (lugar > 0) l.rect(0, 0, 1, SUELO, '#6b6375');
  if (lugar < LOCALES.length - 1) l.rect(ANCHO - 1, 0, 1, SUELO, '#a199aa');
}

// En celular el letrero ocupa también el lugar de la azotea, para que el nombre se lea.
function dibujarLocal({ lineas, pared, letrero, letras, toldo, interior, vitrina, arriba, perro }, lugar, movil) {
  const l = new Lienzo(ANCHO, ALTO);
  const clara = tono(pared, 28);
  const oscura = tono(pared, -26);
  const marco = tono(pared, -48);

  if (!movil) arriba(l, pared);
  colgarCables(l, lugar);

  // El contorno negro deja leer el local sobre fondo claro y sobre fondo oscuro.
  l.rect(2, 30, 80, SUELO - 29, NEGRO);
  l.rect(3, 31, 78, SUELO - 31, pared);
  l.rect(3, 31, 1, SUELO - 31, clara);
  l.rect(79, 31, 2, SUELO - 31, oscura);
  for (let y = 76; y < SUELO; y += 3) l.rect(4, y, 75, 1, oscura);

  const y0 = movil ? 0 : 22;
  l.rect(1, y0, 82, 37 - y0, NEGRO);
  l.rect(2, y0 + 1, 80, 35 - y0, letrero);
  l.rect(2, y0 + 1, 80, 1, tono(letrero, 34));
  l.rect(2, 35, 80, 1, tono(letrero, -24));
  if (movil) {
    const primera = 19 - lineas.length * 8;
    lineas.forEach((linea, i) => rotular(l, linea, primera + i * 16, letras, tono(letrero, -40), 2));
  } else {
    rotular(l, lineas.join(''), 26, letras, tono(letrero, -40));
  }

  const { x, y, ancho, alto } = VITRINA;
  l.rect(x - 2, y - 2, ancho + 4, alto + 4, NEGRO);
  l.rect(x - 1, y - 1, ancho + 2, alto + 2, marco);
  const v = new Lienzo(ancho, alto);
  v.rect(0, 0, ancho, alto, interior[0]);
  v.rect(0, 20, ancho, 8, interior[1]);
  v.rect(0, 20, ancho, 1, tono(interior[1], 22));
  vitrina(v);
  l.pegar(v, x, y);
  l.rect(x - 3, y + alto + 2, ancho + 6, 2, clara);

  l.rect(62, 46, 15, SUELO - 46, NEGRO);
  l.rect(63, 47, 13, SUELO - 47, marco);
  l.rect(65, 49, 9, 17, interior[0]);
  l.rect(65, 49, 9, 1, tono(interior[0], 30));
  for (let i = 0; i < 6; i++) l.punto(66 + i, 61 - i, tono(interior[0], 40));
  l.rect(65, 69, 9, 10, oscura);
  l.rect(73, 67, 1, 2, '#ffd98a');

  // toldo a rayas con ondas
  l.rect(4, 38, 76, 1, NEGRO);
  for (let i = 0; i < 76; i++) {
    const color = toldo[Math.floor(i / 4) % 2];
    const largo = i % 4 === 0 || i % 4 === 3 ? 5 : 6;
    l.rect(4 + i, 39, 1, largo, color);
    l.punto(4 + i, 39, tono(color, 24));
    l.punto(4 + i, 39 + largo, NEGRO);
  }

  // vereda
  l.rect(0, SUELO, ANCHO, 1, NEGRO);
  l.rect(0, SUELO + 1, ANCHO, 4, '#a39aa3');
  l.rect(0, SUELO + 1, ANCHO, 1, '#c9c0c6');
  for (let i = 13; i < ANCHO; i += 21) l.rect(i, SUELO + 2, 1, 3, '#847b86');
  l.rect(0, ALTO - 1, ANCHO, 1, NEGRO);

  if (perro) {
    // viringo: perro peruano sin pelo, con su mechón
    l.sprite([
      '..yy.k.........k', '.kkkkk........k.', 'kkwkkk.......kk.', 'kkkkkkkkkkkkkk..', '..kkkkkkkkkkkkk.',
      '....kkkkkkkkkkk.', '....kkkk...kkkk.', '....kk.k...kk.k.', '....k..k...k..k.',
    ], 40, SUELO - 6, { k: '#3b3444', y: '#e0b34a', w: '#f4efe6' });
  }
  return l.svg();
}

const LOCALES = [
  {
    archivo: 'coldcare', lineas: ['COLD', 'CARE'], pared: '#3c7f95', letrero: '#12384f', letras: ['#ffffff', '#c6f3ff', '#7fdcff', '#4cbcf5'],
    toldo: ['#f3f7f8', '#2f9fc4'], interior: ['#123247', '#1f4e63'], vitrina: refrigerador, arriba: segundoPiso,
  },
  {
    archivo: 'fundigsac', lineas: ['FUNDIG', 'SAC'], pared: '#8a94a3', letrero: '#173b7a', letras: ['#ffffff', '#ffffff', '#ffd9a0', '#ff9d42'],
    toldo: ['#f0a23c', '#1f4c96'], interior: ['#26303f', '#39465a'], vitrina: valvula, arriba: enObra,
  },
  {
    archivo: 'collectioneer', lineas: ['COLLEC', 'TIONEER'], pared: '#7a5aa6', letrero: '#3a1f55', letras: ['#fff6c8', '#ffd23c', '#ff8f5a', '#ff5c9a'],
    toldo: ['#ffd15c', '#d8457e'], interior: ['#2a1c40', '#3c2a57'], vitrina: repisas, arriba: azotea,
  },
  {
    archivo: 'dmey', lineas: ['DMEY'], pared: '#a65b45', letrero: '#2b2438', letras: ['#fff1c4', '#ffd36b', '#ff9d42', '#ff6a3f'],
    toldo: ['#e9dcc7', '#3f4c66'], interior: ['#2b2233', '#43344a'], vitrina: tubos, arriba: antena, perro: true,
  },
  {
    archivo: 'promptforge', lineas: ['PROMPT', 'FORGE'], pared: '#6f4a3f', letrero: '#241a24', letras: ['#ffe27a', '#ffb23f', '#ff7a2f', '#f0432f'],
    toldo: ['#d9593a', '#2c2230'], interior: ['#3a1d1c', '#5a2a22'], vitrina: yunque, arriba: chimenea,
  },
];

await mkdir(SALIDA, { recursive: true });
for (const [lugar, local] of LOCALES.entries()) {
  for (const movil of [false, true]) {
    const dibujo = dibujarLocal(local, lugar, movil);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ANCHO} ${ALTO}" width="${ANCHO * 2}" height="${ALTO * 2}" shape-rendering="crispEdges">${dibujo}</svg>\n`;
    const archivo = `${local.archivo}${movil ? '-movil' : ''}.svg`;
    await writeFile(new URL(archivo, SALIDA), svg);
    console.log(`cuadra/${archivo}  ${(svg.length / 1024).toFixed(0)} KB`);
  }
}
