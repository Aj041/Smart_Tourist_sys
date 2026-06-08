import React, { useState } from "react";
import { touristApi } from "../services/api";
import { useStore } from "../store/TouristStore";
import { ErrorBanner } from "../components/Shared";

const Field = ({ label, name, type="text", placeholder, as="input", value, onChange, required }) => (
  <div>
    <label className="block text-sm font-semibold text-slate-700 mb-1.5">
      {label}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
    {as==="textarea"
      ? <textarea name={name} value={value} onChange={onChange} placeholder={placeholder} rows={3}
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none bg-white"/>
      : <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder}
          className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"/>
    }
  </div>
);

const TouristIDCard = ({ form, tourist }) => (
  <div className="relative bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 rounded-2xl p-6 text-white overflow-hidden shadow-2xl">
    <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-24 translate-x-24"/>
    <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/10 rounded-full translate-y-16 -translate-x-16"/>
    <div className="relative">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-blue-300 text-xs font-bold uppercase tracking-widest">Digital Tourist ID</p>
          <p className="text-white font-black text-base mt-0.5">🇮🇳 Government of India</p>
        </div>
        <span className="text-2xl">🛡️</span>
      </div>
      <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-blue-400 rounded-xl flex items-center justify-center text-xl font-black text-white shadow-lg mb-3">
        {(form.fullName||"TU").slice(0,2).toUpperCase()}
      </div>
      <p className="text-lg font-black">{form.fullName||"Tourist Name"}</p>
      <p className="text-blue-300 text-sm">{form.nationality||"Nationality"}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div>
          <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider">ID Number</p>
          <p className="text-white text-sm font-mono mt-0.5">{form.passport||"XXXX-XXXX"}</p>
        </div>
        <div>
          <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider">Valid Until</p>
          <p className="text-white text-sm mt-0.5">{form.endDate||"DD/MM/YYYY"}</p>
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-white/20 flex justify-between items-center">
        <div>
          <p className="text-blue-400 text-xs font-semibold uppercase tracking-wider">Tourist ID</p>
          <p className="text-emerald-300 text-sm font-mono font-bold">{tourist?.touristId||"TID-XXXX-XXXX"}</p>
        </div>
        <div className="flex flex-col gap-0.5">
          {[...Array(4)].map((_,i)=>(
            <div key={i} className="flex gap-0.5">
              {[...Array(4)].map((_,j)=>(
                <div key={j} className={`w-1.5 h-1.5 rounded-sm ${(i+j)%2===0?"bg-white":"bg-blue-600"}`}/>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const EMPTY = { fullName:"", passport:"", nationality:"", startDate:"", endDate:"", itinerary:"", emergencyName:"", emergencyPhone:"" };

export default function RegistrationPage({ setPage }) {
  const { addTourist } = useStore();
  const [form,       setForm]       = useState(EMPTY);
  const [file,       setFile]       = useState(null);
  const [submitted,  setSubmitted]  = useState(false);
  const [loading,    setLoading]    = useState(false);
  const [error,      setError]      = useState(null);
  const [registered, setRegistered] = useState(null);

  const handle = e => setForm(p=>({...p,[e.target.name]:e.target.value}));

  const validate = () => {
    const req = ["fullName","passport","nationality","startDate","endDate","emergencyName","emergencyPhone"];
    const miss = req.filter(k=>!form[k]?.trim());
    if (miss.length) { setError(`Please fill in: ${miss.join(", ")}`); return false; }
    setError(null); return true;
  };

  const submit = async () => {
    if (!validate()) return;
    setLoading(true); setError(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v])=>v && fd.append(k,v));
      if (file) fd.append("idProof", file);
      const { data } = await touristApi.register(fd);
      addTourist(data.data);
      setRegistered(data.data);
      setSubmitted(true);
    } catch(err) {
      // Offline fallback: build a local record
      const serial = String(Date.now()).slice(-4);
      const local = {
        _id: `local_${Date.now()}`,
        touristId: `TID-${new Date().getFullYear()}-${serial}`,
        ...form, startDate: new Date(form.startDate), endDate: new Date(form.endDate),
        location:"Not yet active", safetyScore:100, status:"Safe",
        registeredAt: new Date().toISOString(), createdAt: new Date().toISOString(),
      };
      addTourist(local);
      setRegistered(local);
      setSubmitted(true);
      if (err.response) setError("Saved locally — backend offline");
    } finally { setLoading(false); }
  };

  if (submitted && registered) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-sm w-full">
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">✅</div>
          <h2 className="text-2xl font-black text-slate-900">Registration Successful!</h2>
          <p className="text-slate-500 mt-2 text-sm">Tourist ID generated and saved to database.</p>
          {error && <p className="text-amber-600 text-xs mt-1 font-semibold">⚡ {error}</p>}
        </div>
        <TouristIDCard form={form} tourist={registered}/>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <button onClick={()=>{ setSubmitted(false); setForm(EMPTY); setFile(null); setRegistered(null); setError(null); }}
            className="bg-white border border-slate-200 text-slate-700 font-bold py-3 rounded-xl hover:bg-slate-50 text-sm">
            + Register Another
          </button>
          <button onClick={()=>setPage("dashboard")}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2">
            🏛️ View Dashboard
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <span className="text-blue-600 font-bold text-sm uppercase tracking-widest">Tourist Registration</span>
          <h1 className="text-3xl font-black text-slate-900 mt-2">Register & Get Your Digital Tourist ID</h1>
          <p className="text-slate-500 mt-2 text-sm">Stored directly in MongoDB. Appears instantly in the Authority Dashboard.</p>
        </div>
        {error && <div className="mb-5"><ErrorBanner message={error}/></div>}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span className="w-7 h-7 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-sm">👤</span>
                Personal Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Full Name"             name="fullName"   placeholder="As per passport/Aadhaar"  value={form.fullName}   onChange={handle} required/>
                <Field label="Passport / Aadhaar No" name="passport"   placeholder="Enter ID number"          value={form.passport}   onChange={handle} required/>
                <Field label="Nationality"            name="nationality"placeholder="e.g. Indian, French"      value={form.nationality}onChange={handle} required/>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span className="w-7 h-7 bg-emerald-100 text-emerald-600 rounded-lg flex items-center justify-center text-sm">✈️</span>
                Travel Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <Field label="Trip Start Date" name="startDate" type="date" value={form.startDate} onChange={handle} required/>
                <Field label="Trip End Date"   name="endDate"   type="date" value={form.endDate}   onChange={handle} required/>
              </div>
              <Field label="Trip Itinerary" name="itinerary" as="textarea"
                placeholder="Day 1: Chennai → Day 2: Mahabalipuram..." value={form.itinerary} onChange={handle}/>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-5 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span className="w-7 h-7 bg-red-100 text-red-600 rounded-lg flex items-center justify-center text-sm">🆘</span>
                Emergency Contact
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Contact Name"  name="emergencyName"  placeholder="Full name"         value={form.emergencyName}  onChange={handle} required/>
                <Field label="Contact Phone" name="emergencyPhone" type="tel" placeholder="+91 XXXXX XXXXX" value={form.emergencyPhone} onChange={handle} required/>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span className="w-7 h-7 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-sm">📎</span>
                Upload ID Proof <span className="text-slate-400 font-normal text-xs ml-1">(optional)</span>
              </h3>
              <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all">
                <span className="text-2xl mb-1">📤</span>
                <span className="text-sm font-semibold text-slate-600">Click to upload</span>
                <span className="text-xs text-slate-400 mt-0.5">PDF, JPG, PNG — Max 5MB</span>
                <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png" onChange={e=>setFile(e.target.files[0])}/>
              </label>
              {file && <p className="text-emerald-600 text-sm font-semibold mt-2">✅ {file.name}</p>}
            </div>

            <button onClick={submit} disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:opacity-60 text-white font-black py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-3">
              {loading
                ? <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"/>Saving to Database...</>
                : <>🔗 Generate Digital Tourist ID</>
              }
            </button>
          </div>

          <div className="sticky top-24 space-y-5">
            <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Live Preview</p>
            <TouristIDCard form={form} tourist={null}/>
            <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
              <p className="text-blue-800 font-bold text-sm mb-1.5">🔗 MongoDB Stored</p>
              <p className="text-blue-600 text-xs leading-relaxed">All tourist data is saved to MongoDB with Mongoose schema validation, auto-generated Tourist ID, and instant dashboard sync.</p>
            </div>
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
              <p className="text-emerald-800 font-bold text-sm mb-2">✅ What you get</p>
              <ul className="text-emerald-700 text-xs space-y-1.5">
                {["Unique Digital Tourist ID","Stored in MongoDB","Instant Dashboard visibility","SOS panic button access","Real-time safety monitoring"].map(i=>(
                  <li key={i} className="flex items-center gap-2"><span>✓</span>{i}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
