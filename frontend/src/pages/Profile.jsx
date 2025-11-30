import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import API from '../services/api'

function Profile() {
  const { user: currentUser, token } = useSelector((state) => state.auth)
  const navigate = useNavigate()

  // États locaux
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  // Redirection si pas connecté
  useEffect(() => {
    if (!token) {
      navigate('/login')
    }
  }, [token, navigate])

  // Remplir automatiquement les champs dès que currentUser est disponible
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '')
      setEmail(currentUser.email || '')
    }
  }, [currentUser])

  // Mise à jour du profil
  const handleUpdateProfile = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      await API.put('/me', { name, email })
      setMessage('Profil mis à jour avec succès !')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally {
      setLoading(false)
    }
  }

  // Changement de mot de passe
  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      setMessage('Le mot de passe doit faire au moins 6 caractères')
      return
    }

    setLoading(true)
    try {
      await API.put('/me/password', { password: newPassword })
      setMessage('Mot de passe changé avec succès !')
      setNewPassword('')
    } catch (err) {
      setMessage(err.response?.data?.message || 'Erreur mot de passe')
    } finally {
      setLoading(false)
    }
  }

  // Si pas encore chargé
  if (!currentUser) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Chargement...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-8">

          {/* En-tête avec avatar */}
          <div className="text-center mb-5">
            <div
              className="bg-primary text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
              style={{ width: '120px', height: '120px', fontSize: '3rem', fontWeight: 'bold' }}
            >
              {name.charAt(0).toUpperCase()}
            </div>
            <h2>{name}</h2>
            <p className="text-muted fs-5">
              {currentUser.role === 'teacher' ? 'Enseignant' : 'Étudiant'}
            </p>
          </div>

          {/* Messages */}
          {message && (
            <div className={`alert ${message.includes('succès') ? 'alert-success' : 'alert-danger'} mb-4`}>
              {message}
            </div>
          )}

          <div className="row g-4">
            {/* Modifier infos */}
            <div className="col-md-6">
              <div className="card h-100 shadow">
                <div className="card-header bg-primary text-white">
                  <h5 className="mb-0">Mes informations</h5>
                </div>
                <div className="card-body">
                  <form onSubmit={handleUpdateProfile}>
                    <div className="mb-3">
                      <label className="form-label">Nom complet</label>
                      <input
                        type="text"
                        className="form-control"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Email</label>
                      <input
                        type="email"
                        className="form-control"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                      {loading ? 'Enregistrement...' : 'Mettre à jour'}
                    </button>
                  </form>
                </div>
              </div>
            </div>

            {/* Changer mot de passe */}
            <div className="col-md-6">
              <div className="card h-100 shadow">
                <div className="card-header bg-warning text-dark">
                  <h5 className="mb-0">Mot de passe</h5>
                </div>
                <div className="card-body">
                  <form onSubmit={handleChangePassword}>
                    <div className="mb-3">
                      <label className="form-label">Nouveau mot de passe</label>
                      <input
                        type="password"
                        className="form-control"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min. 6 caractères"
                        minLength="6"
                      />
                    </div>
                    <button type="submit" className="btn btn-warning w-100" disabled={loading}>
                      {loading ? 'Changement...' : 'Changer le mot de passe'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile