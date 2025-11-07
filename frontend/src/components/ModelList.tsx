import React from 'react';

export function ModelList({ models, selected, onSelect }: { models: any[]; selected?: string | null; onSelect: (m: any) => void }) {
  if (models.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '20px', opacity: 0.7 }}>
        <p style={{ fontSize: '13px' }}>No models yet. Create one above!</p>
      </div>
    );
  }

  return (
    <div className="model-list">
      {models.map(m => (
        <div 
          key={m.name}
          className={`model-item ${selected === m.name ? 'selected' : ''}`}
          onClick={() => onSelect(m)}
        >
          📄 {m.name}
        </div>
      ))}
    </div>
  );
}
