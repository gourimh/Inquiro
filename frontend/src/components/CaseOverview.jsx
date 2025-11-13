// src/components/CaseOverview.jsx
import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const API_BASE = "http://localhost:4000/api";

const CaseOverview = () => {
  const [cases, setCases] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [crimes, setCrimes] = useState([]);
  const [victims, setVictims] = useState([]);
  const [suspects, setSuspects] = useState([]);
  const [loading, setLoading] = useState(true);
  // Search / filter state
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [filterLocation, setFilterLocation] = useState("");
  const [filterType, setFilterType] = useState("");

  // derived filtered list based on search/filters
  const filteredCases = useMemo(() => {
    const q = (search || "").toString().trim().toLowerCase();
    return cases.filter((c) => {
      if (filterStatus && c.Status !== filterStatus) return false;
      if (filterLocation && c.CrimeLocation !== filterLocation) return false;
      if (filterType && c.CrimeType !== filterType) return false;
      if (!q) return true;
      const hay = `${c.CaseID} ${c.Officer || ""} ${c.CrimeType || ""} ${c.CrimeLocation || ""} ${(c.Victims || []).join(" ")} ${(c.Suspects || []).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cases, search, filterStatus, filterLocation, filterType]);

  // Modal / form state
  const [showModal, setShowModal] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [formData, setFormData] = useState({
    CrimeID: "",
    OfficerID: "",
    Status: "",
    Verdict: "",
  });

  // Inline create states
  const [showNewOfficerForm, setShowNewOfficerForm] = useState(false);
  const [showNewCrimeForm, setShowNewCrimeForm] = useState(false);
  const [showNewVictimForm, setShowNewVictimForm] = useState(false);
  const [showNewSuspectForm, setShowNewSuspectForm] = useState(false);

  const [newOfficer, setNewOfficer] = useState({ Name: "", Rank: "", Station: "" });
  const [newCrime, setNewCrime] = useState({ Type: "", Location: "", Date: "" });
  const [newVictim, setNewVictim] = useState({ Name: "", Gender: "Female", Age: "", HouseNo: "", Street: "", City: "" });
  const [newSuspect, setNewSuspect] = useState({ Name: "", Gender: "Male", Age: "", Status: "" });

  // Selected victim and suspect IDs for this case (multi-select)
  const [selectedVictimIds, setSelectedVictimIds] = useState([]);
  const [selectedSuspectIds, setSelectedSuspectIds] = useState([]);

  // Fetch all required data
  const fetchAll = async () => {
    try {
      setLoading(true);
      const [casesRes, officersRes, crimesRes, victimsRes, suspectsRes] = await Promise.all([
        axios.get(`${API_BASE}/case-overview`),
        axios.get(`${API_BASE}/officers`),
        axios.get(`${API_BASE}/crimes`),
        axios.get(`${API_BASE}/victims`),
        axios.get(`${API_BASE}/suspects`),
      ]);
      setCases(casesRes.data);
      setOfficers(officersRes.data);
      setCrimes(crimesRes.data);
      setVictims(victimsRes.data);
      setSuspects(suspectsRes.data);
    } catch (err) {
      console.error("Error loading data", err);
      toast.error("Failed to load data from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openModal = (caseItem = null) => {
    setShowNewOfficerForm(false);
    setShowNewCrimeForm(false);
    setShowNewVictimForm(false);
    setShowNewSuspectForm(false);

    if (caseItem) {
      // editing: populate fields and selected victims/suspects
      setEditingCase(caseItem);
      setFormData({
        CrimeID: caseItem.CrimeID || "",
        OfficerID: caseItem.OfficerID || "",
        Status: caseItem.Status || "",
        Verdict: caseItem.Verdict || "",
      });
      setSelectedVictimIds((caseItem.Victims || []).map((v) => findVictimIdByName(v)));
      setSelectedSuspectIds((caseItem.Suspects || []).map((s) => findSuspectIdByName(s)));
    } else {
      setEditingCase(null);
      setFormData({ CrimeID: "", OfficerID: "", Status: "", Verdict: "" });
      setSelectedVictimIds([]);
      setSelectedSuspectIds([]);
    }
    setShowModal(true);
  };

  // helper to find ID by name from lists (used when caseOverview returns names)
  const findVictimIdByName = (name) => {
    const v = victims.find((x) => x.Name === name);
    return v ? v.VictimID : null;
  };
  const findSuspectIdByName = (name) => {
    const s = suspects.find((x) => x.Name === name);
    return s ? s.SuspectID : null;
  };

  // Inline create handlers (Officer / Crime / Victim / Suspect)
  const handleAddOfficer = async () => {
    if (!newOfficer.Name || !newOfficer.Rank) {
      toast.error("Fill Name and Rank for officer.");
      return;
    }
    try {
      const res = await axios.post(`${API_BASE}/officers`, newOfficer);
      toast.success("Officer added.");
      setShowNewOfficerForm(false);
      setNewOfficer({ Name: "", Rank: "", Station: "" });
      const updated = await axios.get(`${API_BASE}/officers`);
      setOfficers(updated.data);
      setFormData({ ...formData, OfficerID: res.data.insertId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to add officer.");
    }
  };

  const handleAddCrime = async () => {
    if (!newCrime.Type || !newCrime.Location) {
      toast.error("Fill Type and Location for crime.");
      return;
    }
    try {
      const payload = { ...newCrime };
      const res = await axios.post(`${API_BASE}/crimes`, payload);
      toast.success("Crime added.");
      setShowNewCrimeForm(false);
      setNewCrime({ Type: "", Location: "", Date: "" });
      const updated = await axios.get(`${API_BASE}/crimes`);
      setCrimes(updated.data);
      setFormData({ ...formData, CrimeID: res.data.insertId });
    } catch (err) {
      console.error(err);
      toast.error("Failed to add crime.");
    }
  };

  const handleAddVictim = async () => {
    if (!newVictim.Name || !newVictim.Gender || !newVictim.Age || !newVictim.City) {
      toast.error("Fill Name, Gender, Age, City for victim.");
      return;
    }
    try {
      const res = await axios.post(`${API_BASE}/victims`, newVictim);
      toast.success("Victim added.");
      setShowNewVictimForm(false);
      setNewVictim({ Name: "", Gender: "Female", Age: "", HouseNo: "", Street: "", City: "" });
      const updated = await axios.get(`${API_BASE}/victims`);
      setVictims(updated.data);
      // automatically select new victim
      setSelectedVictimIds((prev) => [...prev, res.data.VictimID || res.data.insertId]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add victim.");
    }
  };

  const handleAddSuspect = async () => {
    if (!newSuspect.Name || !newSuspect.Gender || !newSuspect.Age) {
      toast.error("Fill Name, Gender, Age for suspect.");
      return;
    }
    try {
      const res = await axios.post(`${API_BASE}/suspects`, newSuspect);
      toast.success("Suspect added.");
      setShowNewSuspectForm(false);
      setNewSuspect({ Name: "", Gender: "Male", Age: "", Status: "" });
      const updated = await axios.get(`${API_BASE}/suspects`);
      setSuspects(updated.data);
      setSelectedSuspectIds((prev) => [...prev, res.data.SuspectID || res.data.insertId]);
    } catch (err) {
      console.error(err);
      toast.error("Failed to add suspect.");
    }
  };

  // Checkbox handlers for victims & suspects
  const toggleVictimSelection = (id) => {
    setSelectedVictimIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };
  const toggleSuspectSelection = (id) => {
    setSelectedSuspectIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  // Remove all mappings for a case (helper) - used when updating to replace mappings
  const removeAllMappingsForCase = async (caseId) => {
    try {
      // remove victims
      const existingCase = cases.find((c) => c.CaseID === caseId);
      const existingVictimNames = existingCase?.Victims || [];
      for (const name of existingVictimNames) {
        const v = victims.find((x) => x.Name === name);
        if (v) {
          await axios.delete(`${API_BASE}/case-victims`, { data: { CaseID: caseId, VictimID: v.VictimID } });
        }
      }
      // remove suspects
      const existingSuspectNames = existingCase?.Suspects || [];
      for (const name of existingSuspectNames) {
        const s = suspects.find((x) => x.Name === name);
        if (s) {
          await axios.delete(`${API_BASE}/case-suspects`, { data: { CaseID: caseId, SuspectID: s.SuspectID } });
        }
      }
    } catch (err) {
      console.error("Failed to remove existing mappings", err);
      // do not abort entire flow; we will try to continue
    }
  };

  // Assign victims/suspects to case
  const assignMappings = async (caseId) => {
    try {
      for (const vid of selectedVictimIds.filter(Boolean)) {
        await axios.post(`${API_BASE}/case-victims`, { CaseID: caseId, VictimID: vid });
      }
      for (const sid of selectedSuspectIds.filter(Boolean)) {
        await axios.post(`${API_BASE}/case-suspects`, { CaseID: caseId, SuspectID: sid });
      }
    } catch (err) {
      console.error("Failed to assign mappings", err);
      toast.error("Failed to assign victims/suspects. Partial success possible.");
    }
  };

  // Save case (create or update) and handle mappings
  const handleSave = async () => {
    if (!formData.CrimeID || !formData.OfficerID) {
      toast.error("Please select Officer and Crime.");
      return;
    }

    try {
      if (editingCase) {
        // update case then replace mappings
        await axios.put(`${API_BASE}/cases/${editingCase.CaseID}`, formData);
        // remove existing mappings then add
        await removeAllMappingsForCase(editingCase.CaseID);
        await assignMappings(editingCase.CaseID);
        toast.success("Case updated successfully.");
      } else {
        // create new case, get insertId then assign mappings
        const res = await axios.post(`${API_BASE}/cases`, formData);
        const newCaseId = res.data.insertId || res.data.insertId;
        if (!newCaseId) {
          toast.error("Could not create case (no insertId returned).");
          return;
        }
        await assignMappings(newCaseId);
        toast.success("Case created successfully.");
      }
      setShowModal(false);
      fetchAll();
    } catch (err) {
      console.error("Error saving case:", err);
      toast.error("Failed to save case.");
    }
  };

  const handleDeleteCase = async (caseId) => {
    if (!window.confirm("Are you sure you want to delete this case?")) return;
    try {
      // delete case mappings first (best-effort)
      await removeAllMappingsForCase(caseId);
      await axios.delete(`${API_BASE}/cases/${caseId}`);
      toast.success("Case deleted.");
      fetchAll();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete case.");
    }
  };

  // UI: loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-48">
        <div className="animate-spin rounded-full h-10 w-10 border-t-4 border-slate-700" />
        <p className="ml-3 text-gray-600 dark:text-gray-300 font-medium">Loading cases...</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <h2 className="text-lg font-semibold text-slate-800 dark:text-gray-100 border-b pb-2">Case Overview</h2>
        <div className="flex items-center gap-3">
          <button
            onClick={() => openModal()}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition"
          >
            + Add Case
          </button>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="mb-4 grid grid-cols-1 sm:grid-cols-4 gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ID, officer, crime, location..."
          className="p-2 border rounded w-full"
          aria-label="Search cases"
        />
        <select className="p-2 border rounded w-full" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {[...new Set(cases.map((c) => c.Status).filter(Boolean))].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select className="p-2 border rounded w-full" value={filterLocation} onChange={(e) => setFilterLocation(e.target.value)}>
          <option value="">All Locations</option>
          {[...new Set(cases.map((c) => c.CrimeLocation).filter(Boolean))].map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <select className="p-2 border rounded w-full" value={filterType} onChange={(e) => setFilterType(e.target.value)}>
          <option value="">All Types</option>
          {[...new Set(cases.map((c) => c.CrimeType).filter(Boolean))].map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        {/* Desktop / tablet table */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead>
              <tr className="bg-slate-800 text-white">
                <th className="p-3 text-left">Case ID</th>
                <th className="p-3 text-left">Status</th>
                <th className="p-3 text-left">Verdict</th>
                <th className="p-3 text-left">Officer</th>
                <th className="p-3 text-left">Crime</th>
                <th className="p-3 text-left">Location</th>
                <th className="p-3 text-left">Victims</th>
                <th className="p-3 text-left">Suspects</th>
                <th className="p-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {/** compute filtered list **/}
              {filteredCases.map((c) => (
                <tr key={c.CaseID} className="border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                  <td className="p-3">{c.CaseID}</td>
                  <td className="p-3">{c.Status}</td>
                  <td className="p-3">{c.Verdict || "Pending"}</td>
                  <td className="p-3">{c.Officer} ({c.OfficerRank})</td>
                  <td className="p-3">{c.CrimeType}</td>
                  <td className="p-3">{c.CrimeLocation}</td>
                  <td className="p-3">{(c.Victims && c.Victims.join(", ")) || "—"}</td>
                  <td className="p-3">{(c.Suspects && c.Suspects.join(", ")) || "—"}</td>
                  <td className="p-3">
                    <button onClick={() => openModal(c)} className="text-sky-600 hover:text-sky-500 mr-3">Edit</button>
                    <button onClick={() => handleDeleteCase(c.CaseID)} className="text-rose-600 hover:text-rose-500">Delete</button>
                  </td>
                </tr>
              ))}

              {filteredCases.length === 0 && (
                <tr>
                  <td colSpan="9" className="text-center p-4 text-gray-500 dark:text-gray-400">No cases found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile: card list */}
        <div className="sm:hidden space-y-3">
          {filteredCases.map((c) => (
            <div key={c.CaseID} className="border rounded p-3 bg-gray-50 dark:bg-gray-800">
              <div className="flex justify-between items-start">
                <div>
                  <div className="text-sm text-slate-700 dark:text-gray-200 font-medium">Case #{c.CaseID} • <span className="text-xs text-gray-500">{c.CrimeType}</span></div>
                  <div className="text-xs text-gray-500">{c.CrimeLocation}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold text-slate-800 dark:text-gray-100">{c.Status}</div>
                  <div className="text-xs text-gray-400">{c.Verdict || 'Pending'}</div>
                </div>
              </div>
              <div className="mt-2 text-xs text-gray-600 dark:text-gray-300">Officer: {c.Officer} ({c.OfficerRank})</div>
              <div className="mt-3 flex gap-3">
                <button onClick={() => openModal(c)} className="px-3 py-1 bg-slate-700 text-white rounded text-sm">Edit</button>
                <button onClick={() => handleDeleteCase(c.CaseID)} className="px-3 py-1 bg-rose-600 text-white rounded text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 flex justify-center items-start pt-20 bg-black bg-opacity-40 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg w-full max-w-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{editingCase ? "Edit Case" : "Add New Case"}</h3>
              <button onClick={() => setShowModal(false)} className="text-sm text-gray-500 hover:text-gray-700">Close</button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1">Officer</label>
                {!showNewOfficerForm ? (
                  <>
                    <select
                      value={formData.OfficerID}
                      onChange={(e) => setFormData({ ...formData, OfficerID: e.target.value })}
                      className="w-full p-2 border rounded"
                    >
                      <option value="">Select Officer</option>
                      {officers.map((o) => (
                        <option key={o.OfficerID} value={o.OfficerID}>{o.Name} ({o.Rank})</option>
                      ))}
                      <option value="add-new">➕ Add New Officer</option>
                    </select>
                    {formData.OfficerID === "add-new" && setShowNewOfficerForm(true)}
                  </>
                ) : (
                  <div className="space-y-2">
                    <input placeholder="Name" value={newOfficer.Name} onChange={(e) => setNewOfficer({ ...newOfficer, Name: e.target.value })} className="w-full p-2 border rounded" />
                    <input placeholder="Rank" value={newOfficer.Rank} onChange={(e) => setNewOfficer({ ...newOfficer, Rank: e.target.value })} className="w-full p-2 border rounded" />
                    <input placeholder="Station" value={newOfficer.Station} onChange={(e) => setNewOfficer({ ...newOfficer, Station: e.target.value })} className="w-full p-2 border rounded" />
                    <div className="flex gap-2">
                      <button onClick={handleAddOfficer} className="px-3 py-1 bg-indigo-600 text-white rounded">Save Officer</button>
                      <button onClick={() => { setShowNewOfficerForm(false); setNewOfficer({ Name: "", Rank: "", Station: "" }); }} className="px-3 py-1 bg-gray-300 rounded">Cancel</button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm mb-1">Crime</label>
                {!showNewCrimeForm ? (
                  <>
                    <select value={formData.CrimeID} onChange={(e) => setFormData({ ...formData, CrimeID: e.target.value })} className="w-full p-2 border rounded">
                      <option value="">Select Crime</option>
                      {crimes.map((c) => <option key={c.CrimeID} value={c.CrimeID}>{c.Type} ({c.Location})</option>)}
                      <option value="add-new">➕ Add New Crime</option>
                    </select>
                    {formData.CrimeID === "add-new" && setShowNewCrimeForm(true)}
                  </>
                ) : (
                  <div className="space-y-2">
                    <input placeholder="Type" value={newCrime.Type} onChange={(e) => setNewCrime({ ...newCrime, Type: e.target.value })} className="w-full p-2 border rounded" />
                    <input placeholder="Location" value={newCrime.Location} onChange={(e) => setNewCrime({ ...newCrime, Location: e.target.value })} className="w-full p-2 border rounded" />
                    <div className="flex gap-2">
                      <button onClick={handleAddCrime} className="px-3 py-1 bg-indigo-600 text-white rounded">Save Crime</button>
                      <button onClick={() => { setShowNewCrimeForm(false); setNewCrime({ Type: "", Location: "" }); }} className="px-3 py-1 bg-gray-300 rounded">Cancel</button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm mb-1">Status</label>
                <input value={formData.Status} onChange={(e) => setFormData({ ...formData, Status: e.target.value })} className="w-full p-2 border rounded" placeholder="Open / Closed" />
              </div>

              <div>
                <label className="block text-sm mb-1">Verdict</label>
                <input value={formData.Verdict} onChange={(e) => setFormData({ ...formData, Verdict: e.target.value })} className="w-full p-2 border rounded" placeholder="Guilty / Not Guilty / Pending" />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="font-medium">Victims</label>
                  <button onClick={() => setShowNewVictimForm((s) => !s)} className="text-sm text-indigo-600">+ Add Victim</button>
                </div>

                {showNewVictimForm && (
                  <div className="border p-3 mb-3 rounded">
                    <input placeholder="Name" value={newVictim.Name} onChange={(e) => setNewVictim({ ...newVictim, Name: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <div className="flex gap-2 mb-2">
                      <select value={newVictim.Gender} onChange={(e) => setNewVictim({ ...newVictim, Gender: e.target.value })} className="p-2 border rounded">
                        <option>Female</option>
                        <option>Male</option>
                        <option>Other</option>
                      </select>
                      <input placeholder="Age" value={newVictim.Age} onChange={(e) => setNewVictim({ ...newVictim, Age: e.target.value })} className="p-2 border rounded" />
                    </div>
                    <input placeholder="HouseNo" value={newVictim.HouseNo} onChange={(e) => setNewVictim({ ...newVictim, HouseNo: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <input placeholder="Street" value={newVictim.Street} onChange={(e) => setNewVictim({ ...newVictim, Street: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <input placeholder="City" value={newVictim.City} onChange={(e) => setNewVictim({ ...newVictim, City: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <div className="flex gap-2">
                      <button onClick={handleAddVictim} className="px-3 py-1 bg-indigo-600 text-white rounded">Save Victim</button>
                      <button onClick={() => setShowNewVictimForm(false)} className="px-3 py-1 bg-gray-300 rounded">Cancel</button>
                    </div>
                  </div>
                )}

                <div className="max-h-40 overflow-y-auto border rounded p-2">
                  {victims.map((v) => (
                    <label key={v.VictimID} className="block text-sm mb-1">
                      <input
                        type="checkbox"
                        checked={selectedVictimIds.includes(v.VictimID)}
                        onChange={() => toggleVictimSelection(v.VictimID)}
                        className="mr-2"
                      />
                      {v.Name} ({v.City})
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="font-medium">Suspects</label>
                  <button onClick={() => setShowNewSuspectForm((s) => !s)} className="text-sm text-indigo-600">+ Add Suspect</button>
                </div>

                {showNewSuspectForm && (
                  <div className="border p-3 mb-3 rounded">
                    <input placeholder="Name" value={newSuspect.Name} onChange={(e) => setNewSuspect({ ...newSuspect, Name: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <div className="flex gap-2 mb-2">
                      <select value={newSuspect.Gender} onChange={(e) => setNewSuspect({ ...newSuspect, Gender: e.target.value })} className="p-2 border rounded">
                        <option>Male</option>
                        <option>Female</option>
                        <option>Other</option>
                      </select>
                      <input placeholder="Age" value={newSuspect.Age} onChange={(e) => setNewSuspect({ ...newSuspect, Age: e.target.value })} className="p-2 border rounded" />
                    </div>
                    <input placeholder="Status" value={newSuspect.Status} onChange={(e) => setNewSuspect({ ...newSuspect, Status: e.target.value })} className="w-full p-2 mb-2 border rounded" />
                    <div className="flex gap-2">
                      <button onClick={handleAddSuspect} className="px-3 py-1 bg-indigo-600 text-white rounded">Save Suspect</button>
                      <button onClick={() => setShowNewSuspectForm(false)} className="px-3 py-1 bg-gray-300 rounded">Cancel</button>
                    </div>
                  </div>
                )}

                <div className="max-h-40 overflow-y-auto border rounded p-2">
                  {suspects.map((s) => (
                    <label key={s.SuspectID} className="block text-sm mb-1">
                      <input
                        type="checkbox"
                        checked={selectedSuspectIds.includes(s.SuspectID)}
                        onChange={() => toggleSuspectSelection(s.SuspectID)}
                        className="mr-2"
                      />
                      {s.Name} ({s.Status})
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-400">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-500">Save</button>
            </div>
          </div>
        </div>
      )}

      <ToastContainer position="bottom-right" />
    </div>
  );
};

export default CaseOverview;
