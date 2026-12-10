const BASE_URL = 'https://www.datos.gov.co/resource/gdxc-w37w.json';

async function consultar(url, signal) {
  const respuesta = await fetch(url, { signal, headers: { Accept: 'application/json' } });
  if (!respuesta.ok) throw new Error('No se pudo consultar DIVIPOLA (' + respuesta.status + ').');
  const datos = await respuesta.json();
  if (!Array.isArray(datos)) throw new Error('Respuesta de ubicaciones inválida.');
  return datos;
}

function opciones(datos, campoCodigo, campoNombre) {
  const unicos = new Map();
  for (const fila of datos) {
    const codigo = fila?.[campoCodigo];
    const nombre = fila?.[campoNombre];
    if (typeof codigo === 'string' && codigo.trim() && typeof nombre === 'string' && nombre.trim()) {
      unicos.set(codigo, { codigo, nombre });
    }
  }
  if (datos.length && !unicos.size) throw new Error('La API no devolvió los campos esperados.');
  return [...unicos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es-CO'));
}

export async function obtenerDepartamentos(signal) {
  const url = new URL(BASE_URL);
  url.searchParams.set('$select', 'cod_dpto,dpto');
  url.searchParams.set('$group', 'cod_dpto,dpto');
  url.searchParams.set('$order', 'dpto');
  return opciones(await consultar(url, signal), 'cod_dpto', 'dpto');
}

export async function obtenerMunicipios(codigoDepartamento, signal) {
  if (!codigoDepartamento) return [];
  const url = new URL(BASE_URL);
  url.searchParams.set('cod_dpto', codigoDepartamento);
  const datos = await consultar(url, signal);
  return opciones(datos.filter(fila => fila.cod_dpto === codigoDepartamento), 'cod_mpio', 'nom_mpio');
}
