// src/pages/IncidentsPage.jsx
import React, { useState } from "react";
import { useStore } from "../store/TouristStore";
import { incidentApi } from "../services/api";
import { Badge, Skeleton } from "../components/Shared";

const SEVERITY_COLORS = {
  critical: "bg-red-100 text-red-700 border-red-200",
  high:     "bg-orange-100 text-orange-700 border-orange-200",
  medium:   "bg-amber-100 text-amber-700 border-amber-200",
  low:      "bg-blue-100 text-blue-700 border-blue-200",
};

const STATUS_COLORS = {
  Open:        "bg-red-100 text-red-700",
  "In Progress":"bg-amber-100 text-amber-700",
  Resolved:    "bg-emerald-100 text-emerald-700",
  Closed:      "bg-slate-100 text-slate-600",
};

function IncidentForm({ tourists, onClose, onCreated }) {
  const [form, setForm] = useState({ title:"", description:"", type:"Other", touristId:"", touristName:"", location:"", severity:"medium" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handle = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  const submit = async e => {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => v && fd.append(k,v));
      const { data } = await incidentApi.create(fd);
      onCreated(data.data);
      onClose();
    } catch(err) {
      setError(err.response?.data?.error || "Failed to create report");
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(15,23,42,0.7)",backdropFilter:"blur(6px)"}} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col" onClick={e=>e.stopPropagation()}>
        <div className="bg-gradient-to-r from-orange-600 to-red-600 p-5 flex items-center justify-between">
          <div>
            <h2 className="text-white font-black text-lg">New Incident Report</h2>
            <p className="text-orange-200 text-xs mt-0.5">Filed directly to MongoDB</p>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white text-2xl leading-none">×</button>
        </div>
        <div className="overflow-y-auto flex-1 p-5">
          {error && <div className="mb-4 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">⚠️ {error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Title *</label>
              <input name="title" value={form.title} onChange={handle} required placeholder="Brief incident title"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Type *</label>
                <select name="type" value={form.type} onChange={handle}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                  {["Theft","Medical","Missing Person","Accident","Natural Disaster","Other"].map(t=>(
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Severity</label>
                <select name="severity" value={form.severity} onChange={handle}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                  {["critical","high","medium","low"].map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Location *</label>
              <input name="location" value={form.location} onChange={handle} required placeholder="Where did it occur?"
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400" />
            </div>
            <div>
              <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Tourist Involved</label>
              <select name="touristId" value={form.touristId} onChange={e => {
                const t = tourists.find(x=>x._id===e.target.value);
                setForm(p=>({...p,touristId:e.target.value,touristName:t?.fullName||""}));
              }} className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400">
                <option value="">— Select tourist (optional) —</option>
                {tourists.map(t=><option key={t._id} value={t._id}>{t.fullName} ({t.touristId})</option>)}
              </select>
            </div>
            <div>
              <label className="text-slate-600 text-xs font-bold uppercase tracking-wider block mb-1.5">Description *</label>
              <textarea name="description" value={form.description} onChange={handle} required rows={3}
                placeholder="Detailed description of the incident..."
                className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold py-3 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Submitting...</> : "📋 Submit Report"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function IncidentsPage() {
  const { incidents, tourists, addIncident, updateIncident, deleteIncident } = useStore();
  const [showForm,   setShowForm]   = useState(false);
  const [filter,     setFilter]     = useState("all");
  const [updating,   setUpdating]   = useState(null);

  const filtered = filter === "all" ? incidents : incidents.filter(r => r.status === filter || r.severity === filter);

  const handleStatusChange = async (id, newStatus) => {
    setUpdating(id);
    try {
      const { data } = await incidentApi.update(id, { status: newStatus });
      updateIncident(id, { status: newStatus, resolvedAt: data.data?.resolvedAt });
    } catch(err) { console.error(err); }
    finally { setUpdating(null); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this incident report?")) return;
    try {
      await incidentApi.delete(id);
      deleteIncident(id);
    } catch(err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      {showForm && <IncidentForm tourists={tourists} onClose={()=>setShowForm(false)} onCreated={r=>{ addIncident(r); setShowForm(false); }} />}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="text-orange-600 font-bold text-sm uppercase tracking-widest">Incident Management</span>
            <h1 className="text-3xl font-black text-slate-900 mt-2">Incident Reports</h1>
            <p className="text-slate-500 mt-1">{incidents.length} total reports · stored in MongoDB</p>
          </div>
          <button onClick={()=>setShowForm(true)}
            className="bg-gradient-to-r from-orange-500 to-red-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg hover:opacity-90 transition-opacity flex items-center gap-2">
            + New Report
          </button>
        </div>

        {/* Summary strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            {label:"Open",       count:incidents.filter(r=>r.status==="Open").length,        color:"bg-red-500"},
            {label:"In Progress",count:incidents.filter(r=>r.status==="In Progress").length, color:"bg-amber-500"},
            {label:"Resolved",   count:incidents.filter(r=>r.status==="Resolved").length,    color:"bg-emerald-500"},
            {label:"Total",      count:incidents.length,                                      color:"bg-blue-600"},
          ].map(s=>(
            <div key={s.label} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm text-center">
              <div className={`text-2xl font-black text-white w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${s.color}`}>{s.count}</div>
              <p className="text-sm font-bold text-slate-600">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[["all","All"],["Open","Open"],["In Progress","In Progress"],["Resolved","Resolved"],["critical","Critical"],["high","High"],["medium","Medium"]].map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${filter===v?"bg-blue-600 text-white border-blue-600":"bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}>
              {l}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          {filtered.length === 0 ? (
            <div className="text-center py-16 text-slate-400">
              <div className="text-5xl mb-3">📋</div>
              <p className="font-bold">No reports found</p>
              <button onClick={()=>setShowForm(true)} className="mt-4 bg-orange-500 text-white font-bold px-6 py-2 rounded-xl text-sm hover:bg-orange-600 transition-colors">+ New Report</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-widest">
                    {["Report ID","Title","Type","Tourist","Location","Severity","Status","Date","Actions"].map(h=>(
                      <th key={h} className="text-left px-4 py-3.5 whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r,i)=>(
                    <tr key={r._id} className={`border-t border-slate-100 hover:bg-slate-50 transition-colors ${i%2===0?"":"bg-slate-50/30"}`}>
                      <td className="px-4 py-4 font-mono text-xs text-orange-600 font-bold">{r.reportId}</td>
                      <td className="px-4 py-4 font-semibold text-sm text-slate-900 max-w-[160px]">
                        <span className="truncate block">{r.title}</span>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-500">{r.type}</td>
                      <td className="px-4 py-4 text-sm text-slate-600 whitespace-nowrap">{r.touristName || "—"}</td>
                      <td className="px-4 py-4 text-sm text-slate-500 max-w-[140px]"><span className="truncate block">{r.location}</span></td>
                      <td className="px-4 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${SEVERITY_COLORS[r.severity]||""}`}>
                          {r.severity}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <select value={r.status}
                          onChange={e=>handleStatusChange(r._id,e.target.value)}
                          disabled={updating===r._id}
                          className={`text-xs font-bold px-2.5 py-1.5 rounded-lg border-0 cursor-pointer ${STATUS_COLORS[r.status]||""}`}>
                          {["Open","In Progress","Resolved","Closed"].map(s=><option key={s} value={s}>{s}</option>)}
                        </select>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-4">
                        <button onClick={()=>handleDelete(r._id)} className="text-red-400 hover:text-red-600 text-xs font-bold hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
