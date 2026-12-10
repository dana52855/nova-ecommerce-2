import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import CatalogoVista from '../features/catalogo/CatalogoVista';
import { useCatalogoCompra } from '../features/checkout/useCatalogoCompra';
import Buscador from '../features/catalogo/buscador';
import Paginacion from '../features/catalogo/Paginacion';
import CarritoContador from '../features/carrito/CarritoContador';
import BolsaCompra from '../features/checkout/BolsaCompra';
import SesionPrueba from '../features/checkout/SesionPrueba';
import Checkout from '../features/checkout/Checkout';
import ProductoIndividual from '../features/productoIndividual/productoIndividual.jsx';
import Favoritos from '../features/favoritos/favoritos.jsx';
import { useFavoritos } from '../features/favoritos/favoritosContext.jsx';
import '../styles/catalogo.css';
import '../styles/carrito.css';
import '../features/favoritos/favoritos.css';

function leerRuta() {
  const ruta = window.location.pathname;
  const producto = ruta.match(/^\/producto\/(\d+)\/?$/);
  return { vista: ruta === '/favoritos' ? 'favoritos' : 'catalogo', productoId: producto?.[1] ?? null };
}

export default function AppCompra() {
  const [texto, setTexto] = useState('');
  const [consulta, setConsulta] = useState('');
  const [pagina, setPagina] = useState(1);
  const [carritoAbierto, setCarritoAbierto] = useState(false);
  const [comprando, setComprando] = useState(false);
  const [pedidoEnCurso, setPedidoEnCurso] = useState(false);
  const [categoria, setCategoria] = useState('accesorios');
  const [sesion, setSesion] = useState(null);
  const [ingresando, setIngresando] = useState(false);
  const [ruta, setRuta] = useState(leerRuta);
  const [vistaAnterior, setVistaAnterior] = useState('catalogo');
  const { cantidadFavoritos } = useFavoritos();
  const abrirCarrito = () => setCarritoAbierto(true);
  const cerrarCarrito = () => setCarritoAbierto(false);
  const { productos, total, cargando, error, reintentar, limit } =
    useCatalogoCompra({ categoria, q: consulta, pagina });

  useEffect(() => {
    const sincronizar = () => setRuta(leerRuta());
    window.addEventListener('popstate', sincronizar);
    return () => window.removeEventListener('popstate', sincronizar);
  }, []);

  useEffect(() => {
    if (!carritoAbierto) return;
    const alPulsar = e => { if (e.key === 'Escape') setCarritoAbierto(false); };
    document.addEventListener('keydown', alPulsar);
    return () => document.removeEventListener('keydown', alPulsar);
  }, [carritoAbierto]);

  function navegar(destino) {
    if (window.location.pathname !== destino) window.history.pushState({}, '', destino);
    setRuta(leerRuta());
    window.scrollTo(0, 0);
  }

  function abrirProducto(producto) {
    setVistaAnterior(ruta.vista);
    navegar('/producto/' + producto.id);
  }

  function volverCatalogo() {
    navegar(vistaAnterior === 'favoritos' ? '/favoritos' : '/');
  }

  function abrirFavoritos() {
    if (comprando || ingresando || pedidoEnCurso) return;
    cerrarCarrito();
    navegar(ruta.vista === 'favoritos' && !ruta.productoId ? '/' : '/favoritos');
  }

  function buscar(e) {
    e.preventDefault();
    if (comprando || ingresando) return;
    setPagina(1);
    setConsulta(texto.trim());
    navegar('/');
  }

  function limpiarBusqueda() {
    setTexto('');
    setConsulta('');
    setPagina(1);
  }

  function cambiarPagina(nuevaPagina) {
    if (nuevaPagina >= 1 && nuevaPagina <= Math.ceil(total / limit)) setPagina(nuevaPagina);
  }

  function continuarCompra() {
    cerrarCarrito();
    setComprando(true);
    window.scrollTo(0, 0);
  }

  function terminarCompra() {
    setComprando(false);
    navegar('/');
  }

  function cambiarCategoria(id) {
    if (pedidoEnCurso) return;
    setCategoria(id);
    limpiarBusqueda();
    cerrarCarrito();
    setComprando(false);
    setIngresando(false);
    navegar('/');
  }

  const favoritosActivos = ruta.vista === 'favoritos' && !ruta.productoId && !comprando && !ingresando;

  return (
    <>
      <Navbar
        categoriaActiva={ruta.vista === 'catalogo' && !ruta.productoId ? categoria : null}
        onCategoria={cambiarCategoria}
        buscador={<Buscador texto={texto} consulta={consulta} onTextoChange={setTexto}
          onBuscar={buscar} onLimpiar={limpiarBusqueda} enNavbar />}
        acciones={<>
          <button type="button" className="checkout-sesion-boton" disabled={comprando || ingresando}
            onClick={() => { if (sesion) setSesion(null); else { cerrarCarrito(); setIngresando(true); } }}>
            {sesion ? `${sesion.nombre} · Cerrar sesión` : 'Iniciar sesión'}
          </button>
          <button type="button" className={`favoritos-boton ${favoritosActivos ? 'favoritos-boton--activo' : ''}`}
            onClick={abrirFavoritos} disabled={comprando || ingresando}
            aria-label={`Ver favoritos, ${cantidadFavoritos} productos`} aria-pressed={favoritosActivos}>
            <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>Favoritos</span><span className="favoritos-boton__numero">{cantidadFavoritos}</span>
          </button>
          <CarritoContador onAbrir={() => { if (!comprando && !ingresando) abrirCarrito(); }} />
        </>}
      />
      {comprando ? (
        <Checkout usuarioId={sesion?.id} onEnvioCambio={setPedidoEnCurso} onVolver={terminarCompra} />
      ) : ingresando ? (
        <SesionPrueba onSesion={usuario => { setSesion(usuario); setIngresando(false); }} onVolver={() => setIngresando(false)} />
      ) : ruta.productoId ? (
        <ProductoIndividual key={ruta.productoId} id={ruta.productoId} onVolver={volverCatalogo} onAnadido={abrirCarrito} />
      ) : (
        <main className="tienda">
          {ruta.vista === 'favoritos' ? (
            <Favoritos onVerProducto={abrirProducto} onAnadido={abrirCarrito} />
          ) : (
            <CatalogoVista productos={productos} total={total} cargando={cargando} error={error}
              consulta={consulta} onReintentar={reintentar} onLimpiar={limpiarBusqueda}
              onAnadido={abrirCarrito} onVerProducto={abrirProducto} cantidadSkeletons={limit}
              paginacion={!cargando && !error && productos.length > 0 ? <Paginacion pagina={pagina}
                total={total} limit={limit} onCambiarPagina={cambiarPagina} deshabilitada={cargando} /> : null} />
          )}
        </main>
      )}
      {carritoAbierto && <div className="carrito-overlay" onClick={e => {
        if (e.target === e.currentTarget) cerrarCarrito();
      }}>
        <div className="carrito-panel checkout-carrito-panel" role="dialog" aria-modal="true" aria-label="Carrito de compras">
          <BolsaCompra onCerrar={cerrarCarrito} onComprar={continuarCompra} />
        </div>
      </div>}
    </>
  );
}
