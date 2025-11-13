import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API = 'http://localhost:4000/api';

const Officers = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ Name: '', Rank: '', Station: '' });
  const [editingOfficer, setEditingOfficer] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/officers`);
      setOfficers(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load officers');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleAdd = async () => {
    if (!form.Name || !form.Rank) { toast.error('Name and Rank required'); return; }
    try {
      await axios.post(`${API}/officers`, form);
      toast.success('Officer added');
      setForm({ Name: '', Rank: '', Station: '' });
      setShowForm(false);
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to add officer'); }
  };

  const handleEdit = (officer) => {
    setEditingOfficer(officer);
    setForm({ Name: officer.Name, Rank: officer.Rank, Station: officer.Station });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (!editingOfficer) return;
    try {
      await axios.put(`${API}/officers/${editingOfficer.OfficerID}`, form);
      toast.success('Officer updated');
      setEditingOfficer(null);
      setForm({ Name: '', Rank: '', Station: '' });
      setShowForm(false);
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to update officer'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete officer?')) return;
    try {
      await axios.delete(`${API}/officers/${id}`);
      toast.success('Officer deleted');
      fetch();
    } catch (err) { console.error(err); toast.error('Failed to delete'); }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-gray-200">Officers</h2>
        <button onClick={() => setShowForm(s => !s)} className="px-3 py-2 bg-slate-700 text-white rounded">{showForm ? 'Close' : '+ Add Officer'}</button>
      </div>

      {showForm && (
        <div className="border rounded p-4 mb-4">
          <input aria-label="Officer name" placeholder="Name" value={form.Name} onChange={e => setForm({...form, Name: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <input aria-label="Officer rank" placeholder="Rank" value={form.Rank} onChange={e => setForm({...form, Rank: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <input aria-label="Officer station" placeholder="Station" value={form.Station} onChange={e => setForm({...form, Station: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <div className="flex gap-2">
            {editingOfficer ? (
              <>
                <button onClick={handleUpdate} className="px-3 py-1 bg-slate-700 text-white rounded">Save changes</button>
                <button onClick={() => { setShowForm(false); setEditingOfficer(null); setForm({ Name: '', Rank: '', Station: '' }); }} className="px-3 py-1 bg-gray-200 rounded">Cancel</button>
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
          <div className="text-gray-600">Loading officers...</div>
        ) : (
          <ul className="space-y-2">
            {officers.map(o => (
              <li key={o.OfficerID} className="flex justify-between items-center p-2 border rounded bg-gray-50 dark:bg-gray-700">
                <div>
                  <div className="font-medium">{o.Name}</div>
                  <div className="text-sm text-gray-500">{o.Rank} — {o.Station}</div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(o)} className="text-sky-600">Edit</button>
                  <button onClick={() => handleDelete(o.OfficerID)} className="text-rose-600">Delete</button>
                </div>
              </li>
            ))}
            {officers.length === 0 && <li className="text-gray-500">No officers found.</li>}
          </ul>
        )}
      </div>

      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default Officers;
