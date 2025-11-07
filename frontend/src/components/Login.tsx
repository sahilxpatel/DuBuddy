import React, { useState } from 'react';
import { api } from '../api';

export function Login({ onToken }: { onToken: (t: string) => void }) {
  const [userId, setUserId] = useState('1');
  const [role, setRole] = useState('Admin');
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const doLogin = async () => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { userId, role });
      setToken(res.data.token);
      onToken(res.data.token);
    } catch (error) {
      alert('Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form">
      <h3>🔐 Authentication</h3>
      <div className="login-inputs">
        <input 
          type="text"
          placeholder="User ID" 
          value={userId} 
          onChange={e => setUserId(e.target.value)} 
        />
        <select value={role} onChange={e => setRole(e.target.value)}>
          <option>Admin</option>
          <option>Manager</option>
          <option>Viewer</option>
        </select>
        <button 
          onClick={doLogin} 
          disabled={loading}
          className="primary"
        >
          {loading ? 'Logging in...' : '🚪 Login'}
        </button>
      </div>
      <div className={`login-status ${token ? 'logged-in' : ''}`}>
        {token ? '✅ Authenticated' : '❌ Not logged in'}
      </div>
    </div>
  );
}
