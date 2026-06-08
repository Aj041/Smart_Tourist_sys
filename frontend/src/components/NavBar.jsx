import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const LINKS = [["landing","Home"],["register","Register"],["dashboard","Dashboard"],["alerts","Alerts"],["incidents","Reports"]];

export default function NavBar({ page, setPage }) {
  const { isLoggedIn, logout, user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-white/95 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <button onClick={()=>setPage("landing")} className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center shadow-md">
              <span className="text-white text-sm">🛡️</span>
            </div>
            <div className="hidden sm:block">
              <span className="text-sm font-black text-blue-900 tracking-tight">SafeTour</span>
              <span className="text-xs text-slate-400 block leading-none">Gov. Safety Platform</span>
            </div>
          </button>

          <div className="hidden md:flex items-center gap-1">
            {LINKS.map(([p,label])=>(
              <button key={p} onClick={()=>setPage(p)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${page===p?"bg-blue-600 text-white shadow-md":"text-slate-600 hover:bg-slate-100"}`}>
                {label}
              </button>
            ))}
            {isLoggedIn
              ? <button onClick={()=>{ logout(); setPage("landing"); }} className="ml-2 px-4 py-2 rounded-lg text-sm font-bold text-red-600 hover:bg-red-50 transition-all">Sign Out</button>
              : <button onClick={()=>setPage("login")} className="ml-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-all">Sign In</button>
            }
          </div>

          <button className="md:hidden p-2 rounded-lg hover:bg-slate-100" onClick={()=>setOpen(!open)}>
            <div className="w-5 h-0.5 bg-slate-700 mb-1 rounded"/><div className="w-5 h-0.5 bg-slate-700 mb-1 rounded"/><div className="w-5 h-0.5 bg-slate-700 rounded"/>
          </button>
        </div>

        {open && (
          <div className="md:hidden pb-3 flex flex-col gap-1">
            {LINKS.map(([p,label])=>(
              <button key={p} onClick={()=>{ setPage(p); setOpen(false); }}
                className={`px-4 py-2.5 rounded-lg text-sm font-semibold text-left transition-all ${page===p?"bg-blue-600 text-white":"text-slate-600 hover:bg-slate-100"}`}>
                {label}
              </button>
            ))}
            {isLoggedIn
              ? <button onClick={()=>{ logout(); setPage("landing"); setOpen(false); }} className="px-4 py-2.5 text-sm font-bold text-red-600 text-left">Sign Out</button>
              : <button onClick={()=>{ setPage("login"); setOpen(false); }} className="px-4 py-2.5 bg-blue-600 text-white text-sm font-bold rounded-lg text-left">Sign In</button>
            }
          </div>
        )}
      </div>
    </nav>
  );
}
