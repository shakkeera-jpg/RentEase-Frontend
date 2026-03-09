import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { startChat } from "../api/chatApi";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [asset, setAsset] = useState(null);
  const [loading, setLoading] = useState(true);

  const handleChat = async () => {
    const res = await startChat(asset.id);

    const conversationId = res.data.conversation_id;

    navigate(`/chat/${conversationId}`);
  };

  useEffect(() => {
    const fetchAsset = async () => {
      try {
        const token = localStorage.getItem("access");
        const res = await axios.get(`http://127.0.0.1:8000/api/rentals/assets/${id}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setAsset(res.data);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAsset();
  }, [id]);

  if (loading) return <div className="flex justify-center items-center min-h-screen">Loading details...</div>;
  if (!asset) return <div className="text-center p-20">Asset not found.</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-12 bg-white min-h-screen">
      <button onClick={() => navigate(-1)} className="mb-8 text-slate-400 hover:text-blue-600 transition-colors">
        ← Back to Gallery
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left: Visuals */}
        <div className="space-y-4">
          <div className="rounded-[40px] overflow-hidden shadow-2xl bg-slate-100 aspect-square">
            <img
              src={`http://127.0.0.1:8000${asset.asset_image}`}
              className="w-full h-full object-cover"
              alt={asset.title}
            />
          </div>
        </div>

        {/* Right: Deep Details */}
        <div className="flex flex-col space-y-10">
          <div>
            <span className="bg-blue-50 text-blue-600 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
              Available Now
            </span>
            <h1 className="text-5xl font-black text-slate-900 mt-4 leading-tight">{asset.title}</h1>
            <p className="text-3xl font-bold text-slate-800 mt-4">₹{asset.price_per_day} <span className="text-lg text-slate-400 font-normal">/ day</span></p>
          </div>

          {/* Owner Identity */}
          <div className="flex items-center gap-4 p-6 bg-slate-50 rounded-[30px] border border-slate-100">
            <div className="h-16 w-16 bg-gradient-to-br from-blue-500 to-blue-700 rounded-2xl flex items-center justify-center text-white text-2xl font-bold">
              {asset.owner_details?.name?.[0] || "O"}
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase font-black">Trusted Owner</p>
              <p className="text-xl font-bold text-slate-900">{asset.owner_details?.name}</p>
              <p className="text-sm text-slate-500 font-medium">Lending since {asset.owner_details?.joined}</p>
            </div>
          </div>

          {/* Deep Description */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-b pb-2">Product Description</h3>
            <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-line">
              {asset.description}
            </p>
          </div>

          {/* Rental Terms Preview */}
          <div className="grid grid-cols-2 gap-6 pt-4">
            <div className="p-4 border border-slate-100 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">Security Deposit</p>
              <p className="text-lg font-bold text-slate-800">₹{asset.deposit}</p>
            </div>
            <div className="p-4 border border-slate-100 rounded-2xl">
              <p className="text-[10px] font-bold text-slate-400 uppercase">City / Area</p>
              <p className="text-lg font-bold text-slate-800">{asset.city || "Not Specified"}</p>
            </div>

            <button onClick={handleChat}>
              Chat with Owner
            </button>
          </div>

          {/* CTA: Navigate to Payment */}
          <button
            onClick={() => navigate("/payment", { state: { asset } })}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-[25px] font-black text-2xl transition-all shadow-xl shadow-blue-200 active:scale-[0.98]"
          >
            Proceed to Rent
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;