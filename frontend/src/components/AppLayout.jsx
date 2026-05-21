import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function AppLayout({ cartCount = 0 }) {
  const { isAuthenticated, isAdmin, user, logout } = useAuth()

  return (
    <div className="min-vh-100 d-flex flex-column">
      <div className="border-bottom bg-white">
        <div className="container py-3 d-flex align-items-center justify-content-between flex-wrap gap-2">
          <Link to="/" className="text-decoration-none text-dark fw-bold">
            Home Water Solutions
          </Link>

          <nav className="d-flex gap-3 align-items-center flex-wrap">
            <NavLink to="/" className="text-decoration-none" end>
              Home
            </NavLink>
            <NavLink to="/shop" className="text-decoration-none">
              Shop
            </NavLink>
            <NavLink to="/tracking" className="text-decoration-none">
              Tracking
            </NavLink>
            <NavLink to="/cart" className="text-decoration-none position-relative">
              Cart
              <span className="ms-2 badge text-bg-dark">{cartCount}</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                {isAdmin ? (
                  <>
                    <span className="badge text-bg-secondary">Admin</span>
                    <NavLink to="/admin" className="text-decoration-none fw-semibold">
                      Dashboard
                    </NavLink>
                  </>
                ) : null}
                <span className="text-muted small text-truncate" style={{ maxWidth: 140 }} title={user?.email}>
                  {user?.name}
                </span>
                <button type="button" className="btn btn-outline-dark btn-sm" onClick={() => logout()}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="text-decoration-none">
                  Sign in
                </NavLink>
                <Link to="/register" className="btn btn-dark btn-sm">
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>

      <main className="flex-grow-1">
        <Outlet />
      </main>

      <footer className="border-top bg-white">
        <div className="container py-4 text-muted small">© {new Date().getFullYear()} Home Water Solutions</div>
      </footer>
    </div>
  )
}
