import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const mutation = useMutation({
    mutationFn: () => register({ name, email, password }),
    onSuccess: () => navigate('/', { replace: true }),
  })

  if (isAuthenticated) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3">
      <div className="card shadow-sm border-0" style={{ maxWidth: 420, width: '100%' }}>
        <div className="card-body p-4">
          <h1 className="h4 mb-3">Create account</h1>
          <p className="text-muted small mb-4">New customers can register here. Admin access is assigned separately.</p>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              mutation.mutate()
            }}
          >
            <div className="mb-3">
              <label className="form-label" htmlFor="reg-name">
                Name
              </label>
              <input
                id="reg-name"
                type="text"
                className="form-control"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="reg-email">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                className="form-control"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="reg-password">
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                className="form-control"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
              />
            </div>

            {mutation.isError ? (
              <div className="alert alert-danger py-2 small" role="alert">
                {String(mutation.error?.message || mutation.error)}
              </div>
            ) : null}

            <button type="submit" className="btn btn-dark w-100" disabled={mutation.isPending}>
              {mutation.isPending ? 'Creating account…' : 'Register'}
            </button>
          </form>

          <p className="text-center text-muted small mt-3 mb-0">
            Already have an account?{' '}
            <Link to="/login" className="fw-semibold">
              Sign in
            </Link>
          </p>
          <p className="text-center mt-2 mb-0">
            <Link to="/" className="small text-decoration-none">
              ← Back to store
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
