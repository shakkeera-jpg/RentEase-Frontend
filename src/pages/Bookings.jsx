import React, { useEffect, useState } from "react";
import useProductStore from "../store/ProductStore";
import axios from "axios";

const Bookings = () => {
  const { updateRenterStatus } = useProductStore();
  const [rentals, setRentals] = useState([]);

  const fetchMyBookings = async () => {
    const token = localStorage.getItem("access");
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/my-rentals", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRentals(res.data);
    } catch (err) {
      console.error("Error fetching bookings", err);
    }
  };

  useEffect(() => { fetchMyBookings(); }, []);

  const handleAction = async (id, status) => {
    const success = await updateRenterStatus(id, status);
    if (success) fetchMyBookings();
  };

  return (
    <div className="p-8 max-w-6xl mx-auto min-h-screen">
      <h1 className="text-3xl font-black text-slate-900 mb-8">My Bookings</h1>
      
      <div className="grid gap-6">
        {rentals.map((item) => (
          <div key={item.id} className="bg-white p-6 rounded-[32px] border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-6">
              <img src={`http://127.0.0.1:8000${item.asset_image}`} className="w-24 h-24 object-cover rounded-2xl" alt="" />
              <div>
                <h2 className="text-xl font-bold text-slate-800">{item.asset_title}</h2>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Status:</span>
                  <span className="text-xs font-black text-blue-600 uppercase bg-blue-50 px-2 py-1 rounded-md">
                    {item.status.replace("_", " ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* BUTTON 1: Renter confirms delivery */}
              {item.status === "APPROVED" && (
                <button 
                  onClick={() => handleAction(item.id, "ACTIVE")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold shadow-lg shadow-blue-100 transition-all"
                >
                  Product Received
                </button>
              )}

              {/* BUTTON 2: Renter confirms return */}
              {item.status === "ACTIVE" && (
                <button 
                  onClick={() => handleAction(item.id, "RETURN_REQUESTED")}
                  className="bg-slate-900 hover:bg-black text-white px-6 py-3 rounded-2xl font-bold transition-all"
                >
                  Product Returned
                </button>
              )}

              {item.status === "RETURNED" && (
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-400 italic">Waiting for owner to finalize...</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Bookings;