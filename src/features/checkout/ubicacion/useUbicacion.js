import { useEffect, useState } from 'react';
import { obtenerDepartamentos, obtenerMunicipios } from './ubicacionService.js';

function useConsulta(clave, cargar) {
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState(null);

  useEffect(() => {
    if (!clave) return;
    const controlador = new AbortController();
    cargar(clave, controlador.signal).then(
      datos => {
        if (!controlador.signal.aborted) setResultado({ clave, intento, datos, error: '' });
      },
      error => {
        if (!controlador.signal.aborted) setResultado({ clave, intento, datos: [], error: error.message || 'No fue posible cargar las ubicaciones.' });
      }
    );
    return () => controlador.abort();
  }, [clave, intento, cargar]);

  const actual = resultado?.clave === clave && resultado.intento === intento ? resultado : null;
  return {
    datos: clave ? actual?.datos ?? [] : [],
    cargando: Boolean(clave && !actual),
    error: clave ? actual?.error ?? '' : '',
    reintentar: () => setIntento(valor => valor + 1),
  };
}

const cargarDepartamentos = (_, signal) => obtenerDepartamentos(signal);
const cargarMunicipios = (codigo, signal) => obtenerMunicipios(codigo, signal);

export function useUbicacion(codigoDepartamento) {
  const departamentos = useConsulta('departamentos', cargarDepartamentos);
  const municipios = useConsulta(codigoDepartamento, cargarMunicipios);
  return { departamentos, municipios };
}
