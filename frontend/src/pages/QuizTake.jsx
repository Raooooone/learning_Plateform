// src/pages/QuizTake.jsx
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import API from '../services/api'

export default function QuizTake() {
  const { id } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [answers, setAnswers] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [result, setResult] = useState(null)

  // Charger le quiz
  useEffect(() => {
    API.get(`/quizzes/${id}`)
      .then(res => setQuiz(res.data))
      .catch(err => {
        console.error(err)
        alert('Impossible de charger le quiz')
      })
  }, [id])

  // Sélectionner une réponse
  const handleAnswer = (questionId, optionIndex) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: optionIndex
    }))
  }

  // Soumettre le quiz
  const handleSubmit = async () => {
    const payload = Object.entries(answers).map(([question_id, selected_option]) => ({
      question_id: Number(question_id),
      selected_option
    }))

    try {
      const res = await API.post(`/quizzes/${id}/submit`, { answers: payload })
      setResult(res.data)
      setSubmitted(true)
    } catch (err) {
      console.error('Erreur soumission:', err)
      alert('Erreur lors de la soumission du quiz')
    }
  }

  if (!quiz) {
    return <div className="text-center py-5"><h3>Chargement du quiz...</h3></div>
  }

  // ÉCRAN DES RÉSULTATS
  if (submitted && result) {
    return (
      <div className="container py-5">
        <div className="card shadow-lg">
          <div className={`card-header text-white text-center ${result.percentage >= 70 ? 'bg-success' : result.percentage >= 50 ? 'bg-warning' : 'bg-danger'}`}>
            <h1>Résultat du Quiz</h1>
            <h2 className="mb-3">{quiz.title}</h2>
            <h1 className="display-4 mb-0">
              {result.score} / {result.total} → <strong>{result.percentage}%</strong>
            </h1>
            <p className="lead">
              {result.percentage >= 70 ? 'Excellent travail !' : result.percentage >= 50 ? 'Pas mal !' : 'Tu peux faire mieux !'}
            </p>
          </div>

          <div className="card-body">
            {result.results.map((r, i) => (
              <div
                key={r.question_id}
                className={`p-4 mb-4 border rounded-3 ${r.is_correct ? 'bg-success-subtle border-success' : 'bg-danger-subtle border-danger'}`}
              >
                <h5 className="fw-bold">{i + 1}. {r.question_text}</h5>
                <div className="mt-3">
                  <p className="mb-1">
                    <strong>Ta réponse :</strong>{' '}
                    {r.user_answer !== null && r.options[r.user_answer] !== undefined 
                      ? r.options[r.user_answer] 
                      : <em className="text-muted">Aucune réponse</em>
                    }
                  </p>
                  <p className="mb-0">
                    <strong>Bonne réponse :</strong>{' '}
                    {r.correct_answer !== null && r.options[r.correct_answer] !== undefined
                      ? r.options[r.correct_answer]
                      : <em className="text-danger">Erreur de données</em>
                    }
                  </p>
                </div>
                <span className={`badge mt-3 ${r.is_correct ? 'bg-success' : 'bg-danger'}`}>
                  {r.is_correct ? 'Correct' : 'Incorrect'}
                </span>
              </div>
            ))}

            <div className="text-center mt-5">
              <button
                onClick={() => window.location.href = '/student'}
                className="btn btn-primary btn-lg px-5"
              >
                Retour au tableau de bord
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // FORMULAIRE DU QUIZ
  return (
    <div className="container py-5">
      <div className="card shadow-lg">
        <div className="card-header bg-primary text-white text-center">
          <h2 className="mb-0">{quiz.title}</h2>
          {quiz.deadline && (
            <p className="mb-0 mt-2">
              Date limite : {new Date(quiz.deadline).toLocaleString()}
            </p>
          )}
        </div>

        <div className="card-body">
          <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
            {quiz.questions.map((q, i) => (
              <div key={q.id} className="mb-5 p-4 border rounded bg-light">
                <h5 className="fw-bold text-primary mb-3">
                  Question {i + 1} : {q.question_text}
                </h5>

                <div className="row">
                  {q.options.map((opt, idx) => (
                    <div className="col-md-6 mb-3" key={opt.id}>
                      <div className="form-check form-check-inline d-block">
                        <input
                          className="form-check-input"
                          type="radio"
                          name={`question-${q.id}`}
                          id={`opt-${opt.id}`}
                          onChange={() => handleAnswer(q.id, idx)}
                          checked={answers[q.id] === idx}
                        />
                        <label className="form-check-label fs-5" htmlFor={`opt-${opt.id}`}>
                          {opt.option_text}
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <div className="text-center mt-5">
              <button
                type="submit"
                className="btn btn-success btn-lg px-7 shadow"
                disabled={Object.keys(answers).length === 0}
              >
                Soumettre le Quiz
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}