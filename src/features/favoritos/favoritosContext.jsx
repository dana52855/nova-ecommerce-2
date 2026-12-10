import { createContext, useContext, useState, useMemo } from 'react';

const FavoritosContext = createContext(null);

function obtenerFavoritosIniciales() {
  try {
    const guardados = localStorage.getItem('nova-favoritos');
    return guardados ? JSON.parse(guardados) : [];
  } catch {
    return [];
  }
}

export function FavoritosProvider({ children }) {
  const [favoritos, setFavoritos] = useState(obtenerFavoritosIniciales);

  const guardarFavoritos = (nuevosFavoritos) => {
    setFavoritos(nuevosFavoritos);

    try {
      localStorage.setItem('nova-favoritos', JSON.stringify(nuevosFavoritos));
    } catch {
      console.error('No se pudieron guardar los favoritos.');
    }
  };

  const esFavorito = (id) =>
    favoritos.some(
      (producto) => String(producto.id) === String(id)
    );

  const alternarFavorito = (producto) => {
    const yaEsFavorito = esFavorito(producto.id);

    if (yaEsFavorito) {
      guardarFavoritos(
        favoritos.filter(
          (item) => String(item.id) !== String(producto.id)
        )
      );
    } else {
      guardarFavoritos([...favoritos, producto]);
    }
  };

  const vaciarFavoritos = () => guardarFavoritos([]);

  const valor = useMemo(() => ({
    favoritos,
    cantidadFavoritos: favoritos.length,
    esFavorito,
    alternarFavorito,
    vaciarFavoritos,
  }), [favoritos]);

  return (
    <FavoritosContext.Provider value={valor}>
      {children}
    </FavoritosContext.Provider>
  );
}

export function useFavoritos() {
  const contexto = useContext(FavoritosContext);

  if (!contexto) {
    throw new Error('useFavoritos debe usarse dentro de FavoritosProvider');
  }

  return contexto;
}
