import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API = 'http://localhost:4000/api';

const Suspects = () => {
  const [suspects, setSuspects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ Name: '', Gender: 'Male', Age: '', Status: '' });
  const [editingSuspect, setEditingSuspect] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/suspects`);
      setSuspects(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load suspects');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleAdd = async () => {
    if (!form.Name || !form.Age) { toast.error('Name and Age required'); return; }
    try {
      await axios.post(`${API}/suspects`, form);
      toast.success('Suspect added');
      setForm({ Name: '', Gender: 'Male', Age: '', Status: '' });
      setShowForm(false);
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to add suspect'); }
  };

  const handleEdit = (suspect) => {
    setEditingSuspect(suspect);
    setForm({ Name: suspect.Name, Gender: suspect.Gender, Age: suspect.Age, Status: suspect.Status });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (!editingSuspect) return;
    try {
      await axios.put(`${API}/suspects/${editingSuspect.SuspectID}`, form);
      toast.success('Suspect updated');
      setEditingSuspect(null);
      setForm({ Name: '', Gender: 'Male', Age: '', Status: '' });
      setShowForm(false);
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to update suspect'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete suspect?')) return;
    try {
      await axios.delete(`${API}/suspects/${id}`);
      toast.success('Suspect deleted');
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to delete'); }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-gray-200">Suspects</h2>
        <button onClick={() => setShowForm(s => !s)} className="px-3 py-2 bg-slate-700 text-white rounded">{showForm ? 'Close' : '+ Add Suspect'}</button>
      </div>

      {showForm && (
        <div className="border rounded p-4 mb-4">
          <input aria-label="Suspect name" placeholder="Name" value={form.Name} onChange={e => setForm({...form, Name: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <div className="flex gap-2 mb-2">
            <select aria-label="Suspect gender" value={form.Gender} onChange={e => setForm({...form, Gender: e.target.value})} className="p-2 border rounded">
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
            <input aria-label="Suspect age" placeholder="Age" value={form.Age} onChange={e => setForm({...form, Age: e.target.value})} className="p-2 border rounded" />
          </div>
          <input aria-label="Suspect status" placeholder="Status" value={form.Status} onChange={e => setForm({...form, Status: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <div className="flex gap-2">
            {editingSuspect ? (
              <>
                <button onClick={handleUpdate} className="px-3 py-1 bg-slate-700 text-white rounded">Save changes</button>
                <button onClick={() => { setShowForm(false); setEditingSuspect(null); setForm({ Name: '', Gender: 'Male', Age: '', Status: '' }); }} className="px-3 py-1 bg-gray-200 rounded">Cancel</button>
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
          <div className="text-gray-600">Loading suspects...</div>
        ) : (
          <ul className="space-y-2">
            {suspects.map(s => (
              <li key={s.SuspectID} className="flex justify-between items-center p-2 border rounded bg-gray-50 dark:bg-gray-700">
                <div>
                  <div className="font-medium">{s.Name}</div>
                  <div className="text-sm text-gray-500">{s.Gender} — {s.Age} — {s.Status}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(s)} className="text-sky-600">Edit</button>
                  <button onClick={() => handleDelete(s.SuspectID)} className="text-rose-600">Delete</button>
                </div>
              </li>
            ))}
            {suspects.length === 0 && <li className="text-gray-500">No suspects found.</li>}
          </ul>
        )}
      </div>

      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default Suspects;
