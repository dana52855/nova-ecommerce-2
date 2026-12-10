import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/AppCompra'
import "./styles/Navbar.css"
import { CarritoProvider } from './features/carrito/CarritoProvider'
import { FavoritosProvider } from './features/favoritos/favoritosContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FavoritosProvider>
      <CarritoProvider>
        <App />
      </CarritoProvider>
    </FavoritosProvider>
  </StrictMode>,
)