// La escena: Lima vista desde el mar, con un edificio por mes sobre los acantilados de la Costa Verde.

import { azar, escribir, GRUESA, Lienzo, tono } from './lienzo.mjs';
import { apoyo, llegada, PALETA, paso, quieto, zancada } from './personaje.mjs';
import { TEMAS } from './temas.mjs';

const ALTO = 164;
const CALLE = 116; // aquí se apoyan los edificios
const PRIMER_PISO = 8;
const MARGEN = 7;
const PERSONAJE = { ancho: 64, alto: 80 };
const LETRERO = { y: 6, alto: 24 };

// Tiempos de la entrada, en segundos y píxeles por segundo.
const SALIDA = 0.6;
const VELOCIDAD = 92;
const CUADRO = 0.11;
const FESTEJO = 0.9;

// ---------- edificios ----------

// Con más contribuciones la torre es más angosta y más alta. La cantidad de ventanas no cambia: una por día.
function forma(total) {
  if (total >= 200) return { columnas: 3, piso: 6, ventana: 4 };
  if (total >= 50) return { columnas: 4, piso: 7, ventana: 4 };
  if (total >= 10) return { columnas: 4, piso: 6, ventana: 4 };
  return { columnas: 5, piso: 5, ventana: 3 };
}

// Reparte los edificios en el espacio disponible. Si no entran, adelgaza el costado y al final quita el mes más antiguo.
function acomodar(meses, desde, hasta) {
  for (const costado of [3, 2, 1]) {
    const edificios = meses.map((mes) => {
      const f = forma(mes.total);
      return { mes, ...f, costado, frente: f.columnas * 5 + 2 };
    });
    const ocupado = edificios.reduce((suma, e) => suma + e.frente + costado, 0);
    const huecos = Math.max(1, edificios.length - 1);
    const libre = hasta - desde - ocupado;
    if (libre < huecos) continue;

    const separacion = Math.min(6, Math.floor(libre / huecos));
    let x = desde + Math.floor((libre - separacion * huecos) / 2);
    for (const e of edificios) {
      e.x = x;
      x += e.frente + costado + separacion;
    }
    return edificios;
  }
  return acomodar(meses.slice(1), desde, hasta);
}

