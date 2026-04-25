import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'

export function ShopPage({ onAddToCart }) {
  const [filters, setFilters] = useState({
    q: '',
    category: '',
    sort: 'newest',
    minPrice: '',
    maxPrice: '',
    page: 1,
    limit: 24,
  })

  const productsQuery = useQuery({
    queryKey: ['products', filters],
    queryFn: () =>
      api.getProducts({
        ...(filters.q ? { q: filters.q } : {}),
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.sort ? { sort: filters.sort } : {}),
        ...(filters.minPrice !== '' ? { minPrice: String(filters.minPrice) } : {}),
        ...(filters.maxPrice !== '' ? { maxPrice: String(filters.maxPrice) } : {}),
        page: String(filters.page),
        limit: String(filters.limit),
      }),
    keepPreviousData: true,
  })

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: api.getCategories,
  })

  const items = useMemo(() => {
    const data = productsQuery.data
    return Array.isArray(data) ? data : data?.items || []
  }, [productsQuery.data])

  const paging = useMemo(() => {
    const data = productsQuery.data
    return Array.isArray(data)
      ? { page: 1, pages: 1, total: items.length, limit: items.length }
      : { page: data?.page || 1, pages: data?.pages || 1, total: data?.total || 0, limit: data?.limit || filters.limit }
  }, [productsQuery.data, items.length, filters.limit])

  return (
    <div className="container py-4">
      <div className="d-flex align-items-end justify-content-between mb-3">
        <div>
          <h2 className="mb-0">Shop</h2>
          <div className="text-muted small">Loaded from your Express API.</div>
        </div>
      </div>

      <div className="border rounded-4 p-3 bg-light mb-3">
        <div className="row g-2 align-items-end">
          <div className="col-md-4">
            <label className="form-label mb-1">Search</label>
            <input
              className="form-control"
              value={filters.q}
              onChange={(e) => setFilters((s) => ({ ...s, q: e.target.value, page: 1 }))}
              placeholder="Name, description…"
            />
          </div>
          <div className="col-md-4">
            <label className="form-label mb-1">Category</label>
            <select
              className="form-select"
              value={filters.category}
              onChange={(e) => setFilters((s) => ({ ...s, category: e.target.value, page: 1 }))}
            >
              <option value="">All</option>
              {(categoriesQuery.data || []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label mb-1">Sort</label>
            <select
              className="form-select"
              value={filters.sort}
              onChange={(e) => setFilters((s) => ({ ...s, sort: e.target.value, page: 1 }))}
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="price_asc">Price: Low → High</option>
              <option value="price_desc">Price: High → Low</option>
              <option value="rating_desc">Top rated</option>
            </select>
          </div>
          <div className="col-md-3">
            <label className="form-label mb-1">Min price</label>
            <input
              className="form-control"
              inputMode="numeric"
              value={filters.minPrice}
              onChange={(e) => setFilters((s) => ({ ...s, minPrice: e.target.value.replace(/[^\d]/g, ''), page: 1 }))}
              placeholder="0"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label mb-1">Max price</label>
            <input
              className="form-control"
              inputMode="numeric"
              value={filters.maxPrice}
              onChange={(e) => setFilters((s) => ({ ...s, maxPrice: e.target.value.replace(/[^\d]/g, ''), page: 1 }))}
              placeholder="5000"
            />
          </div>
          <div className="col-md-3">
            <label className="form-label mb-1">Per page</label>
            <select
              className="form-select"
              value={filters.limit}
              onChange={(e) => setFilters((s) => ({ ...s, limit: Number(e.target.value), page: 1 }))}
            >
              {[12, 24, 48, 96].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3 d-flex justify-content-md-end gap-2">
            <button
              className="btn btn-outline-dark"
              type="button"
              onClick={() =>
                setFilters({
                  q: '',
                  category: '',
                  sort: 'newest',
                  minPrice: '',
                  maxPrice: '',
                  page: 1,
                  limit: 24,
                })
              }
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {productsQuery.isLoading ? <p>Loading…</p> : null}
      {productsQuery.error ? (
        <div className="alert alert-danger">{String(productsQuery.error.message || productsQuery.error)}</div>
      ) : null}

      <div className="row g-3">
        {items.map((p) => (
          <div className="col-12 col-sm-6 col-lg-4" key={p._id}>
            <div className="card h-100 shadow-sm">
              {p.imageUrl ? (
                <img
                  src={p.imageUrl}
                  className="card-img-top"
                  alt={p.name}
                  style={{ height: 220, objectFit: 'contain', background: '#fafafa' }}
                  loading="lazy"
                />
              ) : null}
              <div className="card-body d-flex flex-column">
                <div className="d-flex justify-content-between gap-2">
                  <h5 className="card-title mb-1">{p.name}</h5>
                  <div className="fw-bold">Rs.{p.price}</div>
                </div>
                <div className="text-muted small mb-3">{p.category}</div>

                <div className="mt-auto d-flex gap-2">
                  <Link className="btn btn-outline-dark btn-sm" to={`/product/${encodeURIComponent(p._id)}`}>
                    View
                  </Link>
                  <button
                    className="btn btn-dark btn-sm"
                    type="button"
                    onClick={() => onAddToCart?.(p)}
                    disabled={!onAddToCart}
                  >
                    Add to cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex justify-content-between align-items-center mt-4">
        <div className="text-muted small">
          Page {paging.page} of {paging.pages} {paging.total ? `• ${paging.total} total` : ''}
        </div>
        <div className="btn-group">
          <button
            className="btn btn-outline-dark btn-sm"
            type="button"
            onClick={() => setFilters((s) => ({ ...s, page: Math.max(1, s.page - 1) }))}
            disabled={paging.page <= 1 || productsQuery.isFetching}
          >
            Prev
          </button>
          <button
            className="btn btn-outline-dark btn-sm"
            type="button"
            onClick={() => setFilters((s) => ({ ...s, page: Math.min(paging.pages, s.page + 1) }))}
            disabled={paging.page >= paging.pages || productsQuery.isFetching}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}

