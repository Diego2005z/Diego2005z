// Lee el calendario público de contribuciones y lo ordena por meses.

const NOMBRES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SET', 'OCT', 'NOV', 'DIC'];

const CONSULTA = `query ($usuario: String!, $desde: DateTime!, $hasta: DateTime!) {
  user(login: $usuario) {
    contributionsCollection(from: $desde, to: $hasta) {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

export const hoyEnLima = (ahora = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(ahora);

const clave = (fecha) => fecha.toISOString().slice(0, 7);

// Los últimos `cantidad` meses, del más antiguo al actual. El día de hoy no entra porque todavía no termina.
export function agruparPorMes(dias, hoy, cantidad = 12) {
  const [anio, mes, dia] = hoy.split('-').map(Number);
  const meses = Array.from({ length: cantidad }, (_, i) => {
    const primero = new Date(Date.UTC(anio, mes - cantidad + i, 1));
    const ultimo = new Date(Date.UTC(anio, mes - cantidad + i + 1, 0)).getUTCDate();
    const enCurso = i === cantidad - 1;
    return {
      clave: clave(primero),
      nombre: NOMBRES[primero.getUTCMonth()],
      enCurso,
      dias: enCurso ? dia - 1 : ultimo,
      activos: new Set(),
      total: 0,
    };
  });

  const porClave = new Map(meses.map((m) => [m.clave, m]));
  for (const { fecha, total } of dias) {
    const m = porClave.get(fecha.slice(0, 7));
    if (!m || fecha >= hoy || total === 0) continue;
    m.total += total;
    m.activos.add(Number(fecha.slice(8)));
  }
  return meses;
}

export async function leerCalendario({ usuario, token, hoy, url = 'https://api.github.com/graphql' }) {
  if (!token) throw new Error('Falta GITHUB_TOKEN para leer el calendario de contribuciones.');
  const desde = `${agruparPorMes([], hoy)[0].clave}-01T00:00:00Z`;
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ query: CONSULTA, variables: { usuario, desde, hasta: `${hoy}T23:59:59Z` } }),
  });
  if (!respuesta.ok) throw new Error(`GitHub respondió ${respuesta.status}.`);

  const { data, errors } = await respuesta.json();
  if (errors?.length) throw new Error(errors.map((e) => e.message).join(' '));
  if (!data?.user) throw new Error(`No existe el usuario ${usuario}.`);

  const dias = data.user.contributionsCollection.contributionCalendar.weeks
    .flatMap((semana) => semana.contributionDays)
    .map((d) => ({ fecha: d.date, total: d.contributionCount }));
  // Un año entero en cero es una respuesta rota: mejor fallar y que quede la ciudad de ayer.
  if (dias.every((d) => d.total === 0)) throw new Error('El calendario llegó vacío.');
  return dias;
}