function levantar(lienzo, e, t) {
  const { mes, x, frente, costado, columnas, piso, ventana } = e;
  const suerte = azar(mes.clave);
  const elegir = (lista) => lista[Math.floor(suerte() * lista.length)];

  // Se sortean antes que la azotea para que no cambien cuando el mes termina.
  const pared = elegir(t.fachadas);
  const toldo = elegir(t.toldos);
  const puertaIzquierda = suerte() < 0.5;
  const clara = tono(pared, t.luzFachada);
  const oscura = tono(pared, t.sombraFachada);
  const pisos = mes.enCurso ? Math.ceil(mes.dias / columnas) : Math.floor(mes.dias / columnas);
  const sobran = mes.enCurso ? 0 : mes.dias % columnas;
  const alto = PRIMER_PISO + pisos * piso + (mes.enCurso ? 0 : 3);
  const techo = CALLE - alto;

  lienzo.rect(x, techo, frente, alto, pared);
  lienzo.rect(x + frente, techo + 2, costado, alto - 2, oscura);
  lienzo.rect(x, techo, 1, alto, clara);

  const luz = new Lienzo(lienzo.ancho, lienzo.alto);
  const halo = new Lienzo(lienzo.ancho, lienzo.alto);
  const abrirVentana = (vx, vy, dia) => {
    lienzo.rect(vx, vy, 3, ventana, t.ventana.apagada);
    if (!mes.activos.has(dia)) return;
    halo.rect(vx - 1, vy - 1, 5, ventana + 2, t.ventana.halo);
    luz.rect(vx, vy, 3, ventana, t.ventana.encendida);
    luz.rect(vx, vy, 3, 1, t.ventana.brillo);
  };

  // El día 1 está abajo a la izquierda y el mes crece hacia arriba.
  for (let dia = 1; dia <= pisos * columnas; dia++) {
    const vx = x + 2 + ((dia - 1) % columnas) * 5;
    const vy = CALLE - PRIMER_PISO - Math.ceil(dia / columnas) * piso + 1;
    if (dia <= mes.dias) {
      abrirVentana(vx, vy, dia);
    } else {
      // piso a medio levantar: ladrillo abajo y columnas de fierro
      lienzo.rect(vx - 1, vy - 1, 6, piso, null);
      lienzo.rect(vx - 1, vy + piso - 3, 6, 2, t.ladrillo);
    }
  }

  if (mes.enCurso) {
    const base = pisos ? techo + 1 : CALLE - PRIMER_PISO + 1;
    for (let i = 0; i <= columnas; i++) {
      const largo = 6 + ((i * 7 + 3) % 4);
      lienzo.rect(x + Math.min(frente - 1, i * 5), base - largo, 1, largo + piso - 2, t.fierro);
    }
  } else {
    lienzo.rect(x - 1, techo, frente + 2, 2, clara);
    lienzo.rect(x + frente + 1, techo + 1, costado - 1, 1, oscura);
    let azoteaX = x + 2;
    let azoteaAncho = frente - 4;
    if (sobran) {
      // cuarto de azotea con los días que no completan un piso
      const ancho = sobran * 5 + 2;
      const cx = suerte() < 0.5 ? x + 1 : x + frente - ancho - 1;
      const cy = techo - ventana - 3;
      lienzo.rect(cx, cy, ancho, ventana + 3, tono(pared, -6));
      lienzo.rect(cx, cy, ancho, 1, clara);
      lienzo.rect(cx + ancho, cy + 1, 1, ventana + 2, oscura);
      for (let i = 0; i < sobran; i++) abrirVentana(cx + 2 + i * 5, cy + 2, pisos * columnas + i + 1);
      azoteaX = cx > x + 3 ? x + 1 : cx + ancho + 2;
      azoteaAncho = frente - ancho - 3;
    }
    ponerEnAzotea(lienzo, suerte(), azoteaX, techo, azoteaAncho, t, pataEn(e));
  }

  // primer piso: puerta, cortina metálica y toldo
  const tiendaX = x + (puertaIzquierda ? 7 : 2);
  lienzo.rect(x, CALLE - PRIMER_PISO + 1, frente, PRIMER_PISO - 1, t.primerPiso);
  lienzo.rect(x + (puertaIzquierda ? 2 : frente - 5), CALLE - 5, 3, 5, tono(t.primerPiso, 26));
  lienzo.rect(tiendaX, CALLE - 5, frente - 9, 5, tono(t.primerPiso, 12));
  for (let i = 0; i < frente - 9; i++) {
    lienzo.rect(tiendaX + i, CALLE - 7, 1, i % 3 === 2 ? 2 : 3, i % 4 < 2 ? toldo : tono(toldo, 34));
  }

  return { ...e, techo, luz: `<g opacity=".3">${halo.svg()}</g>${luz.svg()}` };
}

// Cada edificio sostiene el letrero con una pata en su centro.
const pataEn = (e) => Math.round(e.x + e.frente / 2) - 1;

