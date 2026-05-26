import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { uploadMaterial } from '../utils/api';

export default function UploadPage() {
  const { setMaterialId, userId } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('file'); // 'file' or 'text'
  const [text, setText] = useState('');
  const [subject, setSubject] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileRef = useRef();

  const handleFileSelect = (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const ext = file.name.split('.').pop().toLowerCase();
    if (!allowed.includes(file.type) && !['pdf','docx','txt'].includes(ext)) {
      setError('Please upload a PDF, DOCX, or TXT file.');
      return;
    }
    setSelectedFile(file);
    setError('');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('user_id', userId);
      formData.append('subject', subject || 'General');
      if (mode === 'file' && selectedFile) {
        formData.append('file', selectedFile);
      } else if (mode === 'text' && text.trim()) {
        formData.append('text', text);
      } else {
        setError('Please provide a file or paste text.');
        setLoading(false);
        return;
      }
      const res = await uploadMaterial(formData);
      const data = res.data;
      setMaterialId(data.material_id);
      setSuccess(data);
    } catch (e) {
      setError(e.response?.data?.error || 'Upload failed. Check backend is running.');
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="fade-in" style={{ maxWidth: 600 }}>
        <div className="page-header">
          <h1 className="page-title">✅ Upload Successful</h1>
          <p className="page-subtitle">Your material is ready for AI processing</p>
        </div>
        <div className="card card-glow" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span style={{ fontSize: 32 }}>📄</span>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>{success.filename}</div>
                <div style={{ color: 'var(--text2)', fontSize: 13 }}>{success.word_count?.toLocaleString()} words extracted</div>
              </div>
            </div>
            {success.preview && (
              <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: 14, fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, border: '1px solid var(--border)' }}>
                <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 6 }}>Preview:</strong>
                {success.preview}
              </div>
            )}
            <div className="alert alert-success">🎉 Material ID: <strong>{success.material_id}</strong></div>
          </div>
        </div>
        <p style={{ color: 'var(--text2)', marginBottom: 20, fontSize: 14 }}>What would you like to do next?</p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/summary')}>📋 Generate Summary</button>
          <button className="btn btn-secondary" onClick={() => navigate('/flashcards')}>🃏 Create Flashcards</button>
          <button className="btn btn-secondary" onClick={() => navigate('/quiz')}>📝 Take Quiz</button>
          <button className="btn btn-secondary" onClick={() => { setSuccess(null); setSelectedFile(null); setText(''); }}>⬆ Upload Another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fade-in" style={{ maxWidth: 640 }}>
      <div className="page-header">
        <h1 className="page-title">📤 Upload Material</h1>
        <p className="page-subtitle">Upload your study content to get started</p>
      </div>

      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* Mode Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 24, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: 4 }}>
        {['file', 'text'].map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`btn ${mode === m ? 'btn-primary' : ''}`}
            style={{ flex: 1, borderRadius: 6, padding: '9px', fontSize: 13, background: mode === m ? undefined : 'transparent', boxShadow: 'none' }}>
            {m === 'file' ? '📁 Upload File' : '✏️ Paste Text'}
          </button>
        ))}
      </div>

      {mode === 'file' ? (
        <div
          className={`upload-zone ${dragging ? 'dragging' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          style={{ marginBottom: 20 }}
        >
          <input type="file" ref={fileRef} accept=".pdf,.docx,.txt"
            onChange={e => handleFileSelect(e.target.files[0])} />
          <div className="upload-icon">{selectedFile ? '✅' : '☁️'}</div>
          {selectedFile ? (
            <>
              <div className="upload-title" style={{ color: 'var(--accent3)' }}>{selectedFile.name}</div>
              <div className="upload-sub">{(selectedFile.size / 1024).toFixed(1)} KB · Click to change</div>
            </>
          ) : (
            <>
              <div className="upload-title">Drop your file here</div>
              <div className="upload-sub">Supports PDF, DOCX, TXT · Click to browse</div>
            </>
          )}
        </div>
      ) : (
        <div className="form-group">
          <label className="form-label">Paste your notes / study text</label>
          <textarea className="textarea" rows={8} value={text} onChange={e => setText(e.target.value)}
            placeholder="Paste your lecture notes, textbook content, or any study material here..." />
          <div style={{ fontSize: 12, color: 'var(--text3)', marginTop: 6 }}>{text.split(/\s+/).filter(Boolean).length} words</div>
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Subject / Topic (optional)</label>
        <input className="input" value={subject} onChange={e => setSubject(e.target.value)}
          placeholder="e.g. Database Management, Chemistry, History..." />
      </div>

      <button className="btn btn-primary" onClick={handleSubmit} disabled={loading}
        style={{ width: '100%', justifyContent: 'center', padding: '14px', fontSize: '15px' }}>
        {loading ? '⏳ Processing...' : '🚀 Upload & Process'}
      </button>

      {loading && (
        <div className="loader" style={{ padding: '30px 0' }}>
          <div className="spinner" />
          <p>Extracting content from your material...</p>
        </div>
      )}
    </div>
  );
}
