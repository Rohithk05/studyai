import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import './HomePage.css';

const features = [
  { icon: '📤', title: 'Upload Material', desc: 'Upload PDFs, DOCX, or paste your notes directly', to: '/upload', color: 'purple' },
  { icon: '📋', title: 'AI Summary', desc: 'Get instant concise summaries of your study content', to: '/summary', color: 'pink' },
  { icon: '🃏', title: 'Flashcards', desc: 'Auto-generated flashcards for active recall practice', to: '/flashcards', color: 'green' },
  { icon: '📝', title: 'Smart Quiz', desc: 'Test yourself with AI-generated MCQs and questions', to: '/quiz', color: 'yellow' },
  { icon: '📅', title: 'Study Schedule', desc: 'Personalized adaptive study plans based on performance', to: '/schedule', color: 'blue' },
  { icon: '📊', title: 'Dashboard', desc: 'Track your progress, scores, and weak topics', to: '/dashboard', color: 'orange' },
];

export default function HomePage() {
  const { materialId } = useApp();

  return (
    <div className="home-page fade-in">
      <div className="hero">
        <div className="hero-badge">AI-Powered Learning</div>
        <h1 className="hero-title">
          Study Smarter,<br />
          <span className="gradient-text">Not Harder</span>
        </h1>
        <p className="hero-subtitle">
          Upload your study material and let AI generate summaries, flashcards, quizzes, 
          and personalized study schedules — all in seconds.
        </p>
        <div className="hero-actions">
          <Link to="/upload" className="btn btn-primary" style={{ fontSize: '16px', padding: '14px 28px' }}>
            🚀 Get Started
          </Link>
          {materialId && (
            <Link to="/summary" className="btn btn-secondary" style={{ fontSize: '16px', padding: '14px 28px' }}>
              📋 View Summary
            </Link>
          )}
        </div>
        <div className="hero-stats">
          <div className="hero-stat"><strong>AI</strong><span>Powered</span></div>
          <div className="hero-stat-divider" />
          <div className="hero-stat"><strong>5+</strong><span>Features</span></div>
          <div className="hero-stat-divider" />
          <div className="hero-stat"><strong>100%</strong><span>Personalized</span></div>
        </div>
      </div>

      <div className="features-grid">
        {features.map((f, i) => (
          <Link key={i} to={f.to} className={`feature-card feature-${f.color}`}>
            <div className="feature-icon">{f.icon}</div>
            <div className="feature-content">
              <h3 className="feature-title">{f.title}</h3>
              <p className="feature-desc">{f.desc}</p>
            </div>
            <div className="feature-arrow">→</div>
          </Link>
        ))}
      </div>

      {!materialId && (
        <div className="cta-banner">
          <div className="cta-content">
            <h3>Ready to ace your exams?</h3>
            <p>Upload your study material to begin</p>
          </div>
          <Link to="/upload" className="btn btn-primary">Upload Now →</Link>
        </div>
      )}
    </div>
  );
}
