import React, { useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000/api';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      const { user, token } = res.data;
      // store token
      localStorage.setItem('inquiro_token', token);
      localStorage.setItem('inquiro_user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setError('');
      onLogin({ ...user, token });
    } catch (err) {
      console.error('Login failed', err?.response?.data || err.message);
      setError(err?.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Login</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border rounded" />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded" />
        {error && <div className="text-sm text-rose-600">{error}</div>}
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 bg-slate-700 text-white rounded">Login</button>
        </div>
      </form>
    </div>
  );
};

export default Login;
