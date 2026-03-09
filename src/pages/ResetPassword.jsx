import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";

const ResetPassword = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { resetPassword, loading } = useAuthStore();

  const [formData, setFormData] = useState({
    email: location.state?.email || "", 
    otp: "",
    new_password: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await resetPassword(formData);
    if (res.success) {
      alert("Password reset successfully! Please login.");
      navigate("/login");
    } else {
      alert(res.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 font-sans p-4">
      <div className="bg-white p-8 rounded-[24px] shadow-sm w-full max-w-[340px] text-center border border-white">
        
        {/* Header */}
        <span className="text-blue-600 text-xl font-extrabold mb-1 block tracking-wider uppercase">
          REUSE & RETURN
        </span>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Reset Password</h2>
        <p className="text-slate-500 text-xs mb-6 leading-relaxed">
          Enter the code sent to <br />
          <span className="font-semibold text-slate-700">{formData.email}</span>
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          {/* OTP Input */}
          <input 
            type="text" 
            placeholder="6-digit OTP" 
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-center text-lg tracking-[0.5em] font-bold outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all placeholder:tracking-normal placeholder:font-normal placeholder:text-sm"
            maxLength="6"
            onChange={e => setFormData({...formData, otp: e.target.value})} 
            required 
          />
          
          {/* New Password Input */}
          <input 
            type="password" 
            placeholder="New Password" 
            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all"
            onChange={e => setFormData({...formData, new_password: e.target.value})} 
            required 
          />
          
          {/* Action Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold rounded-xl text-sm shadow-lg shadow-blue-200 hover:opacity-90 active:scale-95 transition-all disabled:opacity-70"
          >
            {loading ? "Resetting..." : "Update Password"}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 text-xs text-slate-400">
          Remembered your password?{" "}
          <span 
            onClick={() => navigate("/login")} 
            className="text-blue-600 cursor-pointer font-semibold hover:underline"
          >
            Back to Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default ResetPassword;