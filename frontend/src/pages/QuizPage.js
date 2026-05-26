import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { generateQuiz, submitQuiz } from '../utils/api';
import './QuizPage.css';

export default function QuizPage() {
  const { materialId, userId, setWeakTopics } = useApp();
  const [questions, setQuestions] = useState([]);
  const [quizId, setQuizId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('setup'); // setup | quiz | results
  const [numQ, setNumQ] = useState(10);
  const [quizType, setQuizType] = useState('mcq');
  const [shortAnswers, setShortAnswers] = useState({});

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await generateQuiz(materialId, userId, numQ, quizType);
      setQuestions(res.data.questions);
      setQuizId(res.data.quiz_id);
      setAnswers({});
      setShortAnswers({});
      setPhase('quiz');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate quiz.');
    }
    setLoading(false);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      const finalAnswers = { ...answers, ...shortAnswers };
      const res = await submitQuiz(quizId, userId, finalAnswers, questions);
      const data = res.data;
      setResults(data);
      setWeakTopics(data.wrong_topics || []);
      setPhase('results');
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to submit quiz.');
    }
    setSubmitting(false);
  };

  const answered = Object.keys({ ...answers, ...shortAnswers }).length;
  const scoreColor = (p) => p >= 80 ? 'var(--accent3)' : p >= 60 ? 'var(--accent4)' : 'var(--accent2)';

  if (!materialId) {
    return (
      <div className="fade-in" style={{ maxWidth: 500 }}>
        <div className="page-header"><h1 className="page-title">📝 Quiz</h1></div>
        <div className="alert alert-warning">⚠️ No material uploaded yet.</div>
        <Link to="/upload" className="btn btn-primary">📤 Upload Material First</Link>
      </div>
    );
  }

  if (phase === 'setup') {
    return (
      <div className="fade-in" style={{ maxWidth: 520 }}>
        <div className="page-header">
          <h1 className="page-title">📝 Quiz Generator</h1>
          <p className="page-subtitle">Test your knowledge with AI-generated questions</p>
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <div className="card">
          <div className="form-group">
            <label className="form-label">Quiz Type</label>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[['mcq', '🔘 Multiple Choice'], ['truefalse', '✅ True / False'], ['shortanswer', '✏️ Short Answer']].map(([val, label]) => (
                <button key={val} onClick={() => setQuizType(val)}
                  className={`btn ${quizType === val ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ fontSize: 13, padding: '8px 16px' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Number of Questions</label>
            <select className="select" value={numQ} onChange={e => setNumQ(Number(e.target.value))}>
              {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} questions</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}
            style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }}>
            {loading ? '⏳ Generating...' : '🚀 Start Quiz'}
          </button>
        </div>
        {loading && (
          <div className="loader" style={{ paddingTop: 30 }}>
            <div className="spinner" />
            <p>AI is crafting your questions...</p>
          </div>
        )}
      </div>
    );
  }

  if (phase === 'quiz') {
    return (
      <div className="fade-in quiz-page" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1 className="page-title">📝 Quiz</h1>
          <p className="page-subtitle">{answered}/{questions.length} answered</p>
        </div>
        <div className="progress-bar" style={{ marginBottom: 24 }}>
          <div className="progress-fill" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
        {error && <div className="alert alert-error">⚠️ {error}</div>}
        <div className="questions-list">
          {questions.map((q, i) => (
            <div key={i} className={`question-card ${answers[i] || shortAnswers[i] ? 'answered' : ''}`}>
              <div className="question-header">
                <span className="q-num">Q{i + 1}</span>
                {q.difficulty && <span className={`tag ${q.difficulty === 'easy' ? 'tag-green' : q.difficulty === 'hard' ? 'tag-pink' : 'tag-yellow'}`}>{q.difficulty}</span>}
              </div>
              <p className="q-text">{q.question}</p>
              {q.type === 'shortanswer' ? (
                <textarea className="textarea" rows={2}
                  placeholder="Type your answer..."
                  value={shortAnswers[i] || ''}
                  onChange={e => setShortAnswers(a => ({ ...a, [i]: e.target.value }))}
                  style={{ marginTop: 12 }} />
              ) : (
                <div className="options-list">
                  {q.options?.map((opt, j) => (
                    <button key={j}
                      className={`option-btn ${answers[i] === opt ? 'selected' : ''}`}
                      onClick={() => setAnswers(a => ({ ...a, [i]: opt }))}>
                      <span className="option-letter">{String.fromCharCode(65 + j)}</span>
                      <span>{opt.replace(/^[A-D]\)\s*/, '')}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}
          style={{ width: '100%', justifyContent: 'center', marginTop: 20, padding: '14px', fontSize: 15 }}>
          {submitting ? '⏳ Submitting...' : `✅ Submit Quiz (${answered}/${questions.length})`}
        </button>
      </div>
    );
  }

  if (phase === 'results' && results) {
    return (
      <div className="fade-in" style={{ maxWidth: 700 }}>
        <div className="page-header">
          <h1 className="page-title">📊 Quiz Results</h1>
        </div>
        <div className="score-banner" style={{ borderColor: scoreColor(results.percentage) }}>
          <div className="score-circle" style={{ borderColor: scoreColor(results.percentage), color: scoreColor(results.percentage) }}>
            <span className="score-num">{results.percentage}%</span>
            <span className="score-sub">{results.score}/{results.total}</span>
          </div>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 800, marginBottom: 6 }}>
              {results.percentage >= 80 ? '🌟 Excellent!' : results.percentage >= 60 ? '👍 Good job!' : '💪 Keep practicing!'}
            </h2>
            <p style={{ color: 'var(--text2)', fontSize: 14 }}>
              You answered {results.score} out of {results.total} questions correctly.
            </p>
            {results.wrong_topics?.length > 0 && (
              <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Weak areas:</span>
                {results.wrong_topics.slice(0, 4).map((t, i) => (
                  <span key={i} className="tag tag-pink" style={{ fontSize: 11 }}>{t.slice(0, 30)}</span>
                ))}
              </div>
            )}
          </div>
        </div>
        <h3 className="section-title" style={{ marginTop: 24 }}>Question Review</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {results.results?.map((r, i) => (
            <div key={i} className={`review-card ${r.is_correct ? 'correct' : 'incorrect'}`}>
              <div className="review-header">
                <span className="q-num">{r.is_correct ? '✅' : '❌'} Q{i + 1}</span>
              </div>
              <p style={{ fontSize: 14, marginBottom: 10, color: 'var(--text)' }}>{r.question}</p>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13 }}>
                <div><span style={{ color: 'var(--text3)' }}>Your answer: </span>
                  <span style={{ color: r.is_correct ? 'var(--accent3)' : 'var(--accent2)' }}>{r.user_answer || '(no answer)'}</span></div>
                {!r.is_correct && <div><span style={{ color: 'var(--text3)' }}>Correct: </span>
                  <span style={{ color: 'var(--accent3)' }}>{r.correct_answer}</span></div>}
              </div>
              {r.explanation && (
                <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: 8, padding: '8px', background: 'var(--surface2)', borderRadius: 6 }}>
                  💡 {r.explanation}
                </p>
              )}
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => setPhase('setup')}>🔄 Take Another Quiz</button>
          <Link to="/schedule" className="btn btn-secondary">📅 Get Study Schedule</Link>
        </div>

        <style>{`
          .score-banner { display:flex; align-items:center; gap:24px; background:var(--surface); border:2px solid; border-radius:var(--radius); padding:24px; margin-bottom:8px; flex-wrap:wrap; }
          .score-circle { width:90px; height:90px; border-radius:50%; border:3px solid; display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0; }
          .score-num { font-family:var(--font-display); font-size:22px; font-weight:800; }
          .score-sub { font-size:12px; color:var(--text3); }
          .review-card { background:var(--surface); border:1px solid var(--border); border-radius:var(--radius-sm); padding:16px; }
          .review-card.correct { border-left:3px solid var(--accent3); }
          .review-card.incorrect { border-left:3px solid var(--accent2); }
        `}</style>
      </div>
    );
  }

  return null;
}
