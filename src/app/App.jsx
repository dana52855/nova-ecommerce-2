import { useState, useEffect } from 'react';

import Navbar from '../components/Navbar';
import CatalogoVista from '../features/catalogo/CatalogoVista';
import { useCatalogo } from '../features/catalogo/useCatalogo';
import Buscador from '../features/catalogo/buscador';
import Paginacion from '../features/catalogo/Paginacion';
import CarritoContador from '../features/carrito/CarritoContador';
import CarritoResumen from '../features/carrito/CarritoResumen';
import ProductoIndividual from '../features/productoIndividual/productoIndividual.jsx';
import Favoritos from '../features/favoritos/favoritos.jsx';
import { useFavoritos } from '../features/favoritos/favoritosContext.jsx';
import '../styles/catalogo.css';
import '../styles/carrito.css';
import '../features/favoritos/favoritos.css';

function App() {
  const [texto, setTexto] = useState('');
  const [consulta, setConsulta] = useState('');
  const [pagina, setPagina] = useState(1);

  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const abrirCarrito = () => setCarritoAbierto(true);
  const cerrarCarrito = () => setCarritoAbierto(false);

  const { cantidadFavoritos } = useFavoritos();

  const [vista, setVista] = useState(
    window.location.pathname === '/favoritos' ? 'favoritos' : 'catalogo'
  );

  const [vistaAnterior, setVistaAnterior] = useState('catalogo');

  useEffect(() => {
    if (!carritoAbierto) return;

    const alPulsar = (e) => {
      if (e.key === 'Escape') setCarritoAbierto(false);
    };

    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [carritoAbierto]);

  const {
    productos,
    total,
    cargando,
    error,
    reintentar,
    limit,
  } = useCatalogo({ q: consulta, pagina });

  const buscar = (e) => {
    e.preventDefault();
    setPagina(1);
    setConsulta(texto.trim());
  };

  const limpiarBusqueda = () => {
    setTexto('');
    setConsulta('');
    setPagina(1);
  };

  const [productoId, setProductoId] = useState(() => {
    const coincidencia = window.location.pathname.match(
      /^\/producto\/(\d+)\/?$/
    );

    return coincidencia ? coincidencia[1] : null;
  });

  useEffect(() => {
    const sincronizarRuta = () => {
      const ruta = window.location.pathname;

      const coincidencia = ruta.match(/^\/producto\/(\d+)\/?$/);

      setProductoId(coincidencia ? coincidencia[1] : null);

      if (!coincidencia) {
        setVista(ruta === '/favoritos' ? 'favoritos' : 'catalogo');
      }
    };

    window.addEventListener('popstate', sincronizarRuta);

    return () => {
      window.removeEventListener('popstate', sincronizarRuta);
    };
  }, []);

  const abrirProducto = (producto) => {
    setVistaAnterior(vista);

    window.history.pushState(
      {},
      '',
      `/producto/${producto.id}`
    );

    setProductoId(String(producto.id));
    window.scrollTo(0, 0);
  };


const abrirFavoritos = () => {
  if (vista === 'favoritos' && !productoId) {
    window.history.pushState({}, '', '/');
    setVista('catalogo');
    setProductoId(null);
  } else {
    window.history.pushState({}, '', '/favoritos');
    setProductoId(null);
    setVista('favoritos');
  }

  window.scrollTo(0, 0);
};


  const volverCatalogo = () => {
    const destino = vistaAnterior === 'favoritos' ? '/favoritos' : '/';

    window.history.pushState({}, '', destino);

    setProductoId(null);
    setVista(vistaAnterior);
    window.scrollTo(0, 0);
  };

  const cambiarPagina = (nuevaPagina) => {
    const totalPaginas = Math.ceil(total / limit);

    if (nuevaPagina < 1 || nuevaPagina > totalPaginas) {
      return;
    }

    setPagina(nuevaPagina);
  };

  return (
    <>
      <Navbar
        buscador={
          <Buscador
            texto={texto}
            consulta={consulta}
            onTextoChange={setTexto}
            onBuscar={buscar}
            onLimpiar={limpiarBusqueda}
            enNavbar
          />
        }
        acciones={
          <>
            <button
              type="button"
              className={`favoritos-boton ${vista === 'favoritos' && !productoId ? 'favoritos-boton--activo' : ''}`}
              onClick={abrirFavoritos}
              aria-label={`Ver favoritos, ${cantidadFavoritos} productos`}
            >
              <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
                <path
                  d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>

              <span>Favoritos</span>

              <span className="favoritos-boton__numero">
                {cantidadFavoritos}
              </span>
            </button>

            <CarritoContador onAbrir={abrirCarrito} />
          </>
        }
      />

      <main className="tienda">
        {productoId ? (
          <ProductoIndividual
            id={productoId}
            onVolver={volverCatalogo}
            onAnadido={abrirCarrito}
          />
        ) : vista === 'favoritos' ? (
          <Favoritos
            onVerProducto={abrirProducto}
            onAnadido={abrirCarrito}
          />
        ) : (
          <CatalogoVista
            productos={productos}
            total={total}
            cargando={cargando}
            error={error}
            consulta={consulta}
            onReintentar={reintentar}
            onLimpiar={limpiarBusqueda}
            onAnadido={abrirCarrito}
            onVerProducto={abrirProducto}
            cantidadSkeletons={limit}
            paginacion={
              !cargando && !error && productos.length > 0 ? (
                <Paginacion
                  pagina={pagina}
                  total={total}
                  limit={limit}
                  onCambiarPagina={cambiarPagina}
                  deshabilitada={cargando}
                />
              ) : null
            }
          />
        )}
      </main>

      {carritoAbierto && (
        <div
          className="carrito-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) cerrarCarrito();
          }}
        >
          <div
            className="carrito-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Carrito de compras"
          >
            <CarritoResumen onCerrar={cerrarCarrito} />
          </div>
        </div>
      )}
    </>
  );
}

export default App;
