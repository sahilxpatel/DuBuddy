import React, { useState } from 'react';
import { api } from '../api';

const emptyModel = {
  name: '',
  fields: [
    { name: 'name', type: 'string', required: true },
  ],
  rbac: {
    Admin: ['all'],
    Manager: ['create', 'read', 'update'],
    Viewer: ['read'],
  },
};

export function ModelEditor({ onPublished }: { onPublished: () => void }) {
  const [model, setModel] = useState<any>(emptyModel);
  const [isPublishing, setIsPublishing] = useState(false);

  const addField = () => setModel({ ...model, fields: [...model.fields, { name: '', type: 'string' }] });

  const removeField = (idx: number) => {
    const copy = model.fields.filter((_: any, i: number) => i !== idx);
    setModel({ ...model, fields: copy });
  };

  const publish = async () => {
    if (!model.name) {
      alert('Model name is required');
      return;
    }
    setIsPublishing(true);
    try {
      const res = await api.post('/admin/models', model);
      alert('✅ Published ' + res.data.model.name);
      setModel(emptyModel);
      onPublished();
    } catch (error: any) {
      alert('❌ Failed to publish: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <div className="model-editor">
      <h3>➕ New Model</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input 
          placeholder="Model Name (e.g., Employee)" 
          value={model.name} 
          onChange={e => setModel({ ...model, name: e.target.value })} 
        />
        <input 
          placeholder="Table name (optional)" 
          value={model.tableName || ''} 
          onChange={e => setModel({ ...model, tableName: e.target.value || undefined })} 
        />
        <input 
          placeholder="Owner field (e.g., ownerId)" 
          value={model.ownerField || ''} 
          onChange={e => setModel({ ...model, ownerField: e.target.value || undefined })} 
        />
        
        <div className="fields-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <strong>📋 Fields</strong>
            <button onClick={addField} className="small success">+ Add Field</button>
          </div>
          {model.fields.map((f: any, idx: number) => (
            <div key={idx} className="field-row">
              <input 
                placeholder="Field name" 
                value={f.name} 
                onChange={e => updateField(idx, { ...f, name: e.target.value })} 
              />
              <select value={f.type} onChange={e => updateField(idx, { ...f, type: e.target.value })}>
                <option value="string">String</option>
                <option value="number">Number</option>
                <option value="boolean">Boolean</option>
                <option value="date">Date</option>
                <option value="json">JSON</option>
              </select>
              <div className="field-checkboxes">
                <label>
                  <input 
                    type="checkbox" 
                    checked={!!f.required} 
                    onChange={e => updateField(idx, { ...f, required: e.target.checked })} 
                  /> 
                  Required
                </label>
                <label>
                  <input 
                    type="checkbox" 
                    checked={!!f.unique} 
                    onChange={e => updateField(idx, { ...f, unique: e.target.checked })} 
                  /> 
                  Unique
                </label>
                {model.fields.length > 1 && (
                  <button 
                    onClick={() => removeField(idx)} 
                    className="small danger"
                    style={{ marginLeft: 'auto' }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        
        <div className="rbac-section">
          <strong>🔒 RBAC Permissions</strong>
          {['Admin', 'Manager', 'Viewer'].map(role => (
            <div key={role} className="rbac-role">
              <div className="rbac-role-name">{role}</div>
              <div className="rbac-permissions">
                {['create', 'read', 'update', 'delete', 'all'].map(p => (
                  <label key={p}>
                    <input 
                      type="checkbox" 
                      checked={model.rbac?.[role]?.includes(p)} 
                      onChange={() => togglePerm(role, p)} 
                    /> 
                    {p}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        
        <button 
          onClick={publish} 
          disabled={isPublishing}
          className="primary"
          style={{ width: '100%', padding: '12px' }}
        >
          {isPublishing ? '⏳ Publishing...' : '🚀 Publish Model'}
        </button>
      </div>
    </div>
  );

  function updateField(idx: number, v: any) {
    const copy = model.fields.slice();
    copy[idx] = v;
    setModel({ ...model, fields: copy });
  }
  
  function togglePerm(role: string, perm: string) {
    const set = new Set(model.rbac?.[role] || []);
    if (set.has(perm)) set.delete(perm); else set.add(perm);
    setModel({ ...model, rbac: { ...model.rbac, [role]: Array.from(set) } });
  }
}
