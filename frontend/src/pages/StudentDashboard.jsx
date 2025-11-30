// src/pages/StudentDashboard.jsx
import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCourses } from '../Slices/courseSlice'
import { Link } from 'react-router-dom'

function StudentDashboard() {
  const dispatch = useDispatch()
  const { courses } = useSelector(state => state.courses)

  useEffect(() => {
    dispatch(fetchCourses())
  }, [dispatch])

  return (
    <div className="container py-5">
      <h2 className="mb-4 text-center">Mes Cours Disponibles</h2>

      {courses.length === 0 ? (
        <div className="alert alert-info text-center">
          Aucun cours disponible pour le moment.
        </div>
      ) : (
        <div className="row g-4">
          {courses.map(course => (
            <div key={course.id} className="col-md-6 col-lg-4">
              <div className="card h-100 shadow-sm hover-shadow transition">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title text-primary">{course.title}</h5>
                  
                  <p className="card-text text-muted flex-grow-1">
                    {course.description}
                  </p>

                  {/* PDF affiché juste sous la description */}
                  {course.pdf_url ? (
                    <div className="mt-3 mb-3">
                      <a
                        href={course.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-success w-100 d-flex align-items-center justify-content-center gap-2"
                      >
                        Télécharger le PDF du cours
                      </a>
                    </div>
                  ) : (
                    <div className="mt-3 text-muted small">
                      <i className="bi bi-file-earmark-x"></i> Aucun PDF disponible
                    </div>
                  )}

                  {/* Bouton pour accéder au cours */}
                  <Link
                    to={`/courses/${course.id}`}
                    className="btn btn-outline-primary mt-auto"
                  >
                    Voir le cours
                  </Link>
                </div>

                <div className="card-footer text-muted small">
                  Par <strong>{course.teacher?.name || 'Enseignant'}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default StudentDashboard