import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API = 'http://localhost:4000/api';

const Crimes = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ Type: '', Location: '', Description: '' });
  const [editingCrime, setEditingCrime] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/crimes`);
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load crimes');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleAdd = async () => {
    if (!form.Type || !form.Location) { 
      toast.error('Type and Location required'); 
      return; 
    }
    try {
      await axios.post(`${API}/crimes`, form);
      toast.success('Crime added');
      setForm({ Type: '', Location: '', Description: '' });
      setShowForm(false);
      fetch();
    } catch (err) { 
      console.error(err); 
      const errorMsg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to add crime';
      toast.error(errorMsg); 
    }
  };

  const handleEdit = (crime) => {
    setEditingCrime(crime);
    setForm({ Type: crime.Type || '', Location: crime.Location || '', Description: crime.Description || '' });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (!editingCrime) return;
    if (!form.Type || !form.Location) { toast.error('Type and Location required'); return; }
    try {
      await axios.put(`${API}/crimes/${editingCrime.CrimeID}`, form);
      toast.success('Crime updated');
      setEditingCrime(null);
      setForm({ Type: '', Location: '', Description: '' });
      setShowForm(false);
      fetch();
    } catch (err) { 
      console.error(err); 
      toast.error(err?.response?.data?.message || 'Failed to update crime'); 
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete crime?')) return;
    try {
      await axios.delete(`${API}/crimes/${id}`);
      toast.success('Crime deleted');
      fetch();
    } catch (err) { 
      console.error(err); 
      toast.error(err?.response?.data?.message || 'Failed to delete crime'); 
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-gray-200">Crimes</h2>
        <button onClick={() => setShowForm(s => !s)} className="px-3 py-2 bg-slate-700 text-white rounded">{showForm ? 'Close' : '+ Add Crime'}</button>
      </div>

      {showForm && (
        <div className="border rounded p-4 mb-4">
          <input placeholder="Type" value={form.Type} onChange={e => setForm({...form, Type: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <input placeholder="Location" value={form.Location} onChange={e => setForm({...form, Location: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <textarea placeholder="Description (optional)" value={form.Description} onChange={e => setForm({...form, Description: e.target.value})} className="w-full p-2 border rounded mb-2" rows="3" />
          <div className="flex gap-2">
            {editingCrime ? (
              <>
                <button onClick={handleUpdate} className="px-3 py-1 bg-slate-700 text-white rounded">Save changes</button>
                <button onClick={() => { setShowForm(false); setEditingCrime(null); setForm({ Type: '', Location: '', Description: '' }); }} className="px-3 py-1 bg-gray-200 rounded">Cancel</button>
              </>
            ) : (
              <>
                <button onClick={handleAdd} className="px-3 py-1 bg-slate-700 text-white rounded">Save</button>
                <button onClick={() => setShowForm(false)} className="px-3 py-1 bg-gray-200 rounded">Cancel</button>
              </>
            )}
          </div>
        </div>
      )}

      <div>
        {loading ? (
          <div className="text-gray-600">Loading crimes...</div>
        ) : (
          <ul className="space-y-2">
            {items.map(c => (
              <li key={c.CrimeID} className="flex justify-between items-center p-2 border rounded bg-gray-50 dark:bg-gray-700">
                <div>
                  <div className="font-medium">{c.Type} — {c.Location}</div>
                  <div className="text-sm text-gray-500">{c.Date}</div>
                  {c.Description && <div className="text-xs text-gray-400 mt-1">{c.Description}</div>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(c)} className="text-sky-600">Edit</button>
                  <button onClick={() => handleDelete(c.CrimeID)} className="text-rose-600">Delete</button>
                </div>
              </li>
            ))}
            {items.length === 0 && <li className="text-gray-500">No crimes found.</li>}
          </ul>
        )}
      </div>

      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default Crimes;
