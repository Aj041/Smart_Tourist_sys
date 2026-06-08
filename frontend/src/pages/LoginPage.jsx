import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function LoginPage({ setPage }) {
  const { login, loading, error } = useAuth();
  const [form, setForm]   = useState({ email: "", password: "" });
  const [mode, setMode]   = useState("login"); // login | register
  const [regForm, setReg] = useState({ name:"", email:"", password:"", role:"authority" });
  const { register } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await login(form.email, form.password);
    if (res.success) setPage("dashboard");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const res = await register(regForm.name, regForm.email, regForm.password, regForm.role);
    if (res.success) setPage("dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-20 left-20 w-80 h-80 bg-blue-400 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-20 w-64 h-64 bg-cyan-400 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4">🛡️</div>
          <h1 className="text-white font-black text-2xl">SafeTour India</h1>
          <p className="text-blue-300 text-sm mt-1">Authority Access Portal</p>
        </div>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
          {/* Mode toggle */}
          <div className="flex bg-white/10 rounded-xl p-1 mb-6">
            {["login","register"].map(m => (
              <button key={m} onClick={()=>setMode(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${mode===m?"bg-white text-blue-900":"text-white/70 hover:text-white"}`}>
                {m === "login" ? "Sign In" : "Create Account"}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 bg-red-500/20 border border-red-400/40 text-red-200 rounded-xl px-4 py-3 text-sm font-semibold">
              ⚠️ {error}
            </div>
          )}

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-white/70 text-xs font-bold uppercase tracking-wider block mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}
                  placeholder="admin@safetour.gov.in" required
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
              </div>
              <div>
                <label className="text-white/70 text-xs font-bold uppercase tracking-wider block mb-1.5">Password</label>
                <input type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})}
                  placeholder="••••••••" required
                  className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 disabled:opacity-60 text-white font-black py-3.5 rounded-xl transition-all hover:shadow-lg flex items-center justify-center gap-2 mt-2">
                {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Signing in...</> : "🔐 Sign In"}
              </button>
              <p className="text-center text-blue-300/70 text-xs mt-3">
                Demo: admin@safetour.gov.in / Admin@123
              </p>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-4">
              {[
                {label:"Full Name",   key:"name",     type:"text",     ph:"John Smith"},
                {label:"Email",       key:"email",    type:"email",    ph:"officer@safetour.gov.in"},
                {label:"Password",    key:"password", type:"password", ph:"••••••••"},
              ].map(f=>(
                <div key={f.key}>
                  <label className="text-white/70 text-xs font-bold uppercase tracking-wider block mb-1.5">{f.label}</label>
                  <input type={f.type} value={regForm[f.key]} onChange={e=>setReg({...regForm,[f.key]:e.target.value})}
                    placeholder={f.ph} required
                    className="w-full bg-white/10 border border-white/20 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent" />
                </div>
              ))}
              <div>
                <label className="text-white/70 text-xs font-bold uppercase tracking-wider block mb-1.5">Role</label>
                <select value={regForm.role} onChange={e=>setReg({...regForm,role:e.target.value})}
                  className="w-full bg-white/10 border border-white/20 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400">
                  <option value="authority" className="bg-slate-800">Authority Officer</option>
                  <option value="tourist"   className="bg-slate-800">Tourist</option>
                  <option value="admin"     className="bg-slate-800">Admin</option>
                </select>
              </div>
              <button type="submit" disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-60 text-white font-black py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 mt-2">
                {loading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />Creating...</> : "✅ Create Account"}
              </button>
            </form>
          )}
        </div>

        <button onClick={()=>setPage("landing")} className="w-full mt-4 text-blue-300/70 hover:text-white text-sm font-semibold transition-colors text-center">
          ← Back to Home
        </button>
      </div>
    </div>
  );
}
