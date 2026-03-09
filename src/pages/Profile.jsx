import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useProfileStore from "../store/ProfileStore";

const Profile = () => {
  const navigate = useNavigate();
  const { profile, fetchProfile, updateBasicDetails, uploadID, loading } = useProfileStore();
  
  const [basicData, setBasicData] = useState({ phone: "", address: "", panchayat: "" });
  const [districts, setDistricts] = useState([]);
  const [taluks, setTaluks] = useState([]);
  const [panchayats, setPanchayats] = useState([]);

  const [selDistrict, setSelDistrict] = useState("");
  const [selTaluk, setSelTaluk] = useState("");

  const token = localStorage.getItem("access");

  useEffect(() => {
    const init = async () => {
      const data = await fetchProfile();
      if (data?.verification_status === "PENDING" || data?.verification_status === "APPROVED") {
        navigate("/"); 
      }
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/districts/", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setDistricts(res.data);
      } catch (e) { console.error("Error fetching districts", e); }
    };
    init();
  }, [fetchProfile, navigate, token]);

  const handleDistrictChange = async (e) => {
    const id = e.target.value;
    setSelDistrict(id);
    setSelTaluk("");
    setTaluks([]);
    setPanchayats([]);
    if (id) {
      const res = await axios.get(`http://127.0.0.1:8000/api/taluks/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTaluks(res.data);
    }
  };

  const handleTalukChange = async (e) => {
    const id = e.target.value;
    setSelTaluk(id);
    setPanchayats([]);
    if (id) {
      const res = await axios.get(`http://127.0.0.1:8000/api/panchayats/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPanchayats(res.data);
    }
  };

  const [file, setFile] = useState(null);

  const handleBasicSubmit = async (e) => {
    e.preventDefault();
    if (!basicData.panchayat) return alert("Please select your Panchayat");
    const res = await updateBasicDetails(basicData);
    if (res.success) await fetchProfile();
  };

  const handleFileSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file first");
    const res = await uploadID(file);
    if (res.success) navigate("/");
  };

  if (loading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 font-sans p-4 animate-pulse text-slate-500">
        Syncing profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 font-sans p-4">
      <div className="bg-white p-8 rounded-[24px] shadow-sm w-full max-w-[400px] border border-white">
        
        {/* Step Indicator */}
        <div className="flex justify-center gap-2 mb-6">
          <div className={`h-2 rounded-full transition-all duration-300 ${!profile.is_completed ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200'}`}></div>
          <div className={`h-2 rounded-full transition-all duration-300 ${profile.is_completed ? 'w-6 bg-blue-600' : 'w-2 bg-slate-200'}`}></div>
        </div>

        {!profile.is_completed ? (
          <form onSubmit={handleBasicSubmit} className="space-y-3">
            <h2 className="text-xl font-extrabold text-slate-800 text-center">Basic Information</h2>
            <p className="text-slate-500 text-xs text-center leading-relaxed mb-6">Complete your location details to continue.</p>
            
            <input
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
              type="text"
              placeholder="Phone Number"
              value={basicData.phone}
              onChange={(e) => setBasicData({ ...basicData, phone: e.target.value })}
              required
            />

            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all appearance-none" 
              value={selDistrict} 
              onChange={handleDistrictChange} 
              required
            >
              <option value="">Select District</option>
              {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>

            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all appearance-none disabled:opacity-50" 
              value={selTaluk} 
              onChange={handleTalukChange} 
              disabled={!selDistrict} 
              required
            >
              <option value="">Select Taluk</option>
              {taluks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
            </select>

            <select 
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all appearance-none disabled:opacity-50" 
              value={basicData.panchayat} 
              onChange={(e) => setBasicData({ ...basicData, panchayat: e.target.value })} 
              disabled={!selTaluk} 
              required
            >
              <option value="">Select Panchayat</option>
              {panchayats.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>

            <textarea
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all min-h-[80px]"
              placeholder="Street Address / House No."
              value={basicData.address}
              onChange={(e) => setBasicData({ ...basicData, address: e.target.value })}
              required
            />
            
            <button 
              type="submit" 
              className="w-full py-4 mt-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-200 hover:opacity-90 active:scale-95 transition-all disabled:opacity-70"
              disabled={loading}
            >
              {loading ? "Saving..." : "Save & Continue"}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-4">
             <h2 className="text-xl font-extrabold text-slate-800">Identity Verification</h2>
             <div className="inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-700">
                {profile.verification_status.replace('_', ' ')}
             </div>

             {profile.verification_status === "NOT_SUBMITTED" || profile.verification_status === "REJECTED" ? (
               <div className="space-y-4">
                 <div 
                   className="border-2 border-dashed border-slate-300 rounded-2xl p-6 bg-slate-50 hover:bg-slate-100 hover:border-blue-300 transition-all cursor-pointer"
                   onClick={() => document.getElementById('fileInput').click()}
                 >
                   <p className="text-xs text-slate-500 font-medium">
                     {file ? `📄 ${file.name}` : "Click to select ID document"}
                   </p>
                   <input id="fileInput" type="file" className="hidden" onChange={e => setFile(e.target.files[0])} accept="image/*,.pdf" />
                 </div>
                 <button 
                    onClick={handleFileSubmit} 
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-200 hover:opacity-90 active:scale-95 transition-all disabled:opacity-70"
                    disabled={loading}
                 >
                    Submit Approval
                 </button>
               </div>
             ) : (
               <div className="space-y-6">
                 <p className="text-slate-500 text-xs leading-relaxed">Under review. You can explore the homepage while we check.</p>
                 <button 
                    onClick={() => navigate("/")} 
                    className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-200 hover:opacity-90 active:scale-95 transition-all"
                 >
                    Go Home
                 </button>
               </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;