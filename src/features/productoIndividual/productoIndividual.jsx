import { useEffect, useState } from 'react';
import { formatearUSD } from '../../utils/formato';
import { useCarrito } from '../carrito/useCarrito';
import { useFavoritos } from '../favoritos/favoritosContext';
import './productoIndividual.css';

export default function ProductoIndividual({ id, onVolver, onAnadido }) {
  const [producto, setProducto] = useState(null);
  const [imagenSeleccionada, setImagenSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const { anadir } = useCarrito();
  const { favoritos, alternarFavorito } = useFavoritos();

  useEffect(() => {
    const controller = new AbortController();

    async function cargarProducto() {
      setCargando(true);
      setError('');

      try {
        const response = await fetch(
          new URL(`/products/${id}`, import.meta.env.VITE_CHECKOUT_API_URL),
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('No se pudo cargar el producto.');
        }

        const data = await response.json();
        setProducto(data);
        setImagenSeleccionada(data.images?.[0] || data.thumbnail);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    }

    if (id) cargarProducto();

    return () => controller.abort();
  }, [id]);

  const manejarAnadir = () => {
    anadir(producto);
    onAnadido?.();
  };

  const manejarFavorito = () => {
    if (!producto) return;
    alternarFavorito(producto);
  };

  if (cargando) {
    return (
      <main className="producto-individual estado">
        Cargando producto...
      </main>
    );
  }

  if (error || !producto) {
    return (
      <main className="producto-individual estado">
        <p>{error || 'Producto no encontrado.'}</p>
        <button onClick={onVolver}>
          Volver al catálogo
        </button>
      </main>
    );
  }

  const favorito = favoritos.some(
    (item) => String(item.id) === String(producto.id)
  );

  const imagenes = producto.images?.length
    ? producto.images
    : [producto.thumbnail];

  return (
    <main className="producto-individual">
      <nav className="producto-individual__migas">
        <button onClick={onVolver}>Colección</button>
        <span>/</span>
        <span>{producto.title}</span>
      </nav>

      <section className="producto-individual__contenido">
        <div className="producto-individual__galeria">
          <div className="producto-individual__imagen">
            <img
              src={imagenSeleccionada}
              alt={producto.title}
            />
          </div>

          <div className="producto-individual__miniaturas">
            {imagenes.map((imagen, index) => (
              <button
                key={index}
                className={`producto-individual__miniatura ${
                  imagenSeleccionada === imagen ? 'activa' : ''
                }`}
                onClick={() => setImagenSeleccionada(imagen)}
                aria-label={`Ver imagen ${index + 1}`}
              >
                <img
                  src={imagen}
                  alt={`${producto.title} ${index + 1}`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="producto-individual__informacion">
          <p className="producto-individual__marca">
            {producto.brand || producto.category}
          </p>

          <h1>{producto.title}</h1>

          <p className="producto-individual__valoracion">
            ★ {producto.rating} / 5
            <span>Valoración del catálogo</span>
          </p>

          <p className="producto-individual__precio">
            {formatearUSD(producto.price)}
          </p>

          <p className="producto-individual__descripcion">
            {producto.description}
          </p>

          <p className="producto-individual__stock">
            {producto.stock} unidades disponibles
          </p>

          <button
            className="producto-individual__volver"
            onClick={manejarAnadir}
          >
            Añadir a la bolsa
          </button>

          <button
            type="button"
            className={`producto-individual__favorito ${
              favorito ? 'producto-individual__favorito--activo' : ''
            }`}
            onClick={manejarFavorito}
            aria-pressed={favorito}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </svg>
            {favorito ? 'Quitar de fav' : 'Guardar en fav'}
          </button>

          <div className="producto-individual__servicios">
            <div className="producto-individual__servicio">
              <span>Envío</span>
              <span>{producto.shippingInformation || 'No disponible'}</span>
            </div>

            <div className="producto-individual__servicio">
              <span>Garantía</span>
              <span>{producto.warrantyInformation || 'No disponible'}</span>
            </div>

            <div className="producto-individual__servicio">
              <span>Devoluciones</span>
              <span>{producto.returnPolicy || 'No disponible'}</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