function ponerEnAzotea(lienzo, suerte, x, techo, ancho, t, pata) {
  if (ancho < 6) return;
  if (suerte < 0.3) {
    // tanque de agua
    lienzo.rect(x + 2, techo - 8, 4, 1, tono(t.tanque, 20));
    lienzo.rect(x + 1, techo - 7, 6, 6, t.tanque);
    lienzo.rect(x + 1, techo - 7, 6, 1, tono(t.tanque, 40));
    lienzo.punto(x + 2, techo - 1, t.tanque);
    lienzo.punto(x + 5, techo - 1, t.tanque);
  } else if (suerte < 0.55 && ancho >= 13) {
    // tendal
    lienzo.rect(x, techo - 7, 13, 1, t.estructura);
    lienzo.rect(x, techo - 7, 1, 7, t.estructura);
    lienzo.rect(x + 12, techo - 7, 1, 7, t.estructura);
    lienzo.rect(x + 2, techo - 6, 3, 4, t.ropa[0]);
    lienzo.rect(x + 6, techo - 6, 2, 3, t.ropa[1]);
    lienzo.rect(x + 9, techo - 6, 2, 4, t.ropa[2]);
  } else if (suerte < 0.8) {
    // antena: lejos de la pata y por debajo de la viga, porque son del mismo color
    const ax = pata >= x - 1 && pata <= x + 5 ? x + ancho - 5 : x;
    const alto = Math.min(10, techo - LETRERO.y - LETRERO.alto - 8);
    lienzo.rect(ax + 2, techo - alto, 1, alto, t.estructura);
    lienzo.rect(ax, techo - alto + 1, 5, 1, t.estructura);
    lienzo.rect(ax + 1, techo - alto + 3, 3, 1, t.estructura);
  } else {
    // gallinazo
    lienzo.sprite(['..a....', '.aaa...', '..aaaa.', '..aaaaa', '...a.a.'], x, techo - 5, { a: t.ave });
  }
}

// ---------- fondo y suelo ----------

function pintarCielo(lienzo, t, finCiudad) {
  const cortes = [0, 12, 28, 44, 59, 73, 88, CALLE];
  const nubes = azar('nubes');
  t.cielo.forEach((color, i) => {
    lienzo.rect(0, cortes[i], lienzo.ancho, cortes[i + 1] - cortes[i], color);
    for (let n = 0; i > 0 && n < lienzo.ancho / 60; n++) {
      const x = Math.floor(nubes() * lienzo.ancho);
      const largo = 18 + Math.floor(nubes() * 46);
      lienzo.rect(x, cortes[i] - 2, largo, 2, color);
      lienzo.rect(x + 6, cortes[i] - 3, Math.max(4, largo - 16), 1, color);
    }
  });

  const inicioCerro = lienzo.ancho - 118;
  for (let x = Math.max(0, inicioCerro); x < lienzo.ancho; x++) {
    const subida = Math.sin(Math.min(1, ((x - inicioCerro) / 118) * 1.25) * (Math.PI / 2));
    const y = Math.round(CALLE + 8 - 34 * subida - 2 * Math.sin(x / 7));
    lienzo.rect(x, y, 1, CALLE - y, t.cerro);
  }

  const lejos = azar('lejos');
  for (let x = 0; x < finCiudad; ) {
    const ancho = 7 + Math.floor(lejos() * 13);
    const alto = 16 + Math.floor(lejos() * 24);
    lienzo.rect(x, CALLE - alto, ancho, alto, t.lejos);
    if (lejos() < 0.3) lienzo.rect(x + 2, CALLE - alto - 4, 1, 4, t.lejos);
    x += ancho;
  }
}

function pintarSuelo(lienzo, t, edificios) {
  const { ancho } = lienzo;

  lienzo.rect(0, CALLE, ancho, 5, t.calle);
  lienzo.rect(0, CALLE + 5, ancho, 1, t.pasto);
  lienzo.rect(0, CALLE + 6, ancho, 8, t.muro);
  lienzo.rect(0, CALLE + 6, ancho, 1, tono(t.muro, 22));
  lienzo.rect(0, CALLE + 13, ancho, 1, tono(t.muro, -26));
  for (const { mes, x, frente } of edificios) {
    escribir(lienzo, mes.nombre, Math.round(x + frente / 2 - 5.5), CALLE + 8, t.textoMuro);
  }

  const cima = CALLE + 14;
  const alto = 17;
  pintarAcantilado(lienzo, t.acantilado, cima, alto);

  // pista, vereda y mar
  const pista = cima + alto;
  lienzo.rect(0, pista, ancho, 4, t.pista);
  for (let x = 0; x < ancho; x += 14) lienzo.rect(x, pista + 2, 7, 1, t.raya);
  const vereda = pista + 4;
  lienzo.rect(0, vereda, ancho, ALTO - vereda, t.vereda);
  lienzo.rect(0, vereda, ancho, 1, tono(t.vereda, 24));
  for (let x = 5; x < ancho; x += 18) lienzo.rect(x, vereda + 1, 1, ALTO - vereda, t.junta);
  lienzo.rect(0, ALTO - 6, ancho, 1, t.junta);
  lienzo.rect(0, ALTO - 5, ancho, 5, t.mar);
}

