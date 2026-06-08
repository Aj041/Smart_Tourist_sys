import React, { useState, useEffect, useCallback } from "react";
import { useStore } from "../store/TouristStore";
import { useAuth } from "../context/AuthContext";
import { touristApi, alertApi } from "../services/api";
import { Skeleton, Badge, ScoreBar, StatCard, LoadingSpinner } from "../components/Shared";
import AlertCard from "../components/AlertCard";
import TouristModal from "../components/TouristModal";
import Heatmap from "../components/Heatmap";

const NAV = [
  { id:"tourists",  icon:"👥", label:"Tourist List" },
  { id:"alerts",    icon:"⚠️", label:"Live Alerts" },
  { id:"heatmap",   icon:"🗺️", label:"Live Heatmap" },
  { id:"missing",   icon:"🔍", label:"Missing Reports" },
];

export default function DashboardPage({ setPage }) {
  const { tourists, alerts, stats, incidents, backendOnline, syncFromBackend, deleteTourist, updateTourist } = useStore();
  const { user, logout, isAdmin } = useAuth();

  const [tab,         setTab]         = useState("tourists");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState("");
  const [selected,    setSelected]    = useState(null);
  const [deleting,    setDeleting]    = useState(null);

  const init = useCallback(async () => { await syncFromBackend(); setLoading(false); }, [syncFromBackend]);
  useEffect(() => { init(); }, [init]);

  const handleRefresh = async () => { setLoading(true); await syncFromBackend(); setLoading(false); };

  const handleDeleteTourist = async (id, mongoId) => {
    if (!window.confirm("Delete this tourist record permanently?")) return;
    setDeleting(mongoId || id);
    try { await touristApi.delete(mongoId || id); deleteTourist(mongoId || id); }
    catch(err) { console.error(err); }
    finally { setDeleting(null); setSelected(null); }
  };

  const handleUpdateStatus = async (mongoId, status) => {
    try { await touristApi.update(mongoId, { status }); updateTourist(mongoId, { status }); }
    catch(err) { console.error(err); }
  };

  const filtered = tourists.filter(t => {
    const q = search.toLowerCase();
    return !q || (t.fullName||"").toLowerCase().includes(q) || (t.touristId||"").toLowerCase().includes(q) || (t.nationality||"").toLowerCase().includes(q);
  });

  const missing      = tourists.filter(t=>t.status==="Missing");
  const highRisk     = alerts.filter(a=>["critical","high"].includes(a.severity));
  const overview     = stats?.overview || {};

  const statCards = [
    { label:"Active Tourists",  value: overview.activeTourists  ?? tourists.filter(t=>t.status!=="Missing").length, icon:"👥", color:"blue",   change:`${tourists.length} total` },
    { label:"High Risk Alerts", value: overview.criticalAlerts  ?? highRisk.length,                                  icon:"⚠️", color:"amber",  change:`${alerts.length} open`   },
    { label:"Panic Requests",   value: overview.panicAlerts     ?? alerts.filter(a=>a.type?.includes("Panic")).length, icon:"🚨", color:"red",   change:"live" },
    { label:"Missing Tourists", value: overview.missingTourists ?? missing.length,                                   icon:"🔍", color:"purple", change:"active" },
  ];

  const Sidebar = () => (
    <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white flex flex-col transform transition-transform duration-300 ${sidebarOpen?"translate-x-0":"-translate-x-full"} lg:translate-x-0`}>
      <div className="p-5 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center text-lg">🏛️</div>
          <div>
            <p className="font-black text-sm">Authority Panel</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${backendOnline?"bg-emerald-400":"bg-amber-400"}`}/>
              <p className="text-xs" style={{color:backendOnline?"#34d399":"#fbbf24"}}>
                {backendOnline?"MongoDB Connected":"Offline Mode"}
              </p>
            </div>
          </div>
        </div>
      </div>

      <nav className="p-4 flex-1 space-y-1">
        {NAV.map(item => {
          const badge = item.id==="alerts" ? alerts.length : item.id==="missing" ? missing.length : null;
          return (
            <button key={item.id} onClick={()=>{ setTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${tab===item.id?"bg-blue-600 text-white shadow-lg":"text-slate-300 hover:bg-slate-700/60"}`}>
              <span className="flex items-center gap-3"><span>{item.icon}</span>{item.label}</span>
              {badge>0 && <span className={`text-xs font-black px-2 py-0.5 rounded-full ${tab===item.id?"bg-white text-blue-600":"bg-red-500 text-white"}`}>{badge}</span>}
            </button>
          );
        })}
        <button onClick={()=>setPage("incidents")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-all">
          <span>📋</span>Incident Reports
          {incidents.filter(r=>r.status==="Open").length>0 && (
            <span className="ml-auto text-xs font-black px-2 py-0.5 rounded-full bg-orange-500 text-white">
              {incidents.filter(r=>r.status==="Open").length}
            </span>
          )}
        </button>
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center text-sm font-bold">
            {user?.name?.slice(0,2).toUpperCase()||"SK"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{user?.name||"Guest"}</p>
            <p className="text-slate-400 text-xs capitalize">{user?.role||"authority"}</p>
          </div>
          <button onClick={()=>{ logout(); setPage("landing"); }} className="text-slate-400 hover:text-white text-xs font-bold transition-colors" title="Logout">⏻</button>
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar/>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={()=>setSidebarOpen(false)}/>}
      {selected && <TouristModal tourist={selected} onClose={()=>setSelected(null)} onDelete={handleDeleteTourist} onStatusChange={handleUpdateStatus}/>}

      <main className="flex-1 overflow-auto min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 rounded-lg hover:bg-slate-100" onClick={()=>setSidebarOpen(true)}>
              <div className="w-5 h-0.5 bg-slate-700 mb-1 rounded"/><div className="w-5 h-0.5 bg-slate-700 mb-1 rounded"/><div className="w-5 h-0.5 bg-slate-700 rounded"/>
            </button>
            <div>
              <h1 className="font-black text-slate-900">{NAV.find(n=>n.id===tab)?.icon} {NAV.find(n=>n.id===tab)?.label||"Dashboard"}</h1>
              <p className="text-slate-400 text-xs">{new Date().toLocaleDateString("en-IN",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {!backendOnline && <span className="hidden sm:inline text-xs bg-amber-100 text-amber-700 font-semibold px-3 py-1.5 rounded-full border border-amber-200">⚡ Offline Mode</span>}
            <button onClick={()=>setPage("register")} className="hidden sm:flex bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-sm px-4 py-2 rounded-lg hover:bg-emerald-100 items-center gap-2">+ Register</button>
            <button onClick={handleRefresh} className="bg-slate-100 text-slate-600 font-semibold text-sm px-3 py-2 rounded-lg hover:bg-slate-200">↻ Refresh</button>
          </div>
        </header>

        <div className="p-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {loading ? [...Array(4)].map((_,i)=><Skeleton key={i} className="h-28 rounded-2xl"/>) : statCards.map(s=><StatCard key={s.label} {...s}/>)}
          </div>

          {/* ── Tourist List ── */}
          {tab==="tourists" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between flex-wrap gap-3">
                <div>
                  <h2 className="font-black text-slate-900">Registered Tourists</h2>
                  <p className="text-slate-400 text-xs mt-0.5">{tourists.length} records · click any row to view full profile</p>
                </div>
                <div className="flex items-center gap-3">
                  <input type="text" value={search} onChange={e=>setSearch(e.target.value)}
                    placeholder="🔍  Search name, ID, nationality..."
                    className="border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-56"/>
                  <button onClick={()=>setPage("register")} className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-xl hover:bg-blue-700">+ Add</button>
                </div>
              </div>
              <div className="overflow-x-auto">
                {loading ? (
                  <div className="p-5 space-y-3">{[...Array(5)].map((_,i)=><Skeleton key={i} className="h-14 rounded-xl"/>)}</div>
                ) : filtered.length===0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <div className="text-5xl mb-3">🔍</div>
                    <p className="font-bold">No tourists found</p>
                    <button onClick={()=>setPage("register")} className="mt-4 bg-blue-600 text-white font-bold px-6 py-2 rounded-xl text-sm hover:bg-blue-700">+ Register</button>
                  </div>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        {["#","Tourist ID","Name","Nationality","Location","Score","Status","Registered",""].map(h=>(
                          <th key={h} className="text-left px-4 py-3.5 whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((t,i)=>(
                        <tr key={t._id||t.touristId} onClick={()=>setSelected(t)}
                          className={`border-t border-slate-100 hover:bg-blue-50 cursor-pointer transition-colors group ${deleting===t._id?"opacity-40":""} ${i%2===0?"":"bg-slate-50/30"}`}>
                          <td className="px-4 py-4 text-slate-300 text-xs font-bold">{i+1}</td>
                          <td className="px-4 py-4 font-mono text-xs text-blue-600 font-bold whitespace-nowrap">{t.touristId}</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-full flex items-center justify-center text-xs font-black text-blue-700 flex-shrink-0 group-hover:from-blue-200 group-hover:to-blue-300 transition-all">
                                {(t.fullName||"").split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase()}
                              </div>
                              <span className="font-semibold text-sm text-slate-900 whitespace-nowrap">{t.fullName}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-sm text-slate-500">{t.nationality}</td>
                          <td className="px-4 py-4 text-sm text-slate-600 max-w-[160px]">
                            <div className="flex items-center gap-1">📍<span className="truncate">{t.location||"Not active"}</span></div>
                          </td>
                          <td className="px-4 py-4 w-32"><ScoreBar score={t.safetyScore??100}/></td>
                          <td className="px-4 py-4"><Badge status={t.status||"Safe"}/></td>
                          <td className="px-4 py-4 text-xs text-slate-400 whitespace-nowrap">
                            {t.createdAt ? new Date(t.createdAt).toLocaleDateString("en-IN") : "Today"}
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-blue-500 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
              {filtered.length>0 && (
                <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <span>Showing {filtered.length} of {tourists.length}</span>
                  {!backendOnline && <span className="text-amber-600">⚡ Local data — start backend for DB</span>}
                </div>
              )}
            </div>
          )}

          {/* ── Alerts ── */}
          {tab==="alerts" && (
            <div>
              {loading ? <LoadingSpinner label="Fetching alerts from MongoDB..."/> : alerts.length===0 ? (
                <div className="text-center py-20 bg-white rounded-2xl border border-slate-200 shadow-sm">
                  <div className="text-6xl mb-4">✅</div>
                  <p className="font-black text-slate-900 text-xl">All Clear</p>
                  <p className="text-slate-400 mt-2">No active alerts in database.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-bold text-slate-500">{alerts.length} active alert{alerts.length!==1?"s":""} — expand to resolve or delete</p>
                    <button onClick={()=>setPage("alerts")} className="text-blue-600 text-sm font-bold hover:underline">Full page →</button>
                  </div>
                  {alerts.map(a=><AlertCard key={a._id||a.alertId} alert={a}/>)}
                </div>
              )}
            </div>
          )}

          {/* ── Heatmap ── */}
          {tab==="heatmap" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-black text-slate-900 text-lg">Live Tourist Heatmap</h2>
                  <p className="text-slate-400 text-sm mt-0.5">Tamil Nadu · {tourists.filter(t=>t.status!=="Missing").length} active · click pin for profile</p>
                </div>
                <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"/>
                  <span className="text-emerald-700 text-xs font-bold">LIVE</span>
                </div>
              </div>
              <Heatmap tourists={tourists} onSelectTourist={setSelected}/>
            </div>
          )}

          {/* ── Missing ── */}
          {tab==="missing" && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-black text-slate-900">🔍 Missing Tourist Reports</h2>
                <span className="bg-red-100 text-red-700 font-bold text-xs px-3 py-1.5 rounded-full">{missing.length} Active</span>
              </div>
              {missing.length===0 ? (
                <div className="text-center py-12 text-slate-400">
                  <div className="text-5xl mb-3">✅</div>
                  <p className="font-bold">No missing tourists</p>
                </div>
              ) : missing.map(t=>(
                <div key={t._id} className="border-2 border-red-200 bg-red-50 rounded-2xl p-5 mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-14 h-14 bg-red-200 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">👤</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1 flex-wrap">
                        <h3 className="font-black text-red-900 text-lg">{t.fullName}</h3>
                        <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">MISSING</span>
                      </div>
                      <p className="text-red-600 text-sm font-mono">{t.touristId} · {t.nationality} · {t.passport}</p>
                      <p className="text-red-500 text-sm mt-1">Last: <strong>{t.location||"Unknown"}</strong></p>
                      <div className="flex flex-wrap gap-3 mt-4">
                        <button onClick={()=>setSelected(t)} className="bg-blue-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-blue-700">👤 View Profile</button>
                        <button onClick={()=>handleUpdateStatus(t._id,"Safe")} className="bg-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-emerald-700">✅ Mark Found</button>
                        <button className="bg-red-600 text-white text-sm font-bold px-4 py-2 rounded-lg hover:bg-red-700">🚨 Escalate</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
