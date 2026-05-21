import { Route, Routes, useParams } from 'react-router-dom'
import { useLocalStorage } from './hooks/useLocalStorage'
import { addToCart, removeFromCart, setQty } from './cart/cart'
import { AppLayout } from './components/AppLayout'
import { RequireAdmin } from './components/RequireAdmin'
import { HomePage } from './pages/HomePage'
import { ShopPage } from './pages/ShopPage'
import { ProductPage } from './pages/ProductPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage } from './pages/CheckoutPage'
import { TrackingPage } from './pages/TrackingPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { AdminPlaceholderPage } from './pages/AdminPlaceholderPage'
import './App.css'

function ProductRouteShell({ onAddToCart }) {
  const { id } = useParams()
  return <ProductPage key={id} onAddToCart={onAddToCart} />
}

function App() {
  const [cart, setCart] = useLocalStorage('cart', [])

  const cartCount = Array.isArray(cart) ? cart.reduce((sum, it) => sum + (Number(it?.qty) || 0), 0) : 0

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route
        path="/admin"
        element={
          <RequireAdmin>
            <AdminPlaceholderPage />
          </RequireAdmin>
        }
      />

      <Route element={<AppLayout cartCount={cartCount} />}>
        <Route path="/" element={<HomePage />} />
        <Route
          path="/shop"
          element={
            <ShopPage
              onAddToCart={(p) => {
                setCart((prev) => addToCart(prev, { ...p, qty: 1, variantKey: '' }))
              }}
            />
          }
        />
        <Route
          path="/product/:id"
          element={
            <ProductRouteShell
              onAddToCart={(payload) => {
                setCart((prev) => addToCart(prev, payload))
              }}
            />
          }
        />
        <Route
          path="/cart"
          element={
            <CartPage
              cart={cart}
              onRemove={(productId) => setCart((prev) => removeFromCart(prev, productId))}
              onSetQty={(productId, qty) => setCart((prev) => setQty(prev, productId, qty))}
            />
          }
        />
        <Route path="/checkout" element={<CheckoutPage cart={cart} onClearCart={() => setCart([])} />} />
        <Route path="/tracking" element={<TrackingPage />} />
        <Route path="*" element={<div className="container py-5">Not found</div>} />
      </Route>
    </Routes>
  )
}

export default App