// La Costa Verde: tierra surcada por la erosión, con estratos, derrumbes al pie y plantas que cuelgan.
function pintarAcantilado(lienzo, a, cima, alto) {
  const { ancho } = lienzo;
  const tierra = azar('acantilado');
  const hasta = (n) => Math.floor(tierra() * n);
  lienzo.rect(0, cima, ancho, alto, a.base);

  for (let x = -3; x < ancho; ) {
    const surco = 6 + hasta(9);
    const inicio = cima + 1 + hasta(4);
    let eje = x + Math.round(surco * 0.4);
    for (let y = inicio; y < cima + alto; y++) {
      if (tierra() < 0.28) eje += tierra() < 0.5 ? -1 : 1;
      const abre = (y - inicio) / alto;
      const luz = 1 + Math.round(surco * (0.16 + 0.2 * abre));
      const sombra = 1 + Math.round(surco * (0.2 + 0.28 * abre));
      lienzo.rect(eje - luz, y, luz, 1, a.luz);
      lienzo.rect(eje, y, sombra, 1, a.sombra);
    }
    x += surco;
  }
  for (const y of [cima + 6, cima + 11]) {
    for (let x = hasta(9); x < ancho; x += 10 + hasta(16)) lienzo.rect(x, y + hasta(2), 3 + hasta(6), 1, a.base);
  }
  for (let x = -4; x < ancho; x += 9 + hasta(17)) {
    const largo = 6 + hasta(9);
    lienzo.rect(x, cima + alto - 1, largo, 1, a.luz);
    lienzo.rect(x + 2, cima + alto - 2, largo - 4, 1, a.luz);
  }
  for (let i = 0; i < ancho / 22; i++) {
    const x = hasta(ancho);
    const largo = 7 + hasta(16);
    lienzo.rect(x, cima, largo, 2, a.verde);
    lienzo.rect(x + 1, cima + 2, largo - 3, 1, a.verde);
    for (let k = 1; k < largo - 3; k += 3) lienzo.rect(x + k, cima + 3, 2, 1 + hasta(4), a.verde);
  }
}

function pintarOlas(ancho, t, corrido) {
  const lienzo = new Lienzo(ancho, ALTO);
  const mar = azar('mar');
  for (let x = -6; x < ancho; ) {
    const largo = 5 + Math.floor(mar() * 16);
    lienzo.rect(x + corrido, ALTO - 5, largo, 1, t.espuma);
    if (largo > 9) lienzo.rect(x + 2 + corrido, ALTO - 4, largo - 6, 1, t.espuma);
    lienzo.rect(x + 4 - corrido, ALTO - 2, Math.floor(largo / 2), 1, t.ola);
    x += largo + 2 + Math.floor(mar() * 7);
  }
  return lienzo.svg();
}

// ---------- letrero ----------

const anchoLetra = (letra) => (letra === ' ' ? 7 : GRUESA[letra][0].length * 2);

function anchoLetrero(nombre) {
  return [...nombre].reduce((suma, letra) => suma + anchoLetra(letra) + 3, -3);
}

