import React, { useEffect, useState } from 'react';
import { api, setToken } from './api';
import { Login } from './components/Login';
import { ModelList } from './components/ModelList';
import { ModelEditor } from './components/ModelEditor';
import { RecordTable } from './components/RecordTable';
import './styles.css';

export default function App() {
  const [token, setTok] = useState<string | null>(null);
  const [models, setModels] = useState<any[]>([]);
  const [selected, setSelected] = useState<any | null>(null);

  useEffect(() => {
    if (token) setToken(token);
    else setToken(undefined);
  }, [token]);

  const refreshModels = async () => {
    const res = await api.get('/admin/models');
    setModels(res.data);
  };

  useEffect(() => { refreshModels(); }, []);

  const handlePublished = async () => {
    await refreshModels();
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <h1><span className="logo">🚀</span> Dubuddy</h1>
        </div>
        <div className="sidebar-section">
          <Login onToken={setTok} />
        </div>
        <div className="sidebar-section">
          <ModelEditor onPublished={handlePublished} />
        </div>
        <div className="sidebar-section">
          <h3>Your Models</h3>
          <ModelList models={models} selected={selected?.name} onSelect={setSelected} />
        </div>
      </aside>
      <main className="main-content">
        {selected ? (
          <div className="fade-in">
            <RecordTable model={selected} />
          </div>
        ) : (
          <div className="empty-state">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3>No Model Selected</h3>
            <p>Select a model from the sidebar or create a new one to get started</p>
          </div>
        )}
      </main>
    </div>
  );
}
