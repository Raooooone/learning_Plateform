// src/pages/CreateQuiz.jsx
import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import API from '../services/api'

export default function CreateQuiz() {
  const { courseId } = useParams()  // ← On récupère bien courseId
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [deadline, setDeadline] = useState('')
  const [questions, setQuestions] = useState([
    { question_text: '', options: ['', '', '', ''], correct_option: 0 }
  ])

  // PLUS BESOIN DE ÇA → SUPPRIME LE useEffect QUI FAIT UN GET !!!
  // useEffect(() => { ... API.get(...) ... }, [])  ← SUPPRIME CETTE LIGNE !

  const addQuestion = () => {
    setQuestions([...questions, { question_text: '', options: ['', '', '', ''], correct_option: 0 }])
  }

  const updateQuestion = (index, field, value, optionIndex = null) => {
    const updated = [...questions]
    if (optionIndex !== null) {
      updated[index].options[optionIndex] = value
    } else if (field === 'correct_option') {
      updated[index].correct_option = value
    } else {
      updated[index][field] = value
    }
    setQuestions(updated)
  }

    const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !deadline) {
        return alert('Titre et deadline obligatoires');
    }

    const payload = {
        title: title.trim(),
        deadline: deadline,
        course_id: Number(courseId), // CRUCIAL : Number() !
        questions: questions.map(q => ({
        question_text: q.question_text.trim(),
        options: q.options.map(o => o.trim()),
        correct_option: q.correct_option
        }))
    };

    console.log('Payload envoyé →', payload); // AJOUTE ÇA POUR VOIR !

    try {
        await API.post('/quizzes', payload);
        alert('Quiz créé avec succès !');
        navigate('/teacher');
    } catch (err) {
        console.error('Erreur complète →', err.response?.data || err);
        alert('Erreur serveur – regarde la console');
    }
    };

  return (
    <div className="container py-5">
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h3>Créer un Quiz pour le cours #{courseId}</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row mb-3">
              <div className="col-md-8">
                <input
                  type="text"
                  className="form-control form-control-lg"
                  placeholder="Titre du quiz"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="col-md-4">
                <input
                  type="datetime-local"
                  className="form-control"
                  value={deadline}
                  onChange={e => setDeadline(e.target.value)}
                  required
                />
              </div>
            </div>

            {questions.map((q, i) => (
              <div key={i} className="border p-4 mb-3 rounded">
                <input
                  type="text"
                  className="form-control mb-3"
                  placeholder={`Question ${i + 1}`}
                  value={q.question_text}
                  onChange={e => updateQuestion(i, 'question_text', e.target.value)}
                  required
                />
                {q.options.map((opt, idx) => (
                  <div className="input-group mb-2" key={idx}>
                    <div className="input-group-text">
                      <input
                        type="radio"
                        name={`correct-${i}`}
                        checked={q.correct_option === idx}
                        onChange={() => updateQuestion(i, 'correct_option', idx)}
                      />
                    </div>
                    <input
                      type="text"
                      className="form-control"
                      placeholder={`Option ${idx + 1}`}
                      value={opt}
                      onChange={e => updateQuestion(i, null, e.target.value, idx)}
                      required
                    />
                  </div>
                ))}
              </div>
            ))}

            <button type="button" className="btn btn-outline-secondary me-2" onClick={addQuestion}>
              + Ajouter une question
            </button>

            <button type="submit" className="btn btn-success">
              Publier le Quiz
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}