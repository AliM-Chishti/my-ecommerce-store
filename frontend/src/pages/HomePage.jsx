import { Link } from 'react-router-dom'

export function HomePage() {
  return (
    <div className="container py-5">
      <div className="row align-items-center g-4">
        <div className="col-lg-7">
          <h1 className="display-5 fw-bold mb-3">Featured products, real MERN frontend</h1>
          <p className="text-muted mb-4">
            Your static HTML is now being migrated into React. We’ll rebuild the same screens (Shop, Product, Cart,
            Checkout, Tracking) with a proper component structure.
          </p>
          <div className="d-flex gap-2">
            <Link to="/shop" className="btn btn-dark">
              Browse shop
            </Link>
            <Link to="/tracking" className="btn btn-outline-dark">
              Track order
            </Link>
          </div>
        </div>
        <div className="col-lg-5">
          <div className="p-4 border rounded-4 bg-light">
            <div className="fw-bold mb-1">Backend API</div>
            <div className="text-muted small mb-3">Still running on Node/Express + MongoDB.</div>
            <ul className="mb-0">
              <li>
                <code>/api/products</code>
              </li>
              <li>
                <code>/api/orders</code>
              </li>
              <li>
                <code>/api/reviews</code>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

