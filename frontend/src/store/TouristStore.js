import React, { createContext, useContext, useState, useCallback } from "react";
import { touristApi, alertApi, statsApi, incidentApi } from "../services/api";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [tourists,  setTourists]  = useState([]);
  const [alerts,    setAlerts]    = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [stats,     setStats]     = useState(null);
  const [backendOnline, setBackendOnline] = useState(false);

  const syncFromBackend = useCallback(async () => {
    try {
      const [tRes, aRes, sRes, iRes] = await Promise.all([
        touristApi.getAll(),
        alertApi.getAll(),
        statsApi.getDashboard(),
        incidentApi.getAll(),
      ]);
      setTourists( tRes.data.data || []);
      setAlerts(  (aRes.data.data || []).filter(a => a.status !== "Resolved" && a.status !== "Closed"));
      setStats(    sRes.data.data || null);
      setIncidents(iRes.data.data || []);
      setBackendOnline(true);
    } catch { setBackendOnline(false); }
  }, []);

  const addTourist     = useCallback((t) => setTourists(p => p.some(x=>x._id===t._id||x.touristId===t.touristId)?p:[t,...p]),[]);
  const deleteTourist  = useCallback((id)=> setTourists(p => p.filter(t=>t._id!==id&&t.touristId!==id)),[]);
  const updateTourist  = useCallback((id,u)=> setTourists(p=>p.map(t=>(t._id===id||t.touristId===id)?{...t,...u}:t)),[]);
  const resolveAlert   = useCallback((id)=> setAlerts(p=>p.filter(a=>a._id!==id&&a.alertId!==id)),[]);
  const deleteAlert    = useCallback((id)=> setAlerts(p=>p.filter(a=>a._id!==id&&a.alertId!==id)),[]);
  const assignAlert    = useCallback((id)=> setAlerts(p=>p.map(a=>(a._id===id||a.alertId===id)?{...a,status:"Dispatched"}:a)),[]);
  const addAlert       = useCallback((a) => setAlerts(p=>[a,...p]),[]);
  const addIncident    = useCallback((r) => setIncidents(p=>[r,...p]),[]);
  const updateIncident = useCallback((id,u)=> setIncidents(p=>p.map(r=>(r._id===id||r.reportId===id)?{...r,...u}:r)),[]);
  const deleteIncident = useCallback((id)=> setIncidents(p=>p.filter(r=>r._id!==id&&r.reportId!==id)),[]);

  return (
    <StoreContext.Provider value={{
      tourists,alerts,incidents,stats,backendOnline,syncFromBackend,
      addTourist,deleteTourist,updateTourist,
      resolveAlert,deleteAlert,assignAlert,addAlert,
      addIncident,updateIncident,deleteIncident,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be inside StoreProvider");
  return ctx;
};
