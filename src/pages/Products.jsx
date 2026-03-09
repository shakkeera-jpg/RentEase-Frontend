import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import useProductStore from "../store/ProductStore";

const Products = () => {
  const { products, fetchProducts, loading } = useProductStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return (
    <div className="p-8 bg-slate-50 min-h-screen">
      <header className="mb-10 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900">Available Assets</h1>
        <p className="text-slate-500 mt-2">Find what you need, rent it securely.</p>
      </header>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <div 
              key={p.id} 
              
              className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200 relative transition-all ${
                !p.is_available ? "opacity-75" : "hover:shadow-md"
              }`}
            >
              
              {!p.is_available && (
                <div className="absolute inset-0 z-10 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center">
                  <div className="bg-white/90 px-4 py-2 rounded-full shadow-xl">
                    <span className="text-red-600 font-black text-xs uppercase tracking-tighter">
                      Unavailable / Pending
                    </span>
                  </div>
                </div>
              )}

              <img 
                src={`http://127.0.0.1:8000${p.asset_image}`} 
                className={`h-48 w-full object-cover ${!p.is_available ? "grayscale" : ""}`} 
                alt={p.title} 
              />
              
              <div className="p-4">
                <h3 className="font-bold text-slate-800">{p.title}</h3>
                
                <div className="flex justify-between items-center mt-4">
                  <span className={`${p.is_available ? "text-blue-600" : "text-slate-400"} font-bold`}>
                    ₹{p.price_per_day}/day
                  </span>

                  {/* 3. DISABLE BUTTON IF UNAVAILABLE */}
                  <button 
                    onClick={() => navigate(`/product/${p.id}`)}
                    disabled={!p.is_available}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                      p.is_available 
                        ? "bg-slate-900 text-white hover:bg-black" 
                        : "bg-slate-200 text-slate-400 cursor-not-allowed"
                    }`}
                  >
                    {p.is_available ? "View Details" : "Locked"}
                  </button>
                </div>

                {!p.is_available && (
                  <p className="text-[10px] text-red-500 mt-2 font-semibold">
                    This item is currently awaiting owner approval.
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;