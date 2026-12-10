import CatalogoCabecera from "./CatalogoCabecera";
import { CatalogoGrid, CatalogoSkeletonGrid } from "./CatalogoGrid";
import EstadoError from "../../components/EstadoError";
import EstadoVacio from "../../components/EstadoVacio";

export default function CatalogoVista({
  productos = [],
  total = 0,
  cargando = false,
  error = null,
  consulta = "",
  onReintentar,
  onLimpiar,
  onAnadido,
  controles = null,
  paginacion = null,
  cantidadSkeletons = 6,
  onVerProducto
}) {
  const mensajeError = typeof error === "string" ? error : error?.message;

  let contenido;

  if (cargando) {
    contenido = <CatalogoSkeletonGrid cantidad={cantidadSkeletons} />;
  } else if (error) {
    contenido = (
      <EstadoError mensaje={mensajeError} onReintentar={onReintentar} />
    );
  } else if (productos.length === 0) {
    contenido = <EstadoVacio consulta={consulta} onLimpiar={onLimpiar} />;
  } else {
    contenido = (
      <CatalogoGrid
        productos={productos}
        onAnadido={onAnadido}
        onVerProducto={onVerProducto}
      />);
  }

  return (
    <section className="catalogo" aria-busy={cargando}>
      <CatalogoCabecera
        total={total}
        consulta={consulta}
        cargando={cargando}
        error={Boolean(error)}
      />
      {controles}
      {contenido}
      {paginacion}
    </section>
  );
}
