import React, { useState } from 'react';
import { api } from '../api';

export function RecordForm({ model, initial, onSaved }: { model: any; initial?: any; onSaved: () => void }) {
  const [form, setForm] = useState<any>(() => {
    const obj: any = {};
    for (const f of model.fields) obj[f.name] = initial ? initial[f.name] : '';
    return obj;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isEdit = !!initial;

  const submit = async () => {
    setIsSubmitting(true);
    try {
      const base = `/api/${model.tableName || defaultTableName(model.name)}`;
      if (isEdit) {
        await api.put(`${base}/${initial.id}`, form);
      } else {
        await api.post(base, form);
      }
      onSaved();
      // Reset form if creating new
      if (!isEdit) {
        const obj: any = {};
        for (const f of model.fields) obj[f.name] = '';
        setForm(obj);
      }
    } catch (error: any) {
      alert('Failed to save: ' + (error.response?.data?.error || error.message));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="record-form">
      <div className="form-grid">
        {model.fields.map((f: any) => (
          <div key={f.name} className="form-field">
            <label>
              {f.name}
              {f.required && <span style={{ color: '#ee5a6f' }}>*</span>}
            </label>
            <Input 
              type={f.type} 
              value={form[f.name]} 
              onChange={v => setForm({ ...form, [f.name]: v })} 
              required={f.required}
            />
          </div>
        ))}
      </div>
      <div className="form-actions">
        <button 
          onClick={submit} 
          disabled={isSubmitting}
          className="primary"
        >
          {isSubmitting ? '⏳ Saving...' : isEdit ? '💾 Update' : '➕ Create'}
        </button>
      </div>
    </div>
  );
}

function Input({ type, value, onChange, required }: { type: string; value: any; onChange: (v: any) => void; required?: boolean }) {
  if (type === 'boolean') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input 
          type="checkbox" 
          checked={!!value} 
          onChange={e => onChange(e.target.checked)} 
          style={{ width: 20, height: 20 }}
        />
        <span style={{ fontSize: 13, color: '#7f8c8d' }}>{value ? 'Yes' : 'No'}</span>
      </div>
    );
  }
  if (type === 'number') {
    return (
      <input 
        type="number" 
        value={value ?? ''} 
        onChange={e => onChange(e.target.value ? Number(e.target.value) : null)} 
        required={required}
      />
    );
  }
  if (type === 'json') {
    return (
      <textarea 
        value={typeof value === 'string' ? value : JSON.stringify(value ?? '', null, 2)} 
        onChange={e => { 
          try { 
            onChange(JSON.parse(e.target.value)); 
          } catch { 
            onChange(e.target.value); 
          } 
        }}
        rows={4}
        placeholder='{"key": "value"}'
        required={required}
      />
    );
  }
  if (type === 'date') {
    return (
      <input 
        type="datetime-local" 
        value={value ?? ''} 
        onChange={e => onChange(e.target.value)}
        required={required}
      />
    );
  }
  return (
    <input 
      type="text"
      value={value ?? ''} 
      onChange={e => onChange(e.target.value)}
      required={required}
      placeholder={`Enter ${type}`}
    />
  );
}

function defaultTableName(modelName: string) {
  const s = modelName.trim();
  const lower = s.charAt(0).toLowerCase() + s.slice(1);
  if (lower.endsWith('s')) return lower;
  return lower + 's';
}