function pintarLetrero(nombre, t, ancho, edificios) {
  const nuevo = () => new Lienzo(ancho, ALTO);
  const largo = anchoLetrero(nombre);
  const x0 = Math.min(22, Math.round((ancho - largo) / 2));
  const y0 = LETRERO.y;

  const molde = nuevo();
  let x = x0;
  for (const letra of nombre) {
    if (letra !== ' ') {
      GRUESA[letra].forEach((fila, j) => {
        [...fila].forEach((c, i) => c === '#' && molde.rect(x + i * 2, y0 + j * 2, 2, 2, '#'));
      });
    }
    x += anchoLetra(letra) + 3;
  }
  const lleno = (px, py) =>
    px >= 0 && py >= 0 && px < ancho && py < ALTO && molde.pixeles[py * ancho + px] !== null;

  const letras = nuevo();
  const resplandor = nuevo();
  for (let py = 0; py < y0 + LETRERO.alto + 4; py++) {
    for (let px = 0; px < ancho; px++) {
      if (lleno(px, py)) {
        const filo = !lleno(px, py - 1) || !lleno(px - 1, py);
        letras.punto(px, py, filo ? t.filo : t.letras[Math.floor((py - y0) / 4)]);
      } else if (lleno(px - 1, py - 1) || lleno(px - 2, py - 2)) {
        letras.punto(px, py, t.canto);
      }
      if (t.resplandor && !lleno(px, py)) {
        const cerca = [-3, -2, -1, 0, 1, 2, 3].some((a) =>
          [-3, -2, -1, 0, 1, 2, 3].some((b) => Math.abs(a) + Math.abs(b) <= 4 && lleno(px + a, py + b)));
        if (cerca) resplandor.punto(px, py, t.resplandor);
      }
    }
  }

  // viga en celosía y patas que bajan hasta los techos
  const fierros = nuevo();
  const viga = y0 + LETRERO.alto + 2;
  fierros.rect(x0 - 3, viga, largo + 6, 1, t.estructura);
  fierros.rect(x0 - 3, viga + 4, largo + 6, 1, t.estructura);
  for (let i = 0; i < largo + 5; i++) {
    const zigzag = i % 8;
    fierros.punto(x0 - 3 + i, viga + 1 + (zigzag < 4 ? zigzag : 7 - zigzag), t.estructura);
  }
  for (const e of edificios) {
    const px = pataEn(e);
    const aLadrillo = e.mes.enCurso && e.mes.dias % e.columnas ? e.piso - 2 : 0; // el último piso está a medias
    if (px > x0 && px < x0 + largo - 2) fierros.rect(px, viga + 4, 2, e.techo + aLadrillo - viga - 4, t.estructura);
  }

  return `${fierros.svg()}<g class="neon">${
    t.resplandor ? `<g opacity=".2">${resplandor.svg()}</g>` : ''}${letras.svg()}</g>`;
}

// ---------- combi ----------

const COMBI = [
  '....cccccccccccccccccc.....',
  '...cccccccccccccccccccc....',
  '..ccggcgggcgggcgggcgggcc...',
  '..cgggcgggcgggcgggcggggc...',
  '..cgggcgggcgggcgggcgggggc..',
  '..ccccccccccccccccccccccccc',
  '..rrrrrrrrrrrrrrrrrrrrrrrrr',
  '..rcccccccccccccccccccccccy',
  '..zcccmmmccccccccccmmmccccz',
  '..zzzmmhmmzzzzzzzzmmhmmzzzz',
  '.....mhhhm........mhhhm....',
  '......mmm..........mmm.....',
];

function pintarCombi(t) {
  const lienzo = new Lienzo(42, 12);
  lienzo.sprite(COMBI, 0, 0, t.combi);
  const faro = t.faro ? `<path fill="${t.faro}" opacity=".22" d="M27 7l14-2v6l-14-2z"/>` : '';
  return `${faro}${lienzo.svg()}`;
}

// ---------- personaje ----------

