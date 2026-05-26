import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import HomePage from './pages/HomePage';
import UploadPage from './pages/UploadPage';
import SummaryPage from './pages/SummaryPage';
import FlashcardsPage from './pages/FlashcardsPage';
import QuizPage from './pages/QuizPage';
import SchedulePage from './pages/SchedulePage';
import DashboardPage from './pages/DashboardPage';
import { AppContext } from './context/AppContext';
import './App.css';

function App() {
  const [materialId, setMaterialId] = useState(null);
  const [userId] = useState('user_' + (localStorage.getItem('userId') || (() => {
    const id = Math.random().toString(36).substr(2, 9);
    localStorage.setItem('userId', id);
    return id;
  })()));
  const [weakTopics, setWeakTopics] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/', icon: '🏠', label: 'Home' },
    { to: '/upload', icon: '📤', label: 'Upload' },
    { to: '/summary', icon: '📋', label: 'Summary' },
    { to: '/flashcards', icon: '🃏', label: 'Flashcards' },
    { to: '/quiz', icon: '📝', label: 'Quiz' },
    { to: '/schedule', icon: '📅', label: 'Schedule' },
    { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  ];

  return (
    <AppContext.Provider value={{ materialId, setMaterialId, userId, weakTopics, setWeakTopics }}>
      <Router>
        <div className="app-layout">
          {/* Sidebar */}
          <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
              <div className="logo">
                <span className="logo-icon">🧠</span>
                <span className="logo-text">StudyAI</span>
              </div>
              <button className="close-sidebar" onClick={() => setSidebarOpen(false)}>✕</button>
            </div>
            <nav className="sidebar-nav">
              {navItems.map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              ))}
            </nav>
            <div className="sidebar-footer">
              {materialId && (
                <div className="material-badge">
                  <span className="badge-dot"></span>
                  <span>Material loaded</span>
                </div>
              )}
              <p className="user-id">ID: {userId.slice(-6)}</p>
            </div>
          </aside>

          {/* Overlay for mobile */}
          {sidebarOpen && <div className="overlay" onClick={() => setSidebarOpen(false)}></div>}

          {/* Main content */}
          <main className="main-content">
            <header className="top-bar">
              <button className="menu-btn" onClick={() => setSidebarOpen(true)}>☰</button>
              <div className="top-bar-right">
                {materialId && <span className="status-chip">📚 Material Active</span>}
              </div>
            </header>
            <div className="page-container">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/summary" element={<SummaryPage />} />
                <Route path="/flashcards" element={<FlashcardsPage />} />
                <Route path="/quiz" element={<QuizPage />} />
                <Route path="/schedule" element={<SchedulePage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
              </Routes>
            </div>
          </main>
        </div>
      </Router>
    </AppContext.Provider>
  );
}

export default App;
