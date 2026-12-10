import { formatearUSD } from "../utils/formato";
import { useFavoritos } from "../features/favoritos/favoritosContext.jsx";

export default function ProductoCard({
  producto,
  onAnadir,
  onVerProducto
}) {
  const { esFavorito, alternarFavorito } = useFavoritos();
  const favorito = esFavorito(producto.id);

  const manejarFavorito = (e) => {
    e.stopPropagation();
    alternarFavorito(producto);
  };

  return (
    <article
      className="producto-card"
      onClick={() => onVerProducto?.(producto)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onVerProducto?.(producto);
        }
      }}
    >
      <div className="producto-card__imagen">
        <img
          src={producto.thumbnail}
          alt={producto.title}
          width="300"
          height="300"
          loading="lazy"
        />

        <button
          type="button"
          className={`producto-card__favorito ${
            favorito ? 'producto-card__favorito--activo' : ''
          }`}
          onClick={manejarFavorito}
          aria-label={
            favorito
              ? `Quitar ${producto.title} de favoritos`
              : `Agregar ${producto.title} a favoritos`
          }
          aria-pressed={favorito}
        >
          <svg viewBox="0 0 24 24" width="25" height="25" aria-hidden="true">
            <path
              d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"
              fill={favorito ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="producto-card__cuerpo">
        <h3 className="producto-card__titulo">
          {producto.title}
        </h3>

        <p className="producto-card__precio">
          {formatearUSD(producto.price)}
        </p>

        {onAnadir && (
          <button
            type="button"
            className="producto-card__anadir"
            aria-label={`Añadir ${producto.title} al carrito`}
            onClick={(e) => {
              e.stopPropagation();
              onAnadir(producto);
            }}
          >
            Añadir
          </button>
        )}
      </div>
    </article>
  );
}
