// Dibuja la portada del perfil: cada edificio es un mes y cada ventana, un día.
//
//   GITHUB_TOKEN=... node scripts/ciudad.mjs     lee el calendario de GitHub
//   node scripts/ciudad.mjs dias.json            usa un archivo [{ fecha, total }]
//   HOY=2027-01-01 node scripts/ciudad.mjs ...   dibuja la ciudad de otra fecha

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { agruparPorMes, hoyEnLima, leerCalendario } from './calendario.mjs';
import { dibujarCiudad } from './escena.mjs';

const USUARIO = 'Diego2005z';
const NOMBRE = 'DIEGO SOTO';
const SALIDA = new URL('../ciudad/', import.meta.url);

// En pantallas chicas entran menos meses y los píxeles se ven más grandes.
const TAMANOS = [
  { sufijo: '', ancho: 420, meses: 12 },
  { sufijo: '-movil', ancho: 248, meses: 6 },
];

const hoy = process.env.HOY || hoyEnLima();
const archivo = process.argv[2];
const dias = archivo
  ? JSON.parse(await readFile(archivo, 'utf8'))
  : await leerCalendario({
      usuario: USUARIO,
      token: process.env.GITHUB_TOKEN,
      hoy,
      url: process.env.GITHUB_GRAPHQL_URL,
    });

await mkdir(SALIDA, { recursive: true });
for (const { sufijo, ancho, meses } of TAMANOS) {
  for (const tema of ['noche', 'atardecer']) {
    const svg = dibujarCiudad(agruparPorMes(dias, hoy, meses), { nombre: NOMBRE, tema, ancho });
    await writeFile(new URL(`${tema}${sufijo}.svg`, SALIDA), svg);
    console.log(`ciudad/${tema}${sufijo}.svg  ${(svg.length / 1024).toFixed(0)} KB`);
  }
}
