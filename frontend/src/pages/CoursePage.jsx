// src/pages/CoursePage.jsx
import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import API from '../services/api'

export default function CoursePage() {
  const { id } = useParams()
  const [course, setCourse] = useState(null)
  const [quizzes, setQuizzes] = useState([])

  useEffect(() => {
    // Récupère le cours
    API.get(`/courses/${id}`).then(res => setCourse(res.data))

    // Récupère les quizzes
    API.get(`/courses/${id}/quizzes`)
      .then(res => setQuizzes(res.data))
      .catch(err => console.error('Erreur quizzes:', err))
  }, [id])

  if (!course) return <div className="text-center py-5">Chargement...</div>

  return (
    <div className="container py-5">
      <div className="card shadow-lg">
        <div className="card-header bg-primary text-white">
          <h2>{course.title}</h2>
        </div>
        <div className="card-body">
          <p className="lead">{course.description}</p>

          {course.pdf_url && (
            <a href={course.pdf_url} target="_blank" rel="noopener noreferrer" className="btn btn-success mb-4">
              Télécharger le PDF
            </a>
          )}

          <h3>Quizzes</h3>
          {quizzes.length > 0 ? (
            <ul className="list-group">
              {quizzes.map(quiz => (
                <li key={quiz.id} className="list-group-item d-flex justify-content-between">
                  <div>
                    {quiz.title}
                    <br />
                    <small>Date limite: {new Date(quiz.deadline).toLocaleString()}</small>
                  </div>
                  <Link to={`/quizzes/${quiz.id}`} className="btn btn-primary btn-sm">
                    Passer
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p>Aucun quiz disponible.</p>
          )}
        </div>
      </div>
    </div>
  )
}