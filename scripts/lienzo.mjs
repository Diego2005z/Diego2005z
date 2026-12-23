// Lienzo de píxeles que se exporta como SVG, y las dos letras que usa la ciudad.

export class Lienzo {
  constructor(ancho, alto) {
    this.ancho = ancho;
    this.alto = alto;
    this.pixeles = new Array(ancho * alto).fill(null);
  }

  punto(x, y, color) {
    if (x < 0 || y < 0 || x >= this.ancho || y >= this.alto) return;
    this.pixeles[y * this.ancho + x] = color;
  }

  rect(x, y, ancho, alto, color) {
    for (let j = 0; j < alto; j++) {
      for (let i = 0; i < ancho; i++) this.punto(x + i, y + j, color);
    }
  }

  // Dibuja filas de texto: cada letra se busca en la paleta y lo que no está queda transparente.
  sprite(filas, x, y, paleta) {
    filas.forEach((fila, j) => {
      [...fila].forEach((letra, i) => {
        if (paleta[letra]) this.punto(x + i, y + j, paleta[letra]);
      });
    });
  }

  pegar(otro, x, y) {
    otro.pixeles.forEach((color, i) => {
      if (color) this.punto(x + (i % otro.ancho), y + Math.floor(i / otro.ancho), color);
    });
  }

  // Une los píxeles vecinos del mismo color en rectángulos y saca un solo path por color.
  svg() {
    const { ancho, alto, pixeles } = this;
    const listos = new Uint8Array(ancho * alto);
    const trazos = new Map();
    const libre = (i, color) => pixeles[i] === color && !listos[i];

    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const inicio = y * ancho + x;
        const color = pixeles[inicio];
        if (!color || listos[inicio]) continue;

        let w = 1;
        while (x + w < ancho && libre(inicio + w, color)) w++;
        let h = 1;
        const filaLibre = (fila) => {
          for (let i = 0; i < w; i++) if (!libre(fila * ancho + x + i, color)) return false;
          return true;
        };
        while (y + h < alto && filaLibre(y + h)) h++;

        for (let j = 0; j < h; j++) listos.fill(1, (y + j) * ancho + x, (y + j) * ancho + x + w);
        trazos.set(color, `${trazos.get(color) ?? ''}M${x} ${y}h${w}v${h}h-${w}z`);
      }
    }
    return [...trazos].map(([color, d]) => `<path fill="${color}" d="${d}"/>`).join('');
  }
}

// Aclara u oscurece un color #rrggbb.
export function tono(hex, cambio) {
  const canal = (i) => Math.min(255, Math.max(0, parseInt(hex.slice(i, i + 2), 16) + cambio));
  return `#${[1, 3, 5].map((i) => canal(i).toString(16).padStart(2, '0')).join('')}`;
}

// Azar con semilla: el mismo texto da siempre la misma serie, así un edificio no cambia de un día a otro.
export function azar(semilla) {
  let h = 2166136261;
  for (const letra of semilla) h = Math.imul(h ^ letra.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

// Letra chica de 3 × 5.
const CHICA = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110',
  E: '111100110100111', F: '111100110100100', G: '011100101101011', I: '111010010010111',
  J: '001001001101010', K: '101101110101101', L: '100100100100111', M: '101111111101101',
  N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101',
  S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010',
  W: '101101111111101', Y: '101101010010010',
};

export function escribir(lienzo, texto, x, y, color) {
  [...texto].forEach((letra, n) => {
    [...(CHICA[letra] ?? '')].forEach((bit, i) => {
      if (bit === '1') lienzo.punto(x + n * 4 + (i % 3), y + Math.floor(i / 3), color);
    });
  });
}

// Letra gruesa del letrero, en una grilla de 12 de alto que se dibuja al doble.
export const GRUESA = {
  D: ['########..', '#########.', '###...####', '###....###', '###....###', '###....###',
    '###....###', '###....###', '###....###', '###...####', '#########.', '########..'],
  I: new Array(12).fill('####'),
  E: ['#########', '#########', '###......', '###......', '###......', '#######..',
    '#######..', '###......', '###......', '###......', '#########', '#########'],
  G: ['..#######.', '.#########', '####...###', '###.......', '###.......', '###..#####',
    '###..#####', '###....###', '###....###', '####...###', '.#########', '..#######.'],
  O: ['..######..', '.########.', '####..####', '###....###', '###....###', '###....###',
    '###....###', '###....###', '###....###', '####..####', '.########.', '..######..'],
  S: ['..#######.', '.#########', '####...###', '###.......', '####......', '.#######..',
    '..#######.', '......####', '.......###', '###...####', '#########.', '.#######..'],
  T: ['##########', '##########', ...new Array(10).fill('...####...')],
};
