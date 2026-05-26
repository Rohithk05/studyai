import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { useApp } from '../context/AppContext';
import { generateSummary } from '../utils/api';

export default function SummaryPage() {
  const { materialId, userId } = useApp();
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [generated, setGenerated] = useState(false);

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    setSummary('');
    try {
      const res = await generateSummary(materialId, userId);
      setSummary(res.data.summary);
      setGenerated(true);
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate summary.');
    }
    setLoading(false);
  };

  if (!materialId) {
    return (
      <div className="fade-in" style={{ maxWidth: 500 }}>
        <div className="page-header">
          <h1 className="page-title">📋 AI Summary</h1>
        </div>
        <div className="alert alert-warning">
          ⚠️ No material uploaded yet.
        </div>
        <Link to="/upload" className="btn btn-primary">📤 Upload Material First</Link>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: 760 }}>
      <div className="page-header">
        <h1 className="page-title">📋 AI Summary</h1>
        <p className="page-subtitle">AI-generated concise summary of your study material</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {!generated && !loading && (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px', marginBottom: 24 }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🤖</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 10 }}>
            Ready to Summarize
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24, maxWidth: 360, margin: '0 auto 24px' }}>
            The AI will analyze your uploaded material and create a structured, easy-to-understand summary with key concepts and revision points.
          </p>
          <button className="btn btn-primary" onClick={handleGenerate} style={{ fontSize: 15, padding: '13px 28px' }}>
            ✨ Generate Summary
          </button>
        </div>
      )}

      {loading && (
        <div className="loader">
          <div className="spinner" />
          <p>AI is reading your material...</p>
          <p style={{ fontSize: 12, color: 'var(--text3)' }}>This may take 15-30 seconds</p>
        </div>
      )}

      {generated && summary && (
        <>
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="section-title">📝 Your Summary</h2>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-secondary" onClick={handleGenerate} style={{ fontSize: 12, padding: '7px 14px' }}>
                  🔄 Regenerate
                </button>
                <button className="btn btn-secondary" onClick={() => navigator.clipboard.writeText(summary)} style={{ fontSize: 12, padding: '7px 14px' }}>
                  📋 Copy
                </button>
              </div>
            </div>
            <div className="summary-content">
              <ReactMarkdown>{summary}</ReactMarkdown>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link to="/flashcards" className="btn btn-secondary">🃏 Create Flashcards</Link>
            <Link to="/quiz" className="btn btn-secondary">📝 Take a Quiz</Link>
            <Link to="/schedule" className="btn btn-secondary">📅 Study Schedule</Link>
          </div>
        </>
      )}

      <style>{`
        .summary-content { line-height: 1.8; color: var(--text); }
        .summary-content h1, .summary-content h2, .summary-content h3 {
          font-family: var(--font-display); font-weight: 700;
          margin: 20px 0 10px; color: var(--text);
        }
        .summary-content h2 { font-size: 17px; color: var(--accent); }
        .summary-content h3 { font-size: 15px; color: var(--accent2); }
        .summary-content ul, .summary-content ol { padding-left: 22px; margin: 10px 0; }
        .summary-content li { margin-bottom: 6px; font-size: 14px; color: var(--text2); }
        .summary-content strong { color: var(--text); font-weight: 600; }
        .summary-content p { font-size: 14px; color: var(--text2); margin-bottom: 12px; }
        .summary-content code { background: var(--surface2); padding: 2px 6px; border-radius: 4px; font-size: 13px; }
      `}</style>
    </div>
  );
}
