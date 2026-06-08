import React from "react";
import { Badge, ScoreBar } from "./Shared";

export default function TouristModal({ tourist, onClose, onDelete, onStatusChange }) {
  if (!tourist) return null;
  const initials = (tourist.fullName||"").split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
  const statusGrad = { Safe:"from-emerald-400 to-emerald-600", Caution:"from-amber-400 to-amber-600", "High Risk":"from-red-400 to-red-600", Missing:"from-purple-400 to-purple-600" }[tourist.status]||"from-blue-400 to-blue-600";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(15,23,42,0.75)",backdropFilter:"blur(6px)"}} onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden" style={{animation:"modalIn 0.2s ease"}} onClick={e=>e.stopPropagation()}>
        <style>{`@keyframes modalIn{from{opacity:0;transform:scale(0.95) translateY(10px)}to{opacity:1;transform:scale(1) translateY(0)}}`}</style>

        {/* Header */}
        <div className="bg-gradient-to-br from-blue-900 to-blue-700 p-6 pb-12 relative flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 bg-white/20 hover:bg-white/30 rounded-lg flex items-center justify-center text-white text-xl leading-none font-bold transition-colors">×</button>
          <span className="inline-block bg-blue-800/60 border border-blue-600/50 text-blue-200 text-xs font-bold px-3 py-1 rounded-full mb-3">🛡️ Digital Tourist ID</span>
          <h2 className="text-white font-black text-2xl">{tourist.fullName}</h2>
          <p className="text-blue-200 text-sm mt-1">{tourist.nationality} · {tourist.touristId}</p>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1">
          <div className="px-6 pb-6">
            {/* Avatar + score overlap */}
            <div className="flex items-end gap-4 -mt-10 mb-5">
              <div className={`w-20 h-20 bg-gradient-to-br ${statusGrad} rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-xl border-4 border-white flex-shrink-0`}>{initials}</div>
              <div className="mb-2 flex-1">
                <Badge status={tourist.status||"Safe"}/>
                <div className="mt-2 w-44">
                  <p className="text-xs text-slate-400 mb-1 font-semibold">Safety Score</p>
                  <ScoreBar score={tourist.safetyScore??100}/>
                </div>
              </div>
            </div>

            {/* Tourist ID highlight */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-xl flex-shrink-0">🪪</div>
              <div>
                <p className="text-blue-500 text-xs font-bold uppercase tracking-wider">Blockchain Tourist ID</p>
                <p className="text-blue-900 font-black text-xl font-mono tracking-widest">{tourist.touristId}</p>
              </div>
            </div>

            {/* Info grid */}
            <div className="grid grid-cols-2 gap-3 mb-3">
              {[
                {label:"Passport/Aadhaar", value:tourist.passport,       mono:true,  icon:"📄"},
                {label:"Nationality",      value:tourist.nationality,    mono:false, icon:"🌍"},
                {label:"Trip Start",       value:tourist.startDate?new Date(tourist.startDate).toLocaleDateString("en-IN"):null, icon:"📅"},
                {label:"Trip End",         value:tourist.endDate?new Date(tourist.endDate).toLocaleDateString("en-IN"):null, icon:"📅"},
                {label:"Emergency Contact",value:tourist.emergencyName,  mono:false, icon:"👤"},
                {label:"Emergency Phone",  value:tourist.emergencyPhone, mono:true,  icon:"📞"},
              ].filter(f=>f.value).map(f=>(
                <div key={f.label} className="bg-slate-50 rounded-xl p-3 border border-slate-200">
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">{f.icon} {f.label}</p>
                  <p className={`text-slate-900 font-bold text-sm break-all ${f.mono?"font-mono":""}`}>{f.value}</p>
                </div>
              ))}
            </div>

            {tourist.location && (
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 mb-3 flex items-start gap-2">
                <span>📍</span>
                <div>
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-0.5">Last Known Location</p>
                  <p className="text-slate-900 font-bold text-sm">{tourist.location}</p>
                </div>
              </div>
            )}

            {tourist.itinerary && (
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 mb-3">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">✈️ Itinerary</p>
                <p className="text-slate-700 text-sm leading-relaxed">{tourist.itinerary}</p>
              </div>
            )}

            {tourist.lat && (
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 mb-3">
                <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-1">🌐 GPS Coordinates</p>
                <p className="text-slate-700 text-sm font-mono">{tourist.lat.toFixed(4)}°N, {tourist.lng?.toFixed(4)}°E</p>
              </div>
            )}

            {tourist.createdAt && (
              <p className="text-slate-400 text-xs text-center mb-4">
                Registered: {new Date(tourist.createdAt).toLocaleString("en-IN")}
              </p>
            )}

            {/* Status update */}
            {onStatusChange && (
              <div className="mb-4">
                <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {["Safe","Caution","High Risk","Missing"].map(s=>(
                    <button key={s} onClick={()=>{ onStatusChange(tourist._id,s); onClose(); }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all ${tourist.status===s?"ring-2 ring-offset-1 ring-blue-500":""} ${
                        s==="Safe"?"bg-emerald-100 text-emerald-700 border-emerald-200 hover:bg-emerald-200":
                        s==="Caution"?"bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200":
                        s==="High Risk"?"bg-red-100 text-red-700 border-red-200 hover:bg-red-200":
                        "bg-purple-100 text-purple-700 border-purple-200 hover:bg-purple-200"
                      }`}>{s}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="grid grid-cols-3 gap-2">
              <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition-colors">📡 Track</button>
              <button onClick={onClose} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-xl text-xs transition-colors">✕ Close</button>
              {onDelete && (
                <button onClick={()=>onDelete(tourist.touristId, tourist._id)}
                  className="bg-red-100 hover:bg-red-200 text-red-700 font-bold py-2.5 rounded-xl text-xs transition-colors">🗑 Delete</button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
