import { Link } from 'react-router-dom'
import { cartTotals } from '../cart/cart'

export function CartPage({ cart, onRemove, onSetQty }) {
  const { itemsCount, subtotal, shippingPrice, total } = cartTotals(cart)
  const items = Array.isArray(cart) ? cart : []

  return (
    <div className="container py-4">
      <div className="d-flex align-items-end justify-content-between mb-3">
        <div>
          <h2 className="mb-0">Cart</h2>
          <div className="text-muted small">{itemsCount} items</div>
        </div>
        <Link to="/checkout" className={`btn btn-dark ${items.length ? '' : 'disabled'}`}>
          Checkout
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="border rounded-4 p-4 bg-light">
          <p className="mb-2">Your cart is empty.</p>
          <Link to="/shop" className="btn btn-outline-dark btn-sm">
            Go to shop
          </Link>
        </div>
      ) : (
        <div className="row g-3">
          <div className="col-lg-8">
            <div className="d-grid gap-2">
              {items.map((it) => {
                const rowId = it.cartLineId || it.productId
                return (
                <div key={rowId} className="border rounded-4 p-3 bg-white d-flex gap-3">
                  {it.imageUrl ? (
                    <img
                      src={it.imageUrl}
                      alt={it.name}
                      width={92}
                      height={92}
                      style={{ objectFit: 'contain', background: '#fafafa', borderRadius: 12 }}
                    />
                  ) : null}
                  <div className="flex-grow-1">
                    <div className="fw-bold">{it.name}</div>
                    <div className="text-muted small">Rs.{it.price}</div>
                    <div className="d-flex gap-2 align-items-center mt-2">
                      <label className="small text-muted">Qty</label>
                      <input
                        type="number"
                        min={1}
                        className="form-control form-control-sm"
                        style={{ width: 92 }}
                        value={it.qty}
                        onChange={(e) => onSetQty?.(rowId, e.target.value)}
                      />
                      <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => onRemove?.(rowId)}>
                        Remove
                      </button>
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="fw-bold">Rs.{it.price * it.qty}</div>
                  </div>
                </div>
                )
              })}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="border rounded-4 p-3 bg-light">
              <div className="d-flex justify-content-between">
                <div className="text-muted">Subtotal</div>
                <div className="fw-bold">Rs.{subtotal}</div>
              </div>
              <div className="d-flex justify-content-between mt-2">
                <div className="text-muted">Shipping</div>
                <div className="fw-bold">{shippingPrice === 0 ? 'Free' : `Rs.${shippingPrice}`}</div>
              </div>
              <hr />
              <div className="d-flex justify-content-between">
                <div className="text-muted">Total</div>
                <div className="fw-bold">Rs.{total}</div>
              </div>
              <Link to="/checkout" className="btn btn-dark w-100 mt-3">
                Proceed to checkout
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

