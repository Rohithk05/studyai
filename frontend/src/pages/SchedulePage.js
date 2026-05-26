import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getSchedule } from '../utils/api';
import './SchedulePage.css';

const typeColors = { study: 'tag-purple', quiz: 'tag-pink', revision: 'tag-green', break: 'tag-yellow' };
const typeIcons = { study: '📖', quiz: '📝', revision: '🔁', break: '☕' };

export default function SchedulePage() {
  const { materialId, userId, weakTopics } = useApp();
  const [schedule, setSchedule] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [examDate, setExamDate] = useState('');
  const [generated, setGenerated] = useState(false);
  const [completedTasks, setCompletedTasks] = useState(new Set());

  const handleGenerate = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await getSchedule(materialId, userId, weakTopics, examDate);
      setSchedule(res.data.schedule || []);
      setGenerated(true);
      setCompletedTasks(new Set());
    } catch (e) {
      setError(e.response?.data?.error || 'Failed to generate schedule.');
    }
    setLoading(false);
  };

  const toggleTask = (dayIdx, taskIdx) => {
    const key = `${dayIdx}-${taskIdx}`;
    setCompletedTasks(s => {
      const n = new Set(s);
      n.has(key) ? n.delete(key) : n.add(key);
      return n;
    });
  };

  if (!materialId) {
    return (
      <div className="fade-in" style={{ maxWidth: 500 }}>
        <div className="page-header"><h1 className="page-title">📅 Study Schedule</h1></div>
        <div className="alert alert-warning">⚠️ No material uploaded yet.</div>
        <Link to="/upload" className="btn btn-primary">📤 Upload Material First</Link>
      </div>
    );
  }

  return (
    <div className="fade-in schedule-page">
      <div className="page-header">
        <h1 className="page-title">📅 Study Schedule</h1>
        <p className="page-subtitle">AI-generated personalized 7-day study plan</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {!generated && !loading && (
        <div className="card" style={{ maxWidth: 480, padding: '32px 24px' }}>
          <div style={{ fontSize: 44, marginBottom: 14, textAlign: 'center' }}>📅</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, marginBottom: 18, textAlign: 'center' }}>
            Generate Your Study Plan
          </h3>
          {weakTopics.length > 0 && (
            <div className="alert alert-info" style={{ marginBottom: 16 }}>
              📊 {weakTopics.length} weak topic(s) detected from your quiz results will be included.
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Exam Date (optional)</label>
            <input type="date" className="input" value={examDate} onChange={e => setExamDate(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={handleGenerate}
            style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: 15 }}>
            ✨ Generate 7-Day Schedule
          </button>
        </div>
      )}

      {loading && (
        <div className="loader">
          <div className="spinner" />
          <p>Building your personalized study plan...</p>
        </div>
      )}

      {generated && schedule.length > 0 && (
        <>
          {weakTopics.length > 0 && (
            <div className="alert alert-info" style={{ marginBottom: 20 }}>
              🎯 Schedule customized for your weak topics: {weakTopics.slice(0, 3).map(t => t.slice(0, 20)).join(', ')}
              {weakTopics.length > 3 ? ` +${weakTopics.length - 3} more` : ''}
            </div>
          )}
          <div className="schedule-grid">
            {schedule.map((day, di) => {
              const dayTotal = day.tasks?.length || 0;
              const dayDone = day.tasks?.filter((_, ti) => completedTasks.has(`${di}-${ti}`)).length || 0;
              return (
                <div key={di} className="day-card">
                  <div className="day-header">
                    <div>
                      <div className="day-name">{day.day_name || `Day ${day.day}`}</div>
                      <div className="day-label">{day.date_label}</div>
                    </div>
                    <div className="day-progress-ring">
                      <span style={{ fontFamily: 'var(--font-display)', fontSize: 13, fontWeight: 700, color: dayDone === dayTotal && dayTotal > 0 ? 'var(--accent3)' : 'var(--text2)' }}>
                        {dayDone}/{dayTotal}
                      </span>
                    </div>
                  </div>
                  {day.focus_topic && (
                    <div className="day-focus">🎯 {day.focus_topic}</div>
                  )}
                  <div className="tasks-list">
                    {day.tasks?.map((task, ti) => {
                      const key = `${di}-${ti}`;
                      const done = completedTasks.has(key);
                      return (
                        <div key={ti} className={`task-item ${done ? 'done' : ''}`} onClick={() => toggleTask(di, ti)}>
                          <span className="task-check">{done ? '✅' : '⬜'}</span>
                          <div className="task-content">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                              <span style={{ fontSize: 13 }}>{typeIcons[task.type] || '📌'}</span>
                              <span className="task-activity">{task.activity}</span>
                            </div>
                            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                              <span style={{ fontSize: 11, color: 'var(--text3)' }}>{task.time}</span>
                              <span className={`tag ${typeColors[task.type] || 'tag-purple'}`} style={{ fontSize: 10, padding: '1px 7px' }}>
                                {task.type}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {day.tip && (
                    <div className="day-tip">💡 {day.tip}</div>
                  )}
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <button className="btn btn-secondary" onClick={() => { setGenerated(false); setSchedule([]); }}>
              ✨ Regenerate
            </button>
          </div>
        </>
      )}
    </div>
  );
}
