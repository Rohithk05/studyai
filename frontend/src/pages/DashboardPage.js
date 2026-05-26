import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { useApp } from '../context/AppContext';
import { getProgress } from '../utils/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#8b95b0', font: { family: 'DM Sans' } } },
    tooltip: { backgroundColor: '#1e2330', titleColor: '#e8eaf2', bodyColor: '#8b95b0', borderColor: '#2a3347', borderWidth: 1 }
  },
  scales: {
    x: { ticks: { color: '#5a6480' }, grid: { color: '#1e2330' } },
    y: { ticks: { color: '#5a6480' }, grid: { color: '#1e2330' }, beginAtZero: true, max: 100 }
  }
};

export default function DashboardPage() {
  const { userId, materialId } = useApp();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await getProgress(userId);
        setProgress(res.data);
      } catch (e) {
        setError('Could not load progress data.');
      }
      setLoading(false);
    };
    fetch();
  }, [userId]);

  if (loading) return <div className="loader fade-in"><div className="spinner" /><p>Loading dashboard...</p></div>;

  const prog = progress?.progress || {};
  const quizHistory = progress?.quiz_history || [];
  const scores = prog.scores || [];
  const avgScore = prog.average_score || 0;
  const weakTopics = prog.weak_topics || [];
  const materialsCount = progress?.materials_count || 0;
  const quizzesCount = quizHistory.length;

  const scoreLabels = scores.slice(-10).map((_, i) => `Quiz ${i + 1}`);
  const scoreData = {
    labels: scoreLabels.length > 0 ? scoreLabels : ['No data'],
    datasets: [{
      label: 'Score %',
      data: scores.slice(-10).length > 0 ? scores.slice(-10) : [0],
      borderColor: '#6c63ff',
      backgroundColor: 'rgba(108,99,255,0.15)',
      fill: true,
      tension: 0.4,
      pointBackgroundColor: '#6c63ff',
      pointRadius: 4
    }]
  };

  const performanceData = {
    labels: ['Avg Score', 'Passing (60%)', 'Target (80%)'],
    datasets: [{
      data: [avgScore, 60, 80],
      backgroundColor: ['rgba(108,99,255,0.8)', 'rgba(255,209,102,0.6)', 'rgba(67,224,161,0.6)'],
      borderColor: ['#6c63ff', '#ffd166', '#43e0a1'],
      borderWidth: 1
    }]
  };

  const recentScores = quizHistory.slice(0, 7).reverse().map(q => q.percentage || 0);
  const barData = {
    labels: quizHistory.slice(0, 7).reverse().map((_, i) => `Quiz ${i + 1}`),
    datasets: [{
      label: 'Score %',
      data: recentScores,
      backgroundColor: recentScores.map(s =>
        s >= 80 ? 'rgba(67,224,161,0.7)' : s >= 60 ? 'rgba(255,209,102,0.7)' : 'rgba(255,107,157,0.7)'
      ),
      borderRadius: 6
    }]
  };

  return (
    <div className="fade-in dashboard-page" style={{ maxWidth: 900 }}>
      <div className="page-header">
        <h1 className="page-title">📊 Dashboard</h1>
        <p className="page-subtitle">Your learning progress and performance analytics</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {[
          { icon: '📚', value: materialsCount, label: 'Materials Uploaded', color: 'var(--accent)' },
          { icon: '📝', value: quizzesCount, label: 'Quizzes Taken', color: 'var(--accent2)' },
          { icon: '🎯', value: `${Math.round(avgScore)}%`, label: 'Average Score', color: avgScore >= 80 ? 'var(--accent3)' : avgScore >= 60 ? 'var(--accent4)' : 'var(--accent2)' },
          { icon: '⚠️', value: weakTopics.length, label: 'Weak Topics', color: 'var(--accent4)' }
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <span className="stat-icon">{s.icon}</span>
            <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>

      {scores.length > 0 ? (
        <>
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <h3 className="section-title">📈 Score Trend</h3>
              <div style={{ height: 200 }}>
                <Line data={scoreData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }} />
              </div>
            </div>
            <div className="card">
              <h3 className="section-title">📊 Recent Quizzes</h3>
              <div style={{ height: 200 }}>
                <Bar data={barData} options={{ ...chartDefaults, plugins: { ...chartDefaults.plugins, legend: { display: false } } }} />
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="card">
              <h3 className="section-title">🎯 Performance Overview</h3>
              <div style={{ height: 180 }}>
                <Doughnut data={performanceData} options={{
                  ...chartDefaults,
                  scales: undefined,
                  cutout: '65%',
                  plugins: { ...chartDefaults.plugins, legend: { position: 'bottom', labels: { color: '#8b95b0', boxWidth: 12 } } }
                }} />
              </div>
            </div>

            {weakTopics.length > 0 && (
              <div className="card">
                <h3 className="section-title">⚠️ Weak Topics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {weakTopics.slice(0, 6).map((t, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: 12, color: 'var(--text3)', width: 16, fontFamily: 'var(--font-display)', fontWeight: 700 }}>{i + 1}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: 13, color: 'var(--text)', marginBottom: 4, fontWeight: 500 }}>
                          {t.length > 40 ? t.slice(0, 40) + '...' : t}
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${Math.max(20, 100 - (i * 15))}%`, background: 'linear-gradient(90deg, var(--accent2), var(--accent4))' }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent Quiz History */}
          {quizHistory.length > 0 && (
            <div className="card">
              <h3 className="section-title">🕒 Recent Quiz History</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      {['#', 'Score', 'Correct', 'Date'].map(h => (
                        <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--text3)', fontFamily: 'var(--font-display)', fontSize: 12 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {quizHistory.slice(0, 8).map((q, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '10px 12px', color: 'var(--text3)' }}>{i + 1}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <span style={{ color: q.percentage >= 80 ? 'var(--accent3)' : q.percentage >= 60 ? 'var(--accent4)' : 'var(--accent2)', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
                            {q.percentage}%
                          </span>
                        </td>
                        <td style={{ padding: '10px 12px', color: 'var(--text2)' }}>{q.score}/{q.total}</td>
                        <td style={{ padding: '10px 12px', color: 'var(--text3)' }}>{new Date(q.created_at).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>📊</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 10 }}>No data yet</h3>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 24 }}>
            Take some quizzes to see your progress analytics here.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            {!materialId && <Link to="/upload" className="btn btn-primary">📤 Upload Material</Link>}
            {materialId && <Link to="/quiz" className="btn btn-primary">📝 Take a Quiz</Link>}
          </div>
        </div>
      )}
    </div>
  );
}
