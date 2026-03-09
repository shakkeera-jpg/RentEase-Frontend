import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import useProfileStore from "../store/ProfileStore";
import {
  User, MapPin, Phone, FileText, CheckCircle,
  ShieldCheck, Smartphone, Edit3, X, Save, BadgeCheck
} from "lucide-react";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { profile, fetchProfile, updateBasicDetails, loading } = useProfileStore();
  const [isEditing, setIsEditing] = useState(false);

  const [districts, setDistricts] = useState([]);
  const [taluks, setTaluks] = useState([]);
  const [panchayats, setPanchayats] = useState([]);

  const [formData, setFormData] = useState({
    phone: "",
    address: "",
    panchayat: "",
  });

  const [selDistrict, setSelDistrict] = useState("");
  const [selTaluk, setSelTaluk] = useState("");
  const token = localStorage.getItem("access");

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchProfile();
      if (data) {
        setFormData({
          phone: data.phone || "",
          address: data.address || "",
          panchayat: data.panchayat || "",
        });
      }
    };
    loadData();
    fetchDistricts();
  }, [fetchProfile, token]);

  const fetchDistricts = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/districts/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDistricts(res.data);
    } catch (e) { console.error("Error fetching districts", e); }
  };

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

  const handleSave = async () => {
    const res = await updateBasicDetails(formData);
    if (res.success) {
      setIsEditing(false);
      fetchProfile();
    } else {
      alert("Update failed.");
    }
  };

  const handleDisableMFA = async () => {
    if (window.confirm("Are you sure you want to disable Multi-Factor Authentication?")) {
      try {
        await axios.post(
          "http://127.0.0.1:8000/api/disable-mfa/",
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        await fetchProfile();
        alert("MFA has been disabled.");
      } catch (e) {
        console.error("Error disabling MFA", e);
        alert("Failed to disable MFA.");
      }
    }
  };

  if (!profile) return <div className="p-10 text-center text-gray-500">Loading...</div>;
  console.log(profile.mfa_enabled)
  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{profile.name}</h1>
            <p className="text-gray-500">{profile.user_email}</p>
          </div>
          <div className={`mt-4 md:mt-0 px-3 py-1 rounded text-xs font-bold uppercase ${profile.verification_status === "APPROVED" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
            }`}>
            {profile.verification_status}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Contact Information */}
          <div className="bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b pb-2">
              <Phone size={18} className="text-gray-400" />
              <h2 className="text-sm font-bold text-gray-700 uppercase">Contact</h2>
            </div>
            {isEditing ? (
              <input
                className="w-full p-2 border border-gray-300 rounded focus:ring-1 focus:ring-blue-500 outline-none"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            ) : (
              <p className="text-gray-900 font-medium">{profile.phone || "No phone added"}</p>
            )}
          </div>
          <div className="bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b pb-2">
              <ShieldCheck size={18} className="text-gray-400" />
              <h2 className="text-sm font-bold text-gray-700 uppercase">Security</h2>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Smartphone size={20} className={profile.mfa_enabled ? "text-green-600" : "text-gray-300"} />
                <span className="text-sm text-gray-600">Two-Factor Auth</span>
              </div>

              {profile.mfa_enabled ? (
                <div className="flex items-center gap-3">
                  <span className="text-green-600 text-xs font-bold flex items-center gap-1">
                    <CheckCircle size={14} /> ACTIVE
                  </span>
                  <button
                    onClick={handleDisableMFA}
                    className="text-[10px] font-extrabold text-red-500 hover:text-red-700 border border-red-200 px-2 py-1 rounded bg-red-50 transition-colors"
                  >
                    DISABLE
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => navigate("/setupmfa")}
                  className="text-xs font-bold text-blue-600 hover:underline"
                >
                  Enable MFA
                </button>
              )}
            </div>
          </div>

          {/* Location Details */}
          <div className="md:col-span-2 bg-white p-6 border border-gray-200 rounded-lg shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b pb-2">
              <MapPin size={18} className="text-gray-400" />
              <h2 className="text-sm font-bold text-gray-700 uppercase">Location & Address</h2>
            </div>

            {isEditing ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                <select className="p-2 border border-gray-300 rounded" value={selDistrict} onChange={handleDistrictChange}>
                  <option value="">District</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
                <select className="p-2 border border-gray-300 rounded" value={selTaluk} onChange={handleTalukChange} disabled={!selDistrict}>
                  <option value="">Taluk</option>
                  {taluks.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <select
                  className="p-2 border border-gray-300 rounded"
                  value={formData.panchayat}
                  onChange={(e) => setFormData({ ...formData, panchayat: e.target.value })}
                  disabled={!selTaluk}
                >
                  <option value="">Panchayat</option>
                  {panchayats.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
            ) : (
              <p className="text-gray-700 mb-4">
                {profile.district ? `${profile.district} > ${profile.taluk} > ${profile.panchayat_name}` : "Location not set"}
              </p>
            )}

            <label className="text-[10px] font-bold text-gray-400 uppercase">Residential Address</label>
            {isEditing ? (
              <textarea
                className="w-full mt-1 p-2 border border-gray-300 rounded h-20 outline-none focus:ring-1 focus:ring-blue-500"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              />
            ) : (
              <p className="mt-1 text-gray-900 leading-relaxed">{profile.address || "Address not provided"}</p>
            )}
          </div>

          {/* Verification Document */}
          <div className="md:col-span-2 bg-gray-50 p-4 border border-dashed border-gray-300 rounded-lg flex justify-between items-center">
            <div className="flex items-center gap-3">
              <BadgeCheck className={profile.id_document ? "text-blue-600" : "text-gray-300"} />
              <span className="text-sm font-medium text-gray-700">Identity Verification Document</span>
            </div>
            {profile.id_document && (
              <a
                href={`http://127.0.0.1:8000${profile.id_document}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                VIEW FILE
              </a>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-4">
          {isEditing ? (
            <>
              <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded transition">Cancel</button>
              <button onClick={handleSave} disabled={loading} className="flex items-center gap-2 px-6 py-2 text-sm font-bold bg-blue-600 text-white rounded hover:bg-blue-700 transition shadow-sm">
                <Save size={16} /> {loading ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 px-6 py-2 text-sm font-bold bg-gray-900 text-white rounded hover:bg-black transition shadow-md">
              <Edit3 size={16} /> Edit Profile
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;