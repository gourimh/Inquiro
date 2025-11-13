import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const API = 'http://localhost:4000/api';

const Victims = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ Name: '', Gender: '', Age: '', HouseNo: '', Street: '', City: '' });
  const [editingVictim, setEditingVictim] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/victims`);
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load victims');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleAdd = async () => {
    if (!form.Name || !form.Gender || !form.Age || !form.City) { 
      toast.error('Name, Gender, Age, City required'); 
      return; 
    }
    try {
      await axios.post(`${API}/victims`, form);
      toast.success('Victim added');
      setForm({ Name: '', Gender: '', Age: '', HouseNo: '', Street: '', City: '' });
      setShowForm(false);
      fetch();
    } catch (err) { 
      console.error(err); 
      const errorMsg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to add victim';
      toast.error(errorMsg); 
    }
  };

  const handleEdit = (victim) => {
    setEditingVictim(victim);
    setForm({ 
      Name: victim.Name || '', 
      Gender: victim.Gender || '', 
      Age: victim.Age || '', 
      HouseNo: victim.HouseNo || '', 
      Street: victim.Street || '', 
      City: victim.City || '' 
    });
    setShowForm(true);
  };

  const handleUpdate = async () => {
    if (!editingVictim) return;
    if (!form.Name || !form.Gender || !form.Age || !form.City) { 
      toast.error('Name, Gender, Age, City required'); 
      return; 
    }
    try {
      await axios.put(`${API}/victims/${editingVictim.VictimID}`, form);
      toast.success('Victim updated');
      setEditingVictim(null);
      setForm({ Name: '', Gender: '', Age: '', HouseNo: '', Street: '', City: '' });
      setShowForm(false);
      fetch();
    } catch (err) { 
      console.error(err); 
      const errorMsg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to update victim';
      toast.error(errorMsg); 
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete victim?')) return;
    try {
      await axios.delete(`${API}/victims/${id}`);
      toast.success('Victim deleted');
      fetch();
    } catch (err) { 
      console.error(err); 
      const errorMsg = err?.response?.data?.message || err?.response?.data?.error || 'Failed to delete victim';
      toast.error(errorMsg); 
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-gray-200">Victims</h2>
        <button onClick={() => setShowForm(s => !s)} className="px-3 py-2 bg-slate-700 text-white rounded">{showForm ? 'Close' : '+ Add Victim'}</button>
      </div>

      {showForm && (
        <div className="border rounded p-4 mb-4">
          <input placeholder="Name" value={form.Name} onChange={e => setForm({...form, Name: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <div className="flex gap-2 mb-2">
            <select value={form.Gender} onChange={e => setForm({...form, Gender: e.target.value})} className="p-2 border rounded">
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input placeholder="Age" type="number" value={form.Age} onChange={e => setForm({...form, Age: e.target.value})} className="p-2 border rounded" />
          </div>
          <input placeholder="House No (optional)" value={form.HouseNo} onChange={e => setForm({...form, HouseNo: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <input placeholder="Street (optional)" value={form.Street} onChange={e => setForm({...form, Street: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <input placeholder="City" value={form.City} onChange={e => setForm({...form, City: e.target.value})} className="w-full p-2 border rounded mb-2" />
          <div className="flex gap-2">
            {editingVictim ? (
              <>
                <button onClick={handleUpdate} className="px-3 py-1 bg-slate-700 text-white rounded">Save changes</button>
                <button onClick={() => { setShowForm(false); setEditingVictim(null); setForm({ Name: '', Gender: '', Age: '', HouseNo: '', Street: '', City: '' }); }} className="px-3 py-1 bg-gray-200 rounded">Cancel</button>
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
          <div className="text-gray-600">Loading victims...</div>
        ) : (
          <ul className="space-y-2">
            {items.map(v => (
              <li key={v.VictimID} className="flex justify-between items-center p-2 border rounded bg-gray-50 dark:bg-gray-700">
                <div>
                  <div className="font-medium">{v.Name} — {v.City}</div>
                  <div className="text-sm text-gray-500">{v.Gender}, Age {v.Age}</div>
                  {(v.HouseNo || v.Street) && <div className="text-xs text-gray-400">{v.HouseNo} {v.Street}</div>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleEdit(v)} className="text-sky-600">Edit</button>
                  <button onClick={() => handleDelete(v.VictimID)} className="text-rose-600">Delete</button>
                </div>
              </li>
            ))}
            {items.length === 0 && <li className="text-gray-500">No victims found.</li>}
          </ul>
        )}
      </div>

      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default Victims;
