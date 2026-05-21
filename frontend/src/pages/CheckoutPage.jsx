import { useMutation } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { cartTotals } from '../cart/cart'

export function CheckoutPage({ cart, onClearCart }) {
  const items = useMemo(() => (Array.isArray(cart) ? cart : []), [cart])
  const navigate = useNavigate()
  const totals = cartTotals(items)

  const [customer, setCustomer] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
  })

  const orderItems = useMemo(
    () =>
      items.map((it) => ({
        product: it.productId,
        qty: it.qty,
      })),
    [items],
  )

  const createOrder = useMutation({
    mutationFn: () =>
      api.createOrder({
        orderItems,
        customer,
        paymentMethod: 'COD',
        pricing: {
          itemsSubtotal: totals.subtotal,
          shippingPrice: totals.shippingPrice,
          totalPrice: totals.total,
        },
      }),
    onSuccess: (order) => {
      onClearCart?.()
      navigate(`/tracking?trackingId=${encodeURIComponent(order.trackingId)}`)
    },
  })

  if (items.length === 0) {
    return (
      <div className="container py-4">
        <h2>Checkout</h2>
        <div className="border rounded-4 p-4 bg-light">
          <p className="mb-2">Your cart is empty.</p>
          <Link to="/shop" className="btn btn-outline-dark btn-sm">
            Go to shop
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-end justify-content-between mb-3">
        <div>
          <h2 className="mb-0">Checkout</h2>
          <div className="text-muted small">Cash on delivery (for now). Totals are confirmed on the server.</div>
        </div>
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <form
            className="border rounded-4 p-3 bg-white"
            onSubmit={(e) => {
              e.preventDefault()
              createOrder.mutate()
            }}
          >
            <div className="row g-2">
              <div className="col-md-6">
                <label className="form-label">Full name</label>
                <input
                  className="form-control"
                  value={customer.name}
                  onChange={(e) => setCustomer((s) => ({ ...s, name: e.target.value }))}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Phone</label>
                <input
                  className="form-control"
                  value={customer.phone}
                  onChange={(e) => setCustomer((s) => ({ ...s, phone: e.target.value }))}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">Email (optional)</label>
                <input
                  type="email"
                  className="form-control"
                  value={customer.email}
                  onChange={(e) => setCustomer((s) => ({ ...s, email: e.target.value }))}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">City</label>
                <input
                  className="form-control"
                  value={customer.city}
                  onChange={(e) => setCustomer((s) => ({ ...s, city: e.target.value }))}
                  required
                />
              </div>
              <div className="col-12">
                <label className="form-label">Address</label>
                <input
                  className="form-control"
                  value={customer.address}
                  onChange={(e) => setCustomer((s) => ({ ...s, address: e.target.value }))}
                  required
                />
              </div>

              <div className="col-12 mt-2 d-flex gap-2">
                <button className="btn btn-dark" type="submit" disabled={createOrder.isPending}>
                  {createOrder.isPending ? 'Placing order…' : `Place order (Rs.${totals.total})`}
                </button>
                <Link to="/cart" className="btn btn-outline-dark">
                  Back to cart
                </Link>
              </div>

              {createOrder.isError ? (
                <div className="col-12">
                  <div className="alert alert-danger mb-0" role="alert">
                    {String(createOrder.error.message || createOrder.error)}
                  </div>
                </div>
              ) : null}
            </div>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="border rounded-4 p-3 bg-light">
            <div className="fw-bold mb-2">Order summary</div>
            <div className="d-grid gap-2">
              {items.map((it) => (
                <div key={it.productId} className="d-flex justify-content-between small">
                  <div className="text-muted">
                    {it.name} × {it.qty}
                  </div>
                  <div className="fw-bold">Rs.{it.price * it.qty}</div>
                </div>
              ))}
            </div>
            <hr />
            <div className="d-flex justify-content-between small">
              <div className="text-muted">Subtotal</div>
              <div className="fw-bold">Rs.{totals.subtotal}</div>
            </div>
            <div className="d-flex justify-content-between small mt-1">
              <div className="text-muted">Shipping</div>
              <div className="fw-bold">
                {totals.shippingPrice === 0 ? 'Free' : `Rs.${totals.shippingPrice}`}
              </div>
            </div>
            <hr />
            <div className="d-flex justify-content-between">
              <div className="text-muted">Total</div>
              <div className="fw-bold">Rs.{totals.total}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