// Lo que comparten todas las poses (cabeza y torso) se dibuja una sola vez y se reutiliza.
function posar() {
  const poses = { zancada, apoyo, paso, llegada, quieto };
  const sube = { paso: 1 }; // en el paso, el cuerpo va un píxel más arriba
  const leer = (nombre, x, y) => poses[nombre][y - (sube[nombre] ?? 0)]?.[x] ?? '.';
  const comun = new Lienzo(PERSONAJE.ancho, PERSONAJE.alto);
  const propio = Object.fromEntries(Object.keys(poses).map((n) => [n, new Lienzo(PERSONAJE.ancho, PERSONAJE.alto)]));

  for (let y = 0; y <= PERSONAJE.alto; y++) {
    for (let x = 0; x < PERSONAJE.ancho; x++) {
      const letra = leer('quieto', x, y);
      const igual = letra !== '.' && Object.keys(poses).every((n) => leer(n, x, y) === letra);
      if (igual) comun.punto(x, y, PALETA[letra]);
      for (const n of Object.keys(poses)) {
        const suya = leer(n, x, y);
        if (!igual && suya !== '.') propio[n].punto(x, y - (sube[n] ?? 0), PALETA[suya]);
      }
    }
  }
  const armar = (n) => `<use href="#cuerpo"${sube[n] ? ` y="-${sube[n]}"` : ''}/>${propio[n].svg()}`;
  return { cuerpo: comun.svg(), armar };
}

// Luz de la ciudad en las puntas del pelo, para que no se pierda en la noche.
function contraluz(color) {
  if (!color) return '';
  const lienzo = new Lienzo(PERSONAJE.ancho + 1, PERSONAJE.alto);
  quieto.forEach((fila, y) => {
    const fin = fila.trimEnd().replace(/\.+$/, '').length;
    if (fin && y < 14) lienzo.punto(fin - 1, y, color);
  });
  return `<g opacity=".8">${lienzo.svg()}</g>`;
}

// ---------- montaje ----------

function estilo(recorrido, combiDesde, combiHasta) {
  const correr = recorrido / VELOCIDAD;
  const llega = SALIDA + correr;
  const s = (n) => `${Number(n.toFixed(2))}s`;
  const cuadros = Math.ceil((llega + 0.5) / (CUADRO * 3));
  return `
.neon{animation:neon .8s .1s steps(1) backwards}
.luz{animation:prende .35s steps(1) backwards}
.corre{animation:corre ${s(correr)} ${s(SALIDA)} steps(${recorrido}) backwards}
.corriendo{animation:visible ${s(correr)} ${s(SALIDA)} backwards}
.p{animation:cuadro ${s(CUADRO * 3)} steps(1) ${cuadros}}
.p2{animation-delay:-${s(CUADRO * 2)}}
.p3{animation-delay:-${s(CUADRO)}}
.llega{animation:visible ${s(FESTEJO)} ${s(llega)}}
.queda{animation:oculto ${s(llega + FESTEJO)} backwards}
.parpado{animation:parpadeo 5s ${s(llega + 3)} steps(1) infinite}
.combi{animation:combi 28s ${s(llega + 3)} infinite backwards}
.ola2{animation:ola 1.8s steps(1) infinite}
@keyframes neon{0%{opacity:.25}35%{opacity:1}50%{opacity:.35}65%,to{opacity:1}}
@keyframes prende{0%{opacity:0}30%{opacity:1}50%{opacity:.2}70%,to{opacity:1}}
@keyframes corre{0%{transform:translateX(-${recorrido}px)}}
@keyframes visible{0%,to{opacity:1}}
@keyframes oculto{0%,to{opacity:0}}
@keyframes cuadro{0%{opacity:1}33.4%,to{opacity:0}}
@keyframes parpadeo{0%{opacity:0}96%{opacity:1}99%,to{opacity:0}}
@keyframes combi{0%{transform:translateX(${combiDesde}px);animation-timing-function:steps(${combiHasta - combiDesde})}35%,to{transform:translateX(${combiHasta}px)}}
@keyframes ola{0%{opacity:0}50%,to{opacity:1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
`.trim().replace(/\n/g, '');
}

