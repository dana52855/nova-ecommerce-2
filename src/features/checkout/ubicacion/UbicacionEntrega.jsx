function CampoUbicacion({ nombre, etiqueta, registro, error, consulta, bloqueado, placeholder }) {
  const id = 'checkout-' + nombre;
  const mensaje = consulta.error || (error?.message ?? '');
  const estado = consulta.cargando ? 'Cargando ' + etiqueta.toLowerCase() + '…'
    : consulta.error ? 'No se pudo cargar la lista'
    : consulta.datos.length === 0 && !bloqueado ? 'No hay opciones disponibles'
    : placeholder;

  return (
    <div className="checkout-campo">
      <label htmlFor={id}>{etiqueta}</label>
      <select id={id} {...registro} disabled={bloqueado || consulta.cargando || Boolean(consulta.error) || !consulta.datos.length}
        aria-invalid={Boolean(mensaje)} aria-describedby={mensaje ? id + '-error' : undefined}
        aria-busy={consulta.cargando}>
        <option value="">{estado}</option>
        {consulta.datos.map(({ codigo, nombre: texto }) => <option key={codigo} value={codigo}>{texto}</option>)}
      </select>
      {mensaje && <span className="checkout-error" id={id + '-error'} role="alert">{mensaje}</span>}
      {consulta.error && <button type="button" className="checkout-volver" onClick={consulta.reintentar}>Reintentar</button>}
    </div>
  );
}

export default function UbicacionEntrega({ register, errors, departamento, ubicacion, onDepartamentoChange }) {
  return (
    <>
      <CampoUbicacion nombre="departamento" etiqueta="Departamento"
        registro={register('departamento', { onChange: onDepartamentoChange })}
        error={errors.departamento} consulta={ubicacion.departamentos}
        bloqueado={false} placeholder="Selecciona un departamento" />
      <CampoUbicacion nombre="municipio" etiqueta="Municipio"
        registro={register('municipio')} error={errors.municipio}
        consulta={ubicacion.municipios} bloqueado={!departamento}
        placeholder={departamento ? 'Selecciona un municipio' : 'Primero selecciona un departamento'} />
    </>
  );
}
