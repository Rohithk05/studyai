import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { generateFlashcards } from '../utils/api';
import './FlashcardsPage.css';

export default function FlashcardsPage() {
  const { materialId, userId } = useApp();
  const [flashcards, setFlashcards] = useState([]);
  const [current, setCurrent] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [count, setCount] = useState(10);
  const [generated, setGenerated] = useState(false);
  const [shuffled, setShuffled] = useState(false);
  const [known, setKnown] = useState(new Set());

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    setFlipped(false);
    setCurrent(0);
    setKnown(new Set());
    try {
      const res = await generateFlashcards(materialId, userId, count);
      setFlashcards(res.data.flashcards);
      setGenerated(true);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate flashcards.');
    }
    setLoading(false);
  };

  const handleShuffle = () => {
    const arr = [...flashcards].sort(() => Math.random() - 0.5);
    setFlashcards(arr);
    setCurrent(0);
    setFlipped(false);
    setShuffled(!shuffled);
  };

  const goNext = () => {
    setFlipped(false);
    setTimeout(() => setCurrent(c => Math.min(c + 1, flashcards.length - 1)), 150);
  };

  const goPrev = () => {
    setFlipped(false);
    setTimeout(() => setCurrent(c => Math.max(c - 1, 0)), 150);
  };

  const markKnown = () => {
    setKnown(k => { const s = new Set(k); s.add(current); return s; });
    goNext();
  };

  const diffColor = { easy: 'tag-green', medium: 'tag-yellow', hard: 'tag-pink' };

  if (!materialId) {
    return (
      <div className="fade-in" style={{ maxWidth: 500 }}>
        <div className="page-header"><h1 className="page-title">🃏 Flashcards</h1></div>
        <div className="alert alert-warning">⚠️ No material uploaded yet.</div>
        <Link to="/upload" className="btn btn-primary">📤 Upload Material First</Link>
      </div>
    );
  }

  const card = flashcards[current];

  return (
    <div className="fade-in flashcards-page">
      <div className="page-header">
        <h1 className="page-title">🃏 Flashcards</h1>
        <p className="page-subtitle">Click the card to reveal the answer</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {!generated && !loading && (
        <div className="card" style={{ maxWidth: 480, textAlign: 'center', padding: '40px 24px' }}>
          <div style={{ fontSize: 48, marginBottom: 14 }}>🃏</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 700, marginBottom: 18 }}>Generate Flashcards</h3>
          <div className="form-group" style={{ textAlign: 'left' }}>
            <label className="form-label">Number of flashcards</label>
            <select className="select" value={count} onChange={e => setCount(Number(e.target.value))}>
              {[5, 10, 15, 20].map(n => <option key={n} value={n}>{n} cards</option>)}
            </select>
          </div>
          <button className="btn btn-primary" onClick={handleGenerate} style={{ width: '100%', justifyContent: 'center' }}>
            ✨ Generate Flashcards
          </button>
        </div>
      )}

      {loading && (
        <div className="loader">
          <div className="spinner" />
          <p>Creating your flashcards...</p>
        </div>
      )}

      {generated && flashcards.length > 0 && (
        <>
          {/* Progress bar */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <span style={{ fontSize: 13, color: 'var(--text2)', fontFamily: 'var(--font-display)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              {current + 1} / {flashcards.length}
            </span>
            <div className="progress-bar" style={{ flex: 1 }}>
              <div className="progress-fill" style={{ width: `${((current + 1) / flashcards.length) * 100}%` }} />
            </div>
            <span style={{ fontSize: 13, color: 'var(--accent3)', fontFamily: 'var(--font-display)', fontWeight: 600 }}>
              {known.size} known
            </span>
          </div>

          {/* Flashcard */}
          <div className={`flashcard-container ${flipped ? 'flipped' : ''}`} onClick={() => setFlipped(f => !f)}>
            <div className="flashcard">
              <div className="flashcard-front">
                <div className="flashcard-label">QUESTION</div>
                <div className="flashcard-text">{card?.front}</div>
                <div className="flashcard-hint">Click to reveal answer</div>
              </div>
              <div className="flashcard-back">
                <div className="flashcard-label" style={{ color: 'var(--accent3)' }}>ANSWER</div>
                <div className="flashcard-text">{card?.back}</div>
                {card?.topic && <span className={`tag ${diffColor[card.difficulty] || 'tag-purple'}`}>{card.topic}</span>}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={goPrev} disabled={current === 0}>← Prev</button>
            <button className="btn btn-danger" onClick={goNext} disabled={current === flashcards.length - 1}>Skip</button>
            <button className="btn btn-success" onClick={markKnown}>✓ Got it</button>
            <button className="btn btn-secondary" onClick={goNext} disabled={current === flashcards.length - 1}>Next →</button>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
            <button className="btn btn-secondary" onClick={handleShuffle} style={{ fontSize: 12 }}>🔀 Shuffle</button>
            <button className="btn btn-secondary" onClick={() => { setCurrent(0); setFlipped(false); setKnown(new Set()); }} style={{ fontSize: 12 }}>🔄 Restart</button>
            <button className="btn btn-secondary" onClick={() => { setGenerated(false); setFlashcards([]); }} style={{ fontSize: 12 }}>✨ Regenerate</button>
          </div>

          {current === flashcards.length - 1 && (
            <div className="alert alert-success" style={{ marginTop: 20, textAlign: 'center' }}>
              🎉 You've gone through all {flashcards.length} cards! {known.size} marked as known.
            </div>
          )}
        </>
      )}
    </div>
  );
}
