import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api/client'

export function TrackingPage() {
  const [params, setParams] = useSearchParams()
  const trackingId = params.get('trackingId') || ''

  const query = useQuery({
    queryKey: ['track', trackingId],
    queryFn: () => api.trackOrder(trackingId),
    enabled: Boolean(trackingId),
    retry: false,
  })

  return (
    <div className="container py-4">
      <h2 className="mb-1">Order tracking</h2>
      <div className="text-muted small mb-3">Enter your tracking ID (example: TRK-XXXXXX...)</div>

      <form
        className="d-flex gap-2 mb-3"
        onSubmit={(e) => {
          e.preventDefault()
          const id = new FormData(e.currentTarget).get('trackingId')
          setParams((prev) => {
            prev.set('trackingId', String(id || '').trim())
            return prev
          })
        }}
      >
        <input className="form-control" name="trackingId" defaultValue={trackingId} placeholder="TRK-..." />
        <button className="btn btn-dark" type="submit">
          Track
        </button>
      </form>

      {!trackingId ? <div className="alert alert-info">Add a tracking ID to see details.</div> : null}
      {query.isLoading ? <p>Loading…</p> : null}
      {query.isError ? <div className="alert alert-danger">{String(query.error.message || query.error)}</div> : null}

      {query.data ? (
        <div className="border rounded-4 p-3 bg-light">
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <div>
              <div className="text-muted small">Tracking ID</div>
              <div className="fw-bold">{query.data.trackingId}</div>
            </div>
            <div>
              <div className="text-muted small">Total</div>
              <div className="fw-bold">Rs.{query.data.totalPrice}</div>
              {typeof query.data.itemsPrice === 'number' ? (
                <div className="text-muted small mt-1">
                  Items Rs.{query.data.itemsPrice}
                  {typeof query.data.shippingPrice === 'number'
                    ? query.data.shippingPrice === 0
                      ? ' · Shipping free'
                      : ` · Shipping Rs.${query.data.shippingPrice}`
                    : ''}
                </div>
              ) : null}
            </div>
            <div>
              <div className="text-muted small">Paid</div>
              <div className="fw-bold">{query.data.isPaid ? 'Yes' : 'No'}</div>
            </div>
            <div>
              <div className="text-muted small">Delivered</div>
              <div className="fw-bold">{query.data.isDelivered ? 'Yes' : 'No'}</div>
            </div>
          </div>
          <hr />
          <div className="fw-bold mb-2">Items</div>
          <div className="d-grid gap-2">
            {(query.data.orderItems || []).map((it, idx) => (
              <div key={idx} className="d-flex justify-content-between small">
                <div className="text-muted">
                  {it.name} × {it.qty}
                </div>
                <div className="fw-bold">Rs.{it.price * it.qty}</div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

