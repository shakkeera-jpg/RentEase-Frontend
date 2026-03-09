import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useProductStore from "../store/ProductStore";

const Payment = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { createBookingAndPayment, verifyPayment } = useProductStore();
  
  const { asset } = location.state || {};
  const [dates, setDates] = useState({ start_date: "", end_date: "" });
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  if (!asset) return <div className="p-20 text-center">Invalid session. <button onClick={() => navigate("/")}>Browse Products</button></div>;

  const calculateDays = () => {
    if (!dates.start_date || !dates.end_date) return 0;
    const diff = new Date(dates.end_date) - new Date(dates.start_date);
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const totalRent = calculateDays() * asset.price_per_day;
  const grandTotal = totalRent + Number(asset.deposit);

  const handleProcessPayment = async () => {
    // 1. Validation check
    if (calculateDays() <= 0) {
      return alert("Please select a valid date range (End date must be after Start date).");
    }

    const res = await createBookingAndPayment(asset.id, dates);
    
    if (res.success) {
      const options = {
        key: "rzp_test_S0HsyGKQpAn5eV", 
        amount: res.orderData.amount, // Amount in paise from backend
        currency: "INR",
        name: "RentEase Escrow",
        description: `Booking: ${asset.title}`,
        order_id: res.orderData.id, // Updated to .id to match your store's return
        handler: async (response) => {
          // Response contains: 
          // razorpay_payment_id, razorpay_order_id, razorpay_signature
          const isVerified = await verifyPayment(response);
          if (isVerified) {
            setPaymentSuccess(true);
          } else {
            alert("Payment verification failed. Please contact support.");
          }
        },
        prefill: {
          name: "User Name", // Ideally get this from your AuthStore
          email: "user@example.com",
        },
        theme: { color: "#2563eb" },
        // Handle modal closure
        modal: {
          ondismiss: function() {
            console.log("Checkout form closed");
          }
        }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.open();
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 flex flex-col lg:flex-row gap-12 pt-16 relative">
      
    
      {paymentSuccess && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[40px] max-w-md w-full p-10 text-center shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">
              ✓
            </div>
            
            <h2 className="text-3xl font-black text-slate-900 mb-4">Request Sent!</h2>
            
            <div className="space-y-4 text-slate-600 mb-8 text-sm leading-relaxed text-left bg-slate-50 p-6 rounded-2xl border border-slate-100">
              <p>Your request has been sent to the owner. <strong>You will get a reply within 24 hours.</strong></p>
              <p className="text-blue-600 italic">If the owner does not approve or respond within the timeframe, your full payment will be automatically refunded.</p>
            </div>

            <button 
              onClick={() => {
               
                navigate("/products", { replace: true });
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-2xl font-bold text-lg transition-transform active:scale-95 shadow-lg shadow-blue-100"
            >
              Back to Marketplace
            </button>
          </div>
        </div>
      )}

      
      <div className="flex-1 space-y-8">
        <h1 className="text-3xl font-black text-slate-900">Finalize Booking</h1>
        
        <div className="space-y-4">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">Select Rental Dates</label>
          <div className="grid grid-cols-2 gap-4">
            <input type="date" className="p-4 border-2 rounded-2xl focus:border-blue-500 outline-none transition-colors" onChange={(e) => setDates({...dates, start_date: e.target.value})} />
            <input type="date" className="p-4 border-2 rounded-2xl focus:border-blue-500 outline-none transition-colors" onChange={(e) => setDates({...dates, end_date: e.target.value})} />
          </div>
        </div>

        <div className="bg-slate-50 p-8 rounded-[30px] border border-slate-100 space-y-4">
          <div className="flex justify-between"><span>Rent ({calculateDays()} days)</span><span className="font-bold">₹{totalRent}</span></div>
          <div className="flex justify-between text-slate-500"><span>Security Deposit</span><span className="font-bold">₹{asset.deposit}</span></div>
          <div className="flex justify-between text-2xl font-black pt-4 border-t border-slate-200 text-blue-600">
            <span>Total Payable</span>
            <span>₹{grandTotal}</span>
          </div>
        </div>

        <button 
          onClick={handleProcessPayment}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-2xl font-black text-xl transition-all shadow-xl shadow-blue-100 active:scale-[0.98]"
        >
          Verify & Pay Now
        </button>
      </div>

      
      <div className="w-full lg:w-80 bg-white border border-slate-100 rounded-[30px] p-6 shadow-xl h-fit">
        <img src={`http://127.0.0.1:8000${asset.asset_image}`} className="w-full h-40 object-cover rounded-2xl mb-4" alt={asset.title} />
        <h2 className="font-bold text-lg text-slate-900">{asset.title}</h2>
        <p className="text-sm text-slate-500 mt-2">Lender: {asset.owner_details?.name}</p>
      </div>
    </div>
  );
};

export default Payment;