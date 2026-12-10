import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useCarrito } from '../carrito/useCarrito';
import { calcularSubtotal } from '../carrito/carritoReducer';
import { formatearUSD } from '../../utils/formato';
import { simularPedido } from '../../services/carritoService';
import UbicacionEntrega from './ubicacion/UbicacionEntrega.jsx';
import { useUbicacion } from './ubicacion/useUbicacion.js';
import '../../styles/checkout.css';

const entregas = [
  { valor: 'domicilio', texto: 'Envío de práctica' },
  { valor: 'recogida', texto: 'Recogida de práctica' },
];

const esquemaCompra = z.object({
  nombre: z.string().trim().min(3, 'Escribe un nombre válido.').regex(
    /^[\p{L}\p{M}][\p{L}\p{M} .’'-]*$/u, 'El nombre solo puede contener letras y separadores.'),
  correo: z.string().trim().email('Escribe un correo válido.'),
  departamento: z.string().min(1, 'Selecciona un departamento.'),
  municipio: z.string().min(1, 'Selecciona un municipio.'),
  entrega: z.enum(['domicilio', 'recogida']),
  acepto: z.boolean().refine(valor => valor, 'Confirma que utilizarás datos ficticios.'),
});

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre de prueba', tipo: 'text' },
  { nombre: 'correo', etiqueta: 'Correo de prueba', tipo: 'email' },
];

function Campo({ campo, register, errores }) {
  const { nombre, etiqueta, tipo } = campo;
  const error = errores[nombre];
  const id = `checkout-${nombre}`;
  return (
    <div className="checkout-campo">
      <label htmlFor={id}>{etiqueta}</label>
      <input id={id} type={tipo} {...register(nombre)} autoComplete="off"
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} />
      {error && <span className="checkout-error" id={`${id}-error`} role="alert">{error.message}</span>}
    </div>
  );
}

const monedaConfirmacion = new Intl.NumberFormat('es-CO', {
  style: 'currency', currency: 'USD', currencyDisplay: 'code',
});
const fechaConfirmacion = new Intl.DateTimeFormat('es-CO', {
  dateStyle: 'short', timeStyle: 'medium',
});

function ConfirmacionPedido({ pedido, onVolver }) {
  return (
    <main className="checkout checkout-confirmacion" aria-labelledby="confirmacion-titulo">
      <header className="confirmacion-cabecera" role="status">
        <div className="confirmacion-icono" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none" width="42" height="42">
            <path d="M7 17l6 8L25 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="confirmacion-etiqueta">Pedido de práctica confirmado</p>
        <h1 id="confirmacion-titulo">TU SELECCIÓN ESTÁ LISTA.</h1>
        <p className="confirmacion-aviso">DummyJSON respondió a la creación simulada. No se realizó ningún cobro ni envío y el pedido no se guardó en un servidor.</p>
      </header>

      <section className="confirmacion-detalle" aria-label="Detalle del pedido confirmado">
        <div className="confirmacion-meta">
          <p>NOVA-{pedido.id}</p>
          <time dateTime={pedido.fecha}>{fechaConfirmacion.format(new Date(pedido.fecha))}</time>
        </div>
        <ul className="confirmacion-lineas">
          {pedido.products.map(producto => (
            <li key={producto.id}>
              <span>{producto.quantity} × {producto.title}</span>
              <span>{monedaConfirmacion.format(producto.total)}</span>
            </li>
          ))}
        </ul>
        <div className="confirmacion-total">
          <span>Total de referencia</span>
          <span>{monedaConfirmacion.format(pedido.total)}</span>
        </div>
      </section>
      <button type="button" className="checkout-primario confirmacion-continuar" onClick={onVolver}>
        Seguir explorando ↗
      </button>
    </main>
  );
}

function Resumen({ lineas, total }) {
  return (
    <aside className="checkout-card" aria-label="Resumen de la bolsa">
      <h2>Tu selección</h2>
      <ul className="checkout-lineas">
        {lineas.map(linea => (
          <li key={linea.id}>
            {linea.thumbnail && <img src={linea.thumbnail} alt="" width="56" height="56" />}
            <div><strong>{linea.title}</strong><small>{linea.cantidad} × {formatearUSD(linea.price)} USD</small></div>
            <strong>{formatearUSD(calcularSubtotal(linea))}</strong>
          </li>
        ))}
      </ul>
      <div className="checkout-total"><span>Total de referencia</span><strong>{formatearUSD(total)} USD</strong></div>
    <p className="checkout-nota">POST /carts/add simula la creación. DummyJSON no almacena este pedido permanentemente.</p>
    </aside>
  );
}

