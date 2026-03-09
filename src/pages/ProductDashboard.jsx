
import React, { useEffect, useState } from "react";
import useAssetStore from "../store/useAssetStore";

const MyAssetsDashboard = () => {
  const { myAssets, fetchMyAssets, addAsset, deleteAsset, loading, error } = useAssetStore();
  
  
  const [formData, setFormData] = useState({
    title: "", description: "", city: "", price_per_day: "",
    availability: [{ available_from: "", available_to: "" }]
  });

  useEffect(() => {
    fetchMyAssets();
  }, []);

  const handleDateChange = (index, field, value) => {
    const newAvailability = [...formData.availability];
    newAvailability[index][field] = value;
    setFormData({ ...formData, availability: newAvailability });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await addAsset(formData);
    if (result.success) alert("Asset added!");
  };

  return (
    <div style={{ padding: "40px", display: "flex", gap: "40px" }}>
      
      <div style={{ flex: 2 }}>
        <h2>My Listed Assets</h2>
        {loading && <p>Loading...</p>}
        {myAssets.length === 0 && <p>No assets listed yet.</p>}
        
        {myAssets.map(asset => (
          <div key={asset.id} style={{ border: "1px solid #ccc", padding: "15px", marginBottom: "10px", borderRadius: "8px" }}>
            <h3>{asset.title}</h3>
            <p>{asset.city} - ${asset.price_per_day}/day</p>
            <button onClick={() => deleteAsset(asset.id)} style={{ color: "red", border: "none", background: "none", cursor: "pointer" }}>
              Delete Asset
            </button>
          </div>
        ))}
      </div>

      
      <div style={{ flex: 1, background: "#f9f9f9", padding: "20px", borderRadius: "8px" }}>
        <h3>Add New Asset</h3>
        {error && <p style={{ color: "red" }}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <input placeholder="Title" required onChange={e => setFormData({...formData, title: e.target.value})} />
          <input placeholder="City" required onChange={e => setFormData({...formData, city: e.target.value})} />
          <input type="number" placeholder="Price per day" required onChange={e => setFormData({...formData, price_per_day: e.target.value})} />
          
          <p><strong>Availability Ranges</strong></p>
          {formData.availability.map((range, i) => (
            <div key={i} style={{ display: "flex", gap: "5px" }}>
              <input type="date" required onChange={e => handleDateChange(i, 'available_from', e.target.value)} />
              <input type="date" required onChange={e => handleDateChange(i, 'available_to', e.target.value)} />
            </div>
          ))}
          
          <button type="submit" style={{ background: "black", color: "white", padding: "10px", marginTop: "10px", cursor: "pointer" }}>
            List Asset
          </button>
        </form>
      </div>
    </div>
  );
};

export default MyAssetsDashboard;