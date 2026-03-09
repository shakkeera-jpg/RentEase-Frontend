import React, { useEffect, useState } from "react";
import api from "../api/axios";
import useAuthStore from "../store/authStore";
import MyRequests from "../components/MyRequests";
import useProfileStore from "../store/ProfileStore";

const MyRentals = () => {
  const { user } = useAuthStore();
  const { profile, fetchProfile } = useProfileStore();
  const [assets, setAssets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    city: "",
    category: "",
    price_per_day: "",
    asset_image: null,
    available_from: "",
    available_to: "",
    deposit: "",
  });

  useEffect(() => {

  const refresh = () => {
    console.log("New request received → refreshing rentals");
    fetchData();
  };

  window.addEventListener("new_request", refresh);

  return () => {
    window.removeEventListener("new_request", refresh);
  };

}, []);

  const fetchData = async () => {
    try {
      const [assetRes, categoryRes] = await Promise.all([
        api.get("my-assets/"),
        api.get("categories/")
      ]);
      setAssets(assetRes.data);
      setCategories(categoryRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); fetchProfile(); }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleFileChange = (e) => {
    setFormData({ ...formData, asset_image: e.target.files[0] });
  };

  const handleEditClick = (asset) => {
    setEditingAssetId(asset.id);
    setFormData({
      title: asset.title,
      description: asset.description,
      city: asset.city,
      category: asset.category,
      price_per_day: asset.price_per_day,
      deposit: asset.deposit || "",
      available_from: asset.availability[0]?.available_from || "",
      available_to: asset.availability[0]?.available_to || "",
      asset_image: null,
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete this asset?")) {
      try {
        await api.delete(`my-assets/${id}/`);
        fetchData();
      } catch (error) {
        alert(error.response?.data?.detail || "Error deleting asset.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("category", formData.category);
    data.append("price_per_day", formData.price_per_day);
    data.append("deposit", formData.deposit);

    if (formData.asset_image) data.append("asset_image", formData.asset_image);

    data.append("availability", JSON.stringify([{
      available_from: formData.available_from,
      available_to: formData.available_to,
    }]));

    try {
      if (editingAssetId) {
        await api.put(`my-assets/${editingAssetId}/`, data);
      } else {
        await api.post("my-assets/", data);
      }
      closeModal();
      fetchData();
    } catch (error) {
      alert(error.response?.data?.detail || "Action failed. Check profile status.");
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAssetId(null);
    setFormData({
      title: "", description: "", city: "", category: "",
      price_per_day: "", asset_image: null, available_from: "", available_to: "", deposit: "",
    });
  };

  if (loading) return <div className="p-10 text-slate-600 font-medium">Loading...</div>;

  return (
    <div className="p-8 font-sans bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 m-0">My Rental Assets</h1>
          <p className="text-slate-500">Managing assets for <b className="text-slate-800">{user || "User"}</b></p>
        </div>
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors shadow-sm"
          onClick={() => setShowModal(true)}
        >
          + Add New Asset
        </button>
      </div>

      <MyRequests />

      {/* Modal Overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-[1000] backdrop-blur-sm p-4">
          <div className="bg-white p-8 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto shadow-xl">
            <h2 className="text-xl font-bold mb-6">{editingAssetId ? "Edit Asset" : "Add New Asset"}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Asset Title</label>
                <input className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" name="title" value={formData.title} onChange={handleInputChange} required />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Category</label>
                <select className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white" name="category" value={formData.category} onChange={handleInputChange} required>
                  <option value="">Select a category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Description</label>
                <textarea className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none h-20" name="description" value={formData.description} onChange={handleInputChange} required />
              </div>

              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">
                  Panchayat
                </label>
                <input
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-gray-100 cursor-not-allowed"
                  value={profile?.panchayat_name || ""}
                  disabled
                />

                <div className="flex-1">
                  <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Price/Day</label>
                  <input className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" type="number" name="price_per_day" value={formData.price_per_day} onChange={handleInputChange} required />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1 text-blue-600">Security Deposit</label>
                <input
                  className="w-full p-2.5 rounded-lg border border-blue-200 bg-blue-50 focus:ring-2 focus:ring-blue-500 outline-none"
                  type="number"
                  name="deposit"
                  value={formData.deposit}
                  onChange={handleInputChange}
                  placeholder="Refundable"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-1">Image {editingAssetId && "(Leave blank to keep current)"}</label>
                <input className="w-full p-2.5 rounded-lg border border-slate-300 text-sm file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" type="file" onChange={handleFileChange} accept="image/*" />
              </div>

              <label className="block text-xs font-bold text-slate-600 uppercase -mb-3">Availability Period</label>
              <div className="flex gap-4">
                <input className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" type="date" name="available_from" value={formData.available_from} onChange={handleInputChange} required />
                <input className="w-full p-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none" type="date" name="available_to" value={formData.available_to} onChange={handleInputChange} required />
              </div>

              <div className="flex gap-3 mt-6">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-bold transition-colors">Save Asset</button>
                <button type="button" onClick={closeModal} className="flex-1 bg-slate-500 hover:bg-slate-600 text-white py-2.5 rounded-lg font-bold transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Asset Grid */}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-6 mt-8">
        {assets.map((asset) => (
          <div key={asset.id} className="bg-white rounded-xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-shadow relative flex flex-col">
            <img
              src={asset.asset_image ? `http://127.0.0.1:8000${asset.asset_image}` : "https://via.placeholder.com/300x180"}
              alt={asset.title}
              className="w-full h-48 object-cover bg-slate-100"
            />
            <div className="p-5 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-slate-800 m-0 leading-tight">{asset.title}</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-600 px-2 py-1 rounded">
                  {categories.find(c => c.id === asset.category)?.name || "Asset"}
                </span>
              </div>
              <p className="text-slate-500 text-sm mb-4 flex items-center gap-1">📍 {asset.city}</p>
              <div className="text-xl font-black text-blue-600 mb-6">${asset.price_per_day} <span className="text-xs text-slate-400 font-normal">/ day</span></div>

              {/* Action Buttons */}
              <div className="flex gap-2 mt-auto">
                <button
                  onClick={() => handleEditClick(asset)}
                  className="flex-1 py-2 rounded-lg font-semibold border border-slate-200 text-blue-600 hover:bg-blue-50 transition-colors"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(asset.id)}
                  className="flex-1 py-2 rounded-lg font-semibold border border-slate-200 text-red-600 hover:bg-red-50 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default MyRentals;