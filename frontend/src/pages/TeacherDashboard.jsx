// src/pages/TeacherDashboard.jsx
import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses, createCourse } from '../Slices/courseSlice'
import { Link } from 'react-router-dom'

function TeacherDashboard() {
  const dispatch = useDispatch()
  const { courses, loading, error } = useSelector(state => state.courses)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [pdfFile, setPdfFile] = useState(null)
  const [fileName, setFileName] = useState('Aucun fichier choisi')

  useEffect(() => {
    dispatch(fetchCourses())
  }, [dispatch])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      setPdfFile(file)
      setFileName(file.name)
    } else {
      setPdfFile(null)
      setFileName('Veuillez choisir un fichier PDF')
      alert('Format invalide. PDF uniquement.')
    }
  }

  const handleCreateCourse = async (e) => {
    e.preventDefault()
    if (!pdfFile) return alert('PDF obligatoire')

    const formData = new FormData()
    formData.append('title', title)
    formData.append('description', description)
    formData.append('pdf', pdfFile)

    try {
      await dispatch(createCourse(formData)).unwrap()
      setTitle('')
      setDescription('')
      setPdfFile(null)
      setFileName('Aucun fichier choisi')
      e.target.reset()
    } catch (err) {
      console.error('Erreur création cours:', err)
    }
  }

  return (
    <div className="container py-5">
      <h2 className="text-center mb-5 display-5 fw-bold text-primary">
      Espace Enseignant
    </h2>

      {/* === FORMULAIRE CRÉATION COURS === */}
      <div className="card shadow-lg mb-5 border-0">
        <div className="card-header bg-gradient text-white text-center py-4">
          <h4 className="mb-0">Créer un Nouveau Cours</h4>
        </div>
        <div className="card-body p-5">
          <form onSubmit={handleCreateCourse}>
            <div className="mb-4">
              <label className="form-label fw-semibold">Titre du cours</label>
              <input
                type="text"
                className="form-control form-control-lg"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Mathématiques 101"
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                className="form-control"
                rows="4"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez brièvement le contenu du cours..."
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label fw-semibold">PDF du cours (obligatoire)</label>
              <input
                type="file"
                className="form-control form-control-lg"
                accept=".pdf"
                onChange={handleFileChange}
                required
              />
              <div className="form-text text-muted mt-2">
                {fileName}
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-success btn-lg w-100"
              disabled={loading}
            >
              {loading ? 'Création en cours...' : 'Publier le Cours'}
            </button>
          </form>
        </div>
      </div>

      {/* === LISTE DES COURS === */}
      <h3 className="mb-4">Mes Cours ({courses.length})</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="row g-4">
        {courses.length === 0 ? (
          <div className="col-12 text-center py-5">
            <p className="text-muted fs-4">Aucun cours créé pour le moment.</p>
          </div>
        ) : (
          courses.map((course) => (
            <div key={course.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow hover-shadow border-0">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title text-primary fw-bold">{course.title}</h5>
                  <p className="card-text text-muted flex-grow-1">{course.description}</p>

                  {/* PDF */}
                  {course.pdf_url ? (
                    <a
                      href={course.pdf_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-outline-success btn-sm mb-3 d-block text-start"
                    >
                      Voir le PDF du cours
                    </a>
                  ) : (
                    <span className="text-danger small">PDF manquant</span>
                  )}

                  {/* Créer un Quiz */}
                  <Link
                    to={`/teacher/courses/${course.id}/create-quiz`}
                    className="btn btn-primary mt-2"
                  >
                    Créer un Quiz
                  </Link>
                </div>

                <div className="card-footer text-muted small">
                  Créé le {new Date(course.created_at).toLocaleDateString('fr-FR')}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default TeacherDashboard