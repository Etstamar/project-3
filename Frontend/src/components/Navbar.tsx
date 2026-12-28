import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <header className="site-nav">
      <Link to={user ? (user.role === 'admin' ? '/admin' : '/vacations') : '/login'} className="site-brand">
        Vacations
      </Link>
      <nav className="site-links" aria-label="Primary">
        {!user && (
          <>
            <NavLink to="/register">Register</NavLink>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/about">About</NavLink>
          </>
        )}

        {user?.role === 'user' && (
          <>
            <NavLink to="/vacations">Vacations</NavLink>
            <NavLink to="/ai">AI Recommendation</NavLink>
            <NavLink to="/mcp">Ask Database</NavLink>
            <NavLink to="/about">About</NavLink>
          </>
        )}

        {user?.role === 'admin' && (
          <>
            <NavLink to="/admin">Vacations</NavLink>
            <NavLink to="/admin/new">Add Vacation</NavLink>
            <NavLink to="/reports">Reports</NavLink>
            <NavLink to="/about">About</NavLink>
          </>
        )}
      </nav>
      {user && (
        <div className="site-user">
          <span>
            {user.firstName} {user.lastName}
          </span>
          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  )
}
