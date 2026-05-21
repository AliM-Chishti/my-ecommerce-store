import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { isValidMongoObjectId } from '../utils/mongoId'

const MAX_LINE_QTY = 99

function parseSizes(product) {
  if (!product || !Array.isArray(product.sizes)) return []
  return product.sizes.map((s) => String(s).trim()).filter(Boolean)
}

function stockMeta(product) {
  if (!product || typeof product.countInStock !== 'number' || Number.isNaN(product.countInStock)) {
    return { tracked: false, count: null, out: false, maxQty: MAX_LINE_QTY }
  }
  const count = Math.max(0, Math.floor(product.countInStock))
  const out = count === 0
  const maxQty = out ? 0 : Math.min(MAX_LINE_QTY, count)
  return { tracked: true, count, out, maxQty }
}

export function ProductPage({ onAddToCart }) {
  const { id } = useParams()
  const idOk = useMemo(() => isValidMongoObjectId(id || ''), [id])

  const [qty, setQty] = useState(1)
  const [pickedSize, setPickedSize] = useState('')
  const [zoomOpen, setZoomOpen] = useState(false)

  const productQuery = useQuery({
    queryKey: ['product', id],
    queryFn: () => api.getProduct(id),
    enabled: idOk,
    retry: false,
  })

  const product = productQuery.data
  const sizes = useMemo(() => parseSizes(product), [product])

  const activeSize = useMemo(() => {
    if (!sizes.length) return ''
    if (pickedSize && sizes.includes(pickedSize)) return pickedSize
    return sizes[0]
  }, [sizes, pickedSize])

  const reviewsQuery = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => api.getReviews(id),
    enabled: idOk && productQuery.isSuccess,
    retry: false,
  })

  const [form, setForm] = useState({ customerName: '', location: '', rating: 5, comment: '' })

  const addReview = useMutation({
    mutationFn: (payload) => api.addReview(payload),
    onSuccess: () => reviewsQuery.refetch(),
  })

  const { tracked: stockTracked, count: stockCount, out: outOfStock, maxQty } = useMemo(
    () => stockMeta(product),
    [product],
  )

  useEffect(() => {
    if (!zoomOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [zoomOpen])

  const reviews = useMemo(() => (Array.isArray(reviewsQuery.data) ? reviewsQuery.data : []), [reviewsQuery.data])

  const errStatus = productQuery.error?.status
  const errMessage = productQuery.error?.message || String(productQuery.error || '')

  function handleAddToCart() {
    if (!product || !idOk) return
    if (outOfStock) return
    const variantKey = sizes.length > 0 ? activeSize : ''
    const cap = stockTracked ? maxQty : MAX_LINE_QTY
    const safeQty = Math.min(Math.max(1, qty), cap)
    onAddToCart?.({
      _id: product._id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      qty: safeQty,
      variantKey,
    })
  }

  function bumpQty(delta) {
    const cap = stockTracked ? maxQty : MAX_LINE_QTY
    if (cap < 1) return
    setQty((q) => Math.min(cap, Math.max(1, q + delta)))
  }

  return (
    <div className="container py-4">
      <div className="mb-3">
        <Link to="/shop" className="text-decoration-none">
          ← Back to shop
        </Link>
      </div>

      {!id || !idOk ? (
        <div className="alert alert-warning" role="alert">
          This product link is invalid.{' '}
          <Link to="/shop" className="alert-link">
            Browse the shop
          </Link>{' '}
          to find an item.
        </div>
      ) : null}

      {idOk && productQuery.isLoading ? (
        <div className="row g-4" aria-busy="true">
          <div className="col-lg-5">
            <div className="ratio ratio-1x1 border rounded-4 bg-light placeholder-glow">
              <span className="placeholder col-12 h-100 rounded-4" />
            </div>
          </div>
          <div className="col-lg-7">
            <p className="placeholder-glow">
              <span className="placeholder col-8" />
            </p>
            <p className="placeholder-glow">
              <span className="placeholder col-4" />
            </p>
            <p className="placeholder-glow">
              <span className="placeholder col-12" />
            </p>
            <p className="placeholder-glow">
              <span className="placeholder col-10" />
            </p>
          </div>
        </div>
      ) : null}

      {idOk && productQuery.isError ? (
        <div className="border rounded-4 p-4 bg-light text-center">
          {errStatus === 404 ? (
            <>
              <h2 className="h4 mb-2">Product not found</h2>
              <p className="text-muted mb-3">
                We could not find a product for this link. It may have been removed.
              </p>
            </>
          ) : (
            <>
              <h2 className="h4 mb-2">Could not load product</h2>
              <p className="text-muted mb-3">{errMessage}</p>
            </>
          )}
          <Link to="/shop" className="btn btn-dark">
            Back to shop
          </Link>
        </div>
      ) : null}

      {idOk && productQuery.isSuccess && product ? (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="border rounded-4 bg-light p-3 position-relative">
              {product.imageUrl ? (
                <button
                  type="button"
                  className="btn p-0 border-0 bg-transparent w-100"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Open image zoom"
                >
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="rounded-3 w-100"
                    style={{ maxHeight: 420, objectFit: 'contain', cursor: 'zoom-in' }}
                    loading="eager"
                    decoding="async"
                  />
                </button>
              ) : (
                <div className="text-muted py-5 text-center">No image</div>
              )}
              <div className="small text-muted text-center mt-2">Click image to zoom</div>
            </div>
          </div>

          <div className="col-lg-7">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb small mb-2">
                <li className="breadcrumb-item">
                  <Link to="/">Home</Link>
                </li>
                <li className="breadcrumb-item">
                  <Link to="/shop">Shop</Link>
                </li>
                <li className="breadcrumb-item active text-truncate" aria-current="page">
                  {product.name}
                </li>
              </ol>
            </nav>

            <h1 className="h2 mb-2">{product.name}</h1>
            <div className="text-muted mb-2">{product.category}</div>

            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <div className="fs-3 fw-bold">Rs.{product.price}</div>
              {product.originalPrice && product.originalPrice > product.price ? (
                <div className="text-muted text-decoration-line-through">Rs.{product.originalPrice}</div>
              ) : null}
              {typeof product.rating === 'number' && product.rating > 0 ? (
                <div className="text-warning small ms-md-2">
                  {'★'.repeat(Math.min(5, Math.round(product.rating)))}
                  <span className="text-muted ms-1">
                    {product.rating.toFixed(1)}
                    {typeof product.numReviews === 'number' ? ` (${product.numReviews} reviews)` : ''}
                  </span>
                </div>
              ) : null}
            </div>

            <div className="mb-3">
              {stockTracked ? (
                outOfStock ? (
                  <span className="badge bg-secondary">Out of stock</span>
                ) : (
                  <span className="badge bg-success">{stockCount} in stock</span>
                )
              ) : (
                <span className="badge bg-light text-dark border">In stock — ships from warehouse</span>
              )}
            </div>

            <p className="text-muted" style={{ whiteSpace: 'pre-wrap' }}>
              {product.description}
            </p>

            {sizes.length > 0 ? (
              <div className="mb-3">
                <div className="fw-semibold mb-2">Size</div>
                <div className="d-flex flex-wrap gap-2" role="group" aria-label="Choose size">
                  {sizes.map((s) => {
                    const active = s === activeSize
                    return (
                      <button
                        key={s}
                        type="button"
                        className={`btn btn-sm rounded-pill px-3 ${active ? 'btn-dark' : 'btn-outline-dark'}`}
                        style={{ transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
                        onClick={() => setPickedSize(s)}
                        aria-pressed={active}
                      >
                        {s}
                      </button>
                    )
                  })}
                </div>
              </div>
            ) : null}

            <div className="d-flex flex-wrap align-items-center gap-2 mb-3">
              <span className="fw-semibold">Qty</span>
              <div className="btn-group" role="group" aria-label="Quantity">
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => bumpQty(-1)}
                  disabled={outOfStock || qty <= 1}
                >
                  −
                </button>
                <span className="btn btn-outline-secondary disabled px-4">{qty}</span>
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => bumpQty(1)}
                  disabled={outOfStock || qty >= (stockTracked ? maxQty : MAX_LINE_QTY)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button
                className="btn btn-dark"
                type="button"
                onClick={handleAddToCart}
                disabled={outOfStock}
              >
                Add to cart
              </button>
              <Link className="btn btn-outline-dark" to="/cart">
                Go to cart
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {zoomOpen && product?.imageUrl ? (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ zIndex: 1050, background: 'rgba(0,0,0,0.82)' }}
          role="dialog"
          aria-modal="true"
          aria-label="Image zoom"
          onClick={() => setZoomOpen(false)}
        >
        <button
          type="button"
          className="btn-close btn-close-white position-absolute top-0 end-0 m-3"
          style={{ zIndex: 1 }}
          aria-label="Close zoom"
            onClick={(e) => {
              e.stopPropagation()
              setZoomOpen(false)
            }}
          />
          <img
            src={product.imageUrl}
            alt=""
            className="rounded-3 shadow"
            style={{ maxWidth: '100%', maxHeight: '90vh', objectFit: 'contain' }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}

      {idOk && productQuery.isSuccess && product ? (
        <>
          <hr className="my-4" />

          <div className="row g-4">
            <div className="col-lg-6">
              <h2 className="h4">Reviews</h2>
              {reviewsQuery.isLoading ? <p className="text-muted">Loading reviews…</p> : null}
              {reviewsQuery.error ? (
                <div className="alert alert-danger">
                  {String(reviewsQuery.error.message || reviewsQuery.error)}
                </div>
              ) : null}

              {reviews.length === 0 ? <p className="text-muted">No reviews yet.</p> : null}
              <div className="d-grid gap-2">
                {reviews.map((r) => (
                  <div key={r._id} className="border rounded-4 p-3 bg-white">
                    <div className="d-flex justify-content-between">
                      <div className="fw-bold">{r.customerName}</div>
                      <div className="text-muted small">{r.location}</div>
                    </div>
                    <div className="text-warning small">{'★'.repeat(Math.round(r.rating || 0))}</div>
                    <div className="text-muted">{r.comment}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-6">
              <h2 className="h4">Add a review</h2>
              <form
                className="border rounded-4 p-3 bg-light"
                onSubmit={(e) => {
                  e.preventDefault()
                  addReview.mutate({ ...form, product: id })
                }}
              >
                <div className="row g-2">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="rev-name">
                      Name
                    </label>
                    <input
                      id="rev-name"
                      className="form-control"
                      value={form.customerName}
                      onChange={(e) => setForm((s) => ({ ...s, customerName: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="rev-city">
                      City
                    </label>
                    <input
                      id="rev-city"
                      className="form-control"
                      value={form.location}
                      onChange={(e) => setForm((s) => ({ ...s, location: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label" htmlFor="rev-rating">
                      Rating
                    </label>
                    <select
                      id="rev-rating"
                      className="form-select"
                      value={form.rating}
                      onChange={(e) => setForm((s) => ({ ...s, rating: Number(e.target.value) }))}
                    >
                      {[5, 4, 3, 2, 1].map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="rev-comment">
                      Comment
                    </label>
                    <textarea
                      id="rev-comment"
                      className="form-control"
                      rows={3}
                      value={form.comment}
                      onChange={(e) => setForm((s) => ({ ...s, comment: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="col-12 d-flex gap-2 flex-wrap">
                    <button className="btn btn-dark" type="submit" disabled={addReview.isPending}>
                      {addReview.isPending ? 'Submitting…' : 'Submit review'}
                    </button>
                    {addReview.isError ? (
                      <div className="text-danger align-self-center small">
                        {String(addReview.error.message || addReview.error)}
                      </div>
                    ) : null}
                  </div>
                </div>
              </form>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
