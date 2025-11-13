 import React, { useState } from 'react';
import axios from 'axios';

const API = 'http://localhost:4000/api';

const Register = ({ onRegister }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('officer');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill all fields');
      return;
    }
    try {
      const res = await axios.post(`${API}/auth/register`, { name, email, password, role });
      const { user, token } = res.data;
      localStorage.setItem('inquiro_token', token);
      localStorage.setItem('inquiro_user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      onRegister({ ...user, token });
    } catch (err) {
      console.error('Register failed', err?.response?.data || err.message);
      setError(err?.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Register</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input placeholder="Full name" value={name} onChange={e => setName(e.target.value)} className="w-full p-2 border rounded" />
        <input placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border rounded" />
        <input placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2 border rounded" />
        <select value={role} onChange={e => setRole(e.target.value)} className="w-full p-2 border rounded">
          <option value="officer">Officer</option>
          <option value="admin">Admin</option>
        </select>
        {error && <div className="text-sm text-rose-600">{error}</div>}
        <div className="flex gap-2">
          <button type="submit" className="px-4 py-2 bg-slate-700 text-white rounded">Create account</button>
        </div>
      </form>
    </div>
  );
};

export default Register;
