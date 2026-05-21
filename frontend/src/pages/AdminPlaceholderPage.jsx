import { Link } from 'react-router-dom'

/** Temporary admin home until sidebar + reviews panel are added (next steps). */
export function AdminPlaceholderPage() {
  return (
    <div className="container py-5">
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb mb-0">
          <li className="breadcrumb-item">
            <Link to="/">Store</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            Admin
          </li>
        </ol>
      </nav>

      <div className="border rounded-4 p-4 bg-white shadow-sm">
        <h1 className="h3 mb-2">Admin area</h1>
        <p className="text-muted mb-0">
          Authentication is wired. After you confirm this step, we will add the admin layout (navigation) and the{' '}
          <strong>Reviews moderation</strong> panel at <code>/admin/reviews</code>.
        </p>
      </div>
    </div>
  )
}