export function dibujarCiudad(meses, { nombre, tema, ancho = 420 }) {
  const t = TEMAS[tema];
  const nuevo = () => new Lienzo(ancho, ALTO);
  const finCiudad = ancho - PERSONAJE.ancho - 2;

  const ciudad = nuevo();
  const edificios = acomodar(meses, MARGEN, finCiudad).map((e) => levantar(ciudad, e, t));
  const cielo = nuevo();
  pintarCielo(cielo, t, finCiudad);
  const suelo = nuevo();
  pintarSuelo(suelo, t, edificios);

  // El personaje sale de la izquierda y cada edificio se prende cuando pasa por delante.
  const x = ancho - PERSONAJE.ancho - 2;
  const y = ALTO - 6 - PERSONAJE.alto;
  const recorrido = x + PERSONAJE.ancho;
  const cuando = (e) => SALIDA + (e.x + e.frente / 2 + PERSONAJE.ancho / 2) / VELOCIDAD;
  const luces = edificios
    .map((e) => `<g class="luz" style="animation-delay:${cuando(e).toFixed(2)}s">${e.luz}</g>`)
    .join('');

  const { cuerpo, armar } = posar();
  const combiX = Math.round(ancho * 0.3);
  const sombra = `<path fill="${tono(t.vereda, -30)}" d="M12 79h42v2H12z"/>`;
  const activos = edificios.reduce((suma, e) => suma + e.mes.activos.size, 0);

  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${ALTO}" width="${ancho * 2}" height="${ALTO * 2}" shape-rendering="crispEdges" role="img" aria-labelledby="t d">`,
    `<title id="t">${nombre}: Lima ${t.momento}</title>`,
    `<desc id="d">Cada edificio es un mes y cada ventana, un día. Hay ${activos} ventanas prendidas, de ${edificios[0].mes.nombre} a ${edificios.at(-1).mes.nombre}: los días con actividad en GitHub.</desc>`,
    `<style>${estilo(recorrido, -(combiX + 44), ancho - combiX + 2)}</style>`,
    `<defs><g id="cuerpo">${cuerpo}</g></defs>`,
    // base del color de la calle: sin ella se ve una raya del cielo cuando la imagen no va a escala entera
    `<path fill="${t.calle}" d="M0 ${CALLE - 2}h${ancho}v${ALTO - CALLE + 2}H0z"/>`,
    cielo.svg(),
    pintarLetrero(nombre, t, ancho, edificios),
    ciudad.svg(),
    luces,
    suelo.svg(),
    `<g transform="translate(${combiX} ${CALLE - 8})"><g class="combi">${pintarCombi(t)}</g></g>`,
    pintarOlas(ancho, t, 0),
    `<g class="ola2" opacity="0"><path fill="${t.mar}" d="M0 ${ALTO - 5}h${ancho}v5H0z"/>${pintarOlas(ancho, t, 3)}</g>`,
    `<g transform="translate(${x} ${y})"><g class="corre">${sombra}`,
    `<g class="corriendo" opacity="0"><g class="p" opacity="0">${armar('zancada')}</g><g class="p p2" opacity="0">${armar('apoyo')}</g><g class="p p3" opacity="0">${armar('paso')}</g></g>`,
    `<g class="llega" opacity="0">${armar('llegada')}</g>`,
    `<g class="queda"><g transform="matrix(-1 0 0 1 ${PERSONAJE.ancho} 0)">${armar('quieto')}${contraluz(t.contraluz)}`,
    `<g class="parpado" opacity="0"><path fill="${PALETA.s}" d="M34 18h7v2h-7z"/><path fill="${PALETA.k}" d="M35 19h5v1h-5z"/></g>`,
    '</g></g></g></g></svg>',
  ].join('');
}
