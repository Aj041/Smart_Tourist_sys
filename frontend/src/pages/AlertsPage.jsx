import React, { useState, useEffect, useCallback } from "react";
import { useStore } from "../store/TouristStore";
import AlertCard from "../components/AlertCard";
import { LoadingSpinner } from "../components/Shared";

const FILTERS = [["all","All"],["critical","Critical"],["high","High Risk"],["medium","Medium"],["low","Low"],["geo","Geo-fence"],["panic","Panic"],["inactivity","Inactivity"]];

export default function AlertsPage() {
  const { alerts, syncFromBackend } = useStore();
  const [filter,  setFilter]  = useState("all");
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async()=>{ await syncFromBackend(); setLoading(false); },[syncFromBackend]);
  useEffect(()=>{ fetch(); },[fetch]);

  const filtered = filter==="all" ? alerts : alerts.filter(a=>a.severity===filter||a.type?.toLowerCase().includes(filter));
  const count = (v) => v==="all"?alerts.length:v==="geo"?alerts.filter(a=>a.type?.toLowerCase().includes("geo")).length:v==="panic"?alerts.filter(a=>a.type?.toLowerCase().includes("panic")).length:v==="inactivity"?alerts.filter(a=>a.type?.toLowerCase().includes("inactivity")).length:alerts.filter(a=>a.severity===v).length;

  return (
    <div className="min-h-screen bg-slate-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-start justify-between flex-wrap gap-4">
          <div>
            <span className="text-red-600 font-bold text-sm uppercase tracking-widest">Live Alerts</span>
            <h1 className="text-3xl font-black text-slate-900 mt-2">Incident Response Center</h1>
            <p className="text-slate-500 mt-1">{alerts.length} active · resolved alerts auto-removed from view</p>
          </div>
          <button onClick={fetch} className="bg-white border border-slate-200 text-slate-600 font-semibold text-sm px-4 py-2 rounded-xl hover:bg-slate-50 shadow-sm flex items-center gap-2">↻ Refresh</button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[["Critical","bg-red-600","critical"],["High","bg-orange-500","high"],["Medium","bg-amber-500","medium"],["Low","bg-blue-500","low"]].map(([l,c,v])=>(
            <div key={l} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm text-center">
              <div className={`text-2xl font-black text-white w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-2 ${c}`}>{count(v)}</div>
              <p className="text-sm font-bold text-slate-600">{l}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map(([v,l])=>(
            <button key={v} onClick={()=>setFilter(v)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all border ${filter===v?"bg-blue-600 text-white border-blue-600 shadow-md":"bg-white text-slate-600 border-slate-200 hover:border-blue-300"}`}>
              {l} <span className="opacity-60 ml-1 text-xs">({count(v)})</span>
            </button>
          ))}
        </div>

        {loading ? <LoadingSpinner label="Loading from MongoDB..."/> : filtered.length===0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-6xl mb-4">✅</div>
            <p className="font-black text-slate-900 text-xl">{alerts.length===0?"All Clear — No Active Alerts":"No alerts match this filter"}</p>
            <p className="text-slate-400 mt-2 text-sm">{alerts.length===0?"All incidents resolved.":"Try a different filter."}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(a=><AlertCard key={a._id||a.alertId} alert={a}/>)}
          </div>
        )}

        {alerts.length>0 && (
          <div className="mt-8 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <p className="font-bold text-slate-700 text-sm mb-3">Alert Type Legend</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[{icon:"📍",t:"Geo-fence Violation",d:"Tourist crossed a monitored boundary."},{icon:"🆘",t:"Panic Button Triggered",d:"Tourist manually activated SOS."},{icon:"📵",t:"Inactivity Detected",d:"No GPS activity in remote area."}].map(l=>(
                <div key={l.t} className="flex gap-3"><span className="text-xl flex-shrink-0">{l.icon}</span><div><p className="font-bold text-slate-800 text-sm">{l.t}</p><p className="text-slate-500 text-xs mt-0.5">{l.d}</p></div></div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
