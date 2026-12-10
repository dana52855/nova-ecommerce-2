import ProductoCard from "../../components/ProductoCard";
import ProductoSkeleton from "../../components/ProductoSkeleton";
import { useCarrito } from "../carrito/useCarrito";

export function CatalogoGrid({
  productos,
  onAnadido,
  onVerProducto
}) {
  const { anadir } = useCarrito();

  const manejarAnadir = (producto) => {
    anadir(producto);
    onAnadido?.();
  };

  return (
    <div className="catalogo-grid">
      {productos.map((producto) => (
        <ProductoCard
          key={producto.id}
          producto={producto}
          onAnadir={manejarAnadir}
          onVerProducto={onVerProducto}
        />
      ))}
    </div>
  );
}

export function CatalogoSkeletonGrid({ cantidad = 6 }) {
  return (
    <div className="catalogo-grid" aria-hidden="true">
      {Array.from({ length: cantidad }, (_, indice) => (
        <ProductoSkeleton key={indice} />
      ))}
    </div>
  );
}
