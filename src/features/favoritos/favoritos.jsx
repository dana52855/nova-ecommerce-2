import { useMemo, useState } from 'react';
import { useCarrito } from '../carrito/useCarrito';
import { useFavoritos } from './favoritosContext.jsx';
import ProductoCard from '../../components/ProductoCard';
import './favoritos.css';

export default function Favoritos({ onVerProducto, onAnadido }) {
  const {
    favoritos,
    vaciarFavoritos,
  } = useFavoritos();

  const { anadir } = useCarrito();

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('todo');
  const [orden, setOrden] = useState('original');
  const [precioMaximo, setPrecioMaximo] = useState('');

  const categorias = useMemo(() => {
    return [...new Set(
      favoritos.map((producto) => producto.category).filter(Boolean)
    )].sort();
  }, [favoritos]);

  const productosFiltrados = useMemo(() => {
    let resultado = favoritos.filter((producto) => {
      const coincideBusqueda = producto.title
        .toLowerCase()
        .includes(busqueda.toLowerCase());

      const coincideCategoria =
        categoria === 'todo' || producto.category === categoria;

      const coincidePrecio =
        precioMaximo === '' ||
        Number(precioMaximo) === 0 ||
        producto.price <= Number(precioMaximo);

      return coincideBusqueda && coincideCategoria && coincidePrecio;
    });

    if (orden === 'menor') {
      resultado = [...resultado].sort((a, b) => a.price - b.price);
    }

    if (orden === 'mayor') {
      resultado = [...resultado].sort((a, b) => b.price - a.price);
    }

    if (orden === 'nombre') {
      resultado = [...resultado].sort((a, b) =>
        a.title.localeCompare(b.title)
      );
    }

    return resultado;
  }, [favoritos, busqueda, categoria, orden, precioMaximo]);

  const manejarAnadir = (producto) => {
    anadir(producto);
    onAnadido?.();
  };

  const restablecerFiltros = () => {
    setBusqueda('');
    setCategoria('todo');
    setOrden('original');
    setPrecioMaximo('');
  };

  return (
    <section className="favoritos">

      <div className="favoritos__accion">
        <button
          type="button"
          className="favoritos__vaciar"
          onClick={vaciarFavoritos}
          disabled={favoritos.length === 0}
        >
          Vaciar favoritos
        </button>
      </div>

      <header className="favoritos__cabecera">
        <h1>TUS FAVORITOS</h1>
        <p>{productosFiltrados.length} productos</p>
      </header>

      <div className="favoritos__filtros">

        <div className="favoritos__busqueda">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <circle
              cx="10"
              cy="10"
              r="6.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="m15 15 6 6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <input
            type="search"
            placeholder="¿Qué estás buscando?"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <label className="favoritos__campo">
          <span>Colección</span>
          <select
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            <option value="todo">Todas</option>
            {categorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
        </label>

        <label className="favoritos__campo">
          <span>Ordenar</span>
          <select
            value={orden}
            onChange={(e) => setOrden(e.target.value)}
          >
            <option value="original">Selección original</option>
            <option value="menor">Precio: menor a mayor</option>
            <option value="mayor">Precio: mayor a menor</option>
            <option value="nombre">Nombre</option>
          </select>
        </label>

        <label className="favoritos__campo">
          <span>Precio máximo (USD)</span>
          <input
            type="number"
            min="0"
            placeholder="Sin límite"
            value={precioMaximo}
            onChange={(e) => setPrecioMaximo(e.target.value)}
          />
        </label>

      </div>

      <div className="favoritos__ayuda">
        <div className="favoritos__precio-ayuda">
          <span>Sin límite de precio. 0 o vacío desactiva el límite.</span>

          {precioMaximo !== '' && Number(precioMaximo) !== 0 && (
            <button
              type="button"
              onClick={() => setPrecioMaximo('')}
            >
              Quitar límite de precio
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={restablecerFiltros}
        >
          Restablecer filtros
        </button>
      </div>

      {productosFiltrados.length > 0 ? (
        <div className="catalogo-grid favoritos__grid">
          {productosFiltrados.map((producto) => (
            <ProductoCard
              key={producto.id}
              producto={producto}
              onAnadir={manejarAnadir}
              onVerProducto={onVerProducto}
            />
          ))}
        </div>
      ) : (
        <div className="favoritos__vacio">
          <h2>No hay coincidencias por ahora.</h2>

          <p>
            {favoritos.length === 0
              ? 'Todavía no tienes productos favoritos.'
              : 'No tienes favoritos que coincidan con estos filtros.'}
          </p>
        </div>
      )}

    </section>
  );
}
