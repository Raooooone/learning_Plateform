import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { logout } from '../Slices/authSlice'

function Navbar() {
  const { token, user } = useSelector(state => state.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    dispatch(logout())
    navigate('/') // optional: redirect after logout
  }

  const goToProfile = () => {
    navigate('/profile')
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light shadow-sm">
      <div className="container-fluid">

        {/* Logo / Brand */}
        <Link className="navbar-brand fw-bold text-primary" to="/">
          Learning
        </Link>

        <div className="collapse navbar-collapse">
          <ul className="navbar-nav ms-auto align-items-center gap-4">

            {token ? (
              <>
                {/* User Name — Clickable → Profile */}
                <li className="nav-item">
                  <span
                    className="nav-link fw-semibold text-primary"
                    style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    onClick={goToProfile}
                    title="Voir mon profil"
                  >
                    {user?.name}
                  </span>
                </li>

                {/* Logout Button */}
                <li className="nav-item">
                  <button
                    className="btn btn-outline-danger rounded-pill px-4"
                    onClick={handleLogout}
                  >
                    Déconnexion
                  </button>
                </li>
              </>
            ) : (
              <>
                <Link
                  className="btn btn-dark rounded-pill px-4 py-2"
                  to="/login"
                >
                  Se connecter
                </Link>

                <Link
                  className="btn btn-light rounded-pill border px-4 py-2"
                  to="/signup"
                >
                  S’inscrire
                </Link>
              </>
            )}

          </ul>
        </div>
      </div>
    </nav>
  )
}

export default Navbar