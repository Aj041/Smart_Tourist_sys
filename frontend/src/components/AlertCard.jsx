import React, { useState } from "react";
import { alertApi } from "../services/api";
import { useStore } from "../store/TouristStore";

const SEV = {
  critical:{ bg:"bg-red-50",    border:"border-red-300",    badge:"bg-red-600 text-white",    dot:"bg-red-500",    icon:"🚨" },
  high:    { bg:"bg-orange-50", border:"border-orange-300", badge:"bg-orange-500 text-white", dot:"bg-orange-500", icon:"⚠️" },
  medium:  { bg:"bg-amber-50",  border:"border-amber-300",  badge:"bg-amber-500 text-white",  dot:"bg-amber-500",  icon:"🔔" },
  low:     { bg:"bg-blue-50",   border:"border-blue-200",   badge:"bg-blue-500 text-white",   dot:"bg-blue-400",   icon:"ℹ️" },
};

export default function AlertCard({ alert }) {
  const { resolveAlert, assignAlert, deleteAlert } = useStore();
  const [expanded,  setExpanded]  = useState(false);
  const [loading,   setLoading]   = useState(null);
  const [resolving, setResolving] = useState(false);
  const [assigned,  setAssigned]  = useState(alert.status === "Dispatched");

  const c = SEV[alert.severity] || SEV.low;
  const id = alert._id || alert.alertId;
  const time = alert.createdAt
    ? new Date(alert.createdAt).toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})
    : alert.time || "—";

  const handleResolve = async () => {
    setLoading("resolve"); setResolving(true);
    try { await alertApi.resolve(id); } catch { /* offline ok */ }
    setTimeout(() => resolveAlert(id), 380);
  };

  const handleAssign = async () => {
    setLoading("assign");
    try { await alertApi.assign(id, "Rapid Response Unit Alpha"); } catch { /* offline ok */ }
    assignAlert(id); setAssigned(true); setLoading(null);
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this alert permanently?")) return;
    try { await alertApi.delete(id); } catch { /* offline ok */ }
    deleteAlert(id);
  };

  return (
    <div
      className={`rounded-2xl border-2 ${c.bg} ${c.border} overflow-hidden`}
      style={{ transition:"all 0.35s ease", opacity: resolving ? 0 : 1, transform: resolving ? "scale(0.97) translateY(-4px)" : "none" }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1">
            <div className="flex-shrink-0 w-11 h-11 bg-white rounded-xl flex items-center justify-center text-xl shadow-sm">{c.icon}</div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className={`text-xs font-black px-2.5 py-1 rounded-full ${c.badge}`}>{alert.type?.toUpperCase()}</span>
                <span className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${c.dot}`} />{alert.severity?.toUpperCase()} SEVERITY
                </span>
                {assigned && <span className="text-xs bg-blue-100 border border-blue-200 text-blue-700 font-semibold px-2 py-0.5 rounded-full">🚔 Dispatched</span>}
              </div>
              <h3 className="font-black text-slate-900">{alert.touristName || alert.tourist}</h3>
              <div className="flex flex-wrap gap-4 mt-1.5">
                <span className="text-xs text-slate-500">🕐 {time}</span>
                <span className="text-xs text-slate-500">📍 {alert.location}</span>
              </div>

              {expanded && (
                <div className="mt-3 p-3 bg-white/70 rounded-xl border border-white">
                  <p className="text-sm text-slate-700 mb-3">{alert.description || alert.desc}</p>
                  {alert.alertId && <p className="text-xs text-slate-400 font-mono mb-3">ID: {alert.alertId}</p>}
                  <div className="flex flex-wrap gap-2">
                    <button onClick={handleAssign} disabled={loading==="assign"||assigned}
                      className="bg-blue-600 disabled:opacity-40 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors">
                      {loading==="assign"?"⏳ Assigning...": assigned?"✓ Assigned":"🚔 Assign Unit"}
                    </button>
                    <button onClick={handleResolve} disabled={loading==="resolve"}
                      className="bg-emerald-600 disabled:opacity-40 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition-colors flex items-center gap-1">
                      {loading==="resolve"?<><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Resolving...</>:"✅ Mark Resolved"}
                    </button>
                    <button className="bg-slate-200 text-slate-700 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-slate-300 transition-colors">
                      📞 Contact
                    </button>
                    <button onClick={handleDelete} className="bg-red-100 text-red-600 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-red-200 transition-colors">
                      🗑 Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <button onClick={()=>setExpanded(!expanded)}
            className="bg-white border border-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors flex-shrink-0 shadow-sm">
            {expanded?"Collapse":"View Details"}
          </button>
        </div>
      </div>
    </div>
  );
}