export default function Checkout({ onVolver, usuarioId, onEnvioCambio }) {
  const { lineas, total, vaciar } = useCarrito();
  const [pedido, setPedido] = useState(null);
  const [errorPeticion, setErrorPeticion] = useState('');
  const enviando = useRef(false);
  const { register, handleSubmit, watch, clearErrors, setValue, setError, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquemaCompra),
    defaultValues: { nombre: '', correo: '', departamento: '', municipio: '', entrega: 'domicilio', acepto: false },
    mode: 'onSubmit',
  });
  const departamento = watch('departamento');
  const ubicacion = useUbicacion(departamento);

  function cambiarDepartamento() {
    setValue('municipio', '', { shouldDirty: true });
    clearErrors(['departamento', 'municipio']);
  }

  async function confirmarCompra(datos) {
    if (enviando.current || !lineas.length) return;
    if (!ubicacion.departamentos.datos.some(opcion => opcion.codigo === datos.departamento)) {
      setError('departamento', { type: 'validate', message: 'Selecciona un departamento disponible.' });
      return;
    }
    if (!ubicacion.municipios.datos.some(opcion => opcion.codigo === datos.municipio)) {
      setError('municipio', { type: 'validate', message: 'Selecciona un municipio del departamento elegido.' });
      return;
    }
    enviando.current = true;
    onEnvioCambio?.(true);
    setErrorPeticion('');
    const controlador = new AbortController();
    const limite = setTimeout(() => controlador.abort(), 15000);
    try {
      const respuesta = await simularPedido(lineas, { signal: controlador.signal, usuarioId });
      setPedido({ ...respuesta, fecha: new Date().toISOString() });
      vaciar(); // Solamente después de recibir una respuesta válida.
    } catch (error) {
      setErrorPeticion(error.name === 'AbortError'
        ? 'La petición tardó demasiado. Tu bolsa se conservó; inténtalo de nuevo.'
        : `${error.message || 'Error de conexión.'} Tu bolsa se conservó; inténtalo de nuevo.`);
    } finally {
      clearTimeout(limite);
      enviando.current = false;
      onEnvioCambio?.(false);
    }
  }

  if (pedido) {
    return <ConfirmacionPedido pedido={pedido} onVolver={onVolver} />;
  }

  return (
    <main className="checkout">
      <button type="button" className="checkout-volver" onClick={onVolver} disabled={isSubmitting}>← Volver a la colección</button>
      <h1>COMPLETA TU PEDIDO</h1>
      <p className="checkout-aviso" role="note">Compra educativa. Usa datos ficticios; no hay cobros ni envíos reales. Los datos de entrega no se envían a la API ni se guardan.</p>
      {!lineas.length ? (
        <section className="checkout-card" role="status"><h2>Tu bolsa está vacía</h2><p>Añade productos antes de continuar con la compra.</p></section>
      ) : (
        <div className="checkout-grid">
          <form className="checkout-form" noValidate onSubmit={handleSubmit(confirmarCompra)} aria-busy={isSubmitting}>
            <h2>01. Datos de entrega</h2>
            <fieldset disabled={isSubmitting} className="checkout-campos">
              <div className="checkout-datos">
                {campos.map(campo => <Campo key={campo.nombre} campo={campo} register={register} errores={errors} />)}
                <UbicacionEntrega register={register} errors={errors} departamento={departamento}
                  ubicacion={ubicacion} onDepartamentoChange={cambiarDepartamento} />
              </div>
              <fieldset className="checkout-metodos">
                <legend>02. Método de entrega</legend>
                {entregas.map(({ valor, texto }) => <label className="checkout-radio" key={valor}>
                  <input type="radio" value={valor} {...register('entrega')} />
                  <span>{texto}</span><small>Sin cobro</small>
                </label>)}
              </fieldset>
              <label className="checkout-acepto"><input type="checkbox" {...register('acepto')} aria-invalid={Boolean(errors.acepto)} aria-describedby={errors.acepto ? 'acepto-error' : undefined} /> Entiendo que es una compra de práctica y usaré datos ficticios.</label>
              {errors.acepto && <span className="checkout-error" id="acepto-error" role="alert">{errors.acepto.message}</span>}
            </fieldset>
            {errorPeticion && <p className="checkout-error" role="alert">{errorPeticion}</p>}
            <button type="submit" className="checkout-primario" disabled={isSubmitting || !lineas.length}>
              {isSubmitting ? 'Confirmando pedido…' : 'Confirmar pedido de práctica ↗'}
            </button>
          </form>
          <Resumen lineas={lineas} total={total} />
        </div>
      )}
    </main>
  );
}
