const BASE_URL = import.meta.env.VITE_CHECKOUT_API_URL;

/**
 * Obtiene una página de productos desde DummyJSON.
 * Si hay texto de búsqueda usa /products/search; si no, /products.
 *
 * @param {Object} opciones
 * @param {string} [opciones.q]      Término de búsqueda
 * @param {number} [opciones.limit]  Productos por página
 * @param {number} [opciones.skip]   Productos a saltar (paginación)
 * @param {AbortSignal} [opciones.signal]  Para cancelar la petición
 * @returns {Promise<import('../types/producto').RespuestaPaginada>}
 */
export async function obtenerProductos({ q = '', limit = 6, skip = 0, signal } = {}) {
  const termino = q.trim();

  const params = new URLSearchParams({
    limit: String(limit),
    skip: String(skip),
  });

  let endpoint = '/products';
  if (termino) {
    endpoint = '/products/search';
    params.set('q', termino);
  }

  const url = new URL(endpoint, BASE_URL);
  url.search = params.toString();

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Error al cargar productos (HTTP ${response.status})`);
  }

  const data = await response.json();

  return {
    products: data.products,
    total: data.total,
    skip: data.skip,
    limit: data.limit,
  };
}