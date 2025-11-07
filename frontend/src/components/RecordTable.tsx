import React, { useEffect, useState } from 'react';
import { api } from '../api';
import { RecordForm } from './RecordForm';

export function RecordTable({ model }: { model: any }) {
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const load = async () => {
    try {
      const res = await api.get(`/api/${model.tableName || defaultTableName(model.name)}`);
      setRows(res.data);
    } catch (error) {
      console.error('Failed to load records', error);
    }
  };

  useEffect(() => { 
    load(); 
    setEditing(null);
    setShowCreateForm(false);
  }, [model.name]);

  const handleDelete = async (id: any) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await api.delete(`/api/${model.tableName || defaultTableName(model.name)}/${id}`);
      await load();
    } catch (error: any) {
      alert('Failed to delete: ' + (error.response?.data?.error || error.message));
    }
  };

  return (
    <div>
      <div className="main-header">
        <h2>📊 {model.name}</h2>
        <button 
          onClick={() => setShowCreateForm(!showCreateForm)} 
          className="success"
        >
          {showCreateForm ? '✕ Cancel' : '➕ New Record'}
        </button>
      </div>

      {showCreateForm && (
        <div className="card fade-in">
          <div className="card-header">
            <h3>Create New {model.name}</h3>
          </div>
          <RecordForm 
            model={model} 
            onSaved={() => { 
              load(); 
              setShowCreateForm(false); 
            }} 
          />
        </div>
      )}

      {editing && (
        <div className="card fade-in">
          <div className="card-header">
            <h3>Edit {model.name} #{editing.id}</h3>
            <button onClick={() => setEditing(null)} className="small">✕ Cancel</button>
          </div>
          <RecordForm 
            model={model} 
            initial={editing} 
            onSaved={() => { 
              setEditing(null); 
              load(); 
            }} 
          />
        </div>
      )}

      <div className="record-table-container">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                {model.fields.map((f: any) => (
                  <th key={f.name}>{f.name}</th>
                ))}
                <th>Created</th>
                <th>Updated</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={model.fields.length + 4} style={{ textAlign: 'center', padding: '40px', color: '#95a5a6' }}>
                    No records yet. Create one above!
                  </td>
                </tr>
              ) : (
                rows.map(r => (
                  <tr key={r.id}>
                    <td><code style={{ fontSize: '12px' }}>{r.id}</code></td>
                    {model.fields.map((f: any) => (
                      <td key={f.name}>{renderVal(r[f.name], f.type)}</td>
                    ))}
                    <td><small>{formatDate(r.createdAt)}</small></td>
                    <td><small>{formatDate(r.updatedAt)}</small></td>
                    <td>
                      <div className="table-actions">
                        <button 
                          onClick={() => setEditing(r)} 
                          className="small secondary"
                        >
                          ✏️ Edit
                        </button>
                        <button 
                          onClick={() => handleDelete(r.id)} 
                          className="small danger"
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  function renderVal(v: any, type: string) {
    if (v === null || v === undefined) return <span style={{ color: '#95a5a6' }}>—</span>;
    if (type === 'boolean') {
      return (
        <span className={`badge ${v ? 'success' : 'danger'}`}>
          {v ? '✓ True' : '✗ False'}
        </span>
      );
    }
    if (typeof v === 'object') return <code style={{ fontSize: '12px' }}>{JSON.stringify(v)}</code>;
    return String(v);
  }

  function formatDate(dateStr: string) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}

function defaultTableName(modelName: string) {
  const s = modelName.trim();
  const lower = s.charAt(0).toLowerCase() + s.slice(1);
  if (lower.endsWith('s')) return lower;
  return lower + 's';
}
