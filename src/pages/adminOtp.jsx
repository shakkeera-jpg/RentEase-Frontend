import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const AdminOtp = () => {
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();
  const email = localStorage.getItem("admin_email");

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("admin-verify-otp/", { email, otp });

      localStorage.setItem("access", res.data.tokens.access);
      localStorage.setItem("refresh", res.data.tokens.refresh);
      localStorage.setItem("role", "ADMIN");

      localStorage.removeItem("admin_email");

      navigate("/admin/verification");
    } catch (err) {
      alert(err.response?.data?.error || "Invalid OTP");
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-slate-100 p-4">
      <div className="bg-white p-10 rounded-2xl shadow-lg text-center w-full max-w-md">
        <h2 className="text-xl font-bold mb-2 text-slate-800">
          Admin Security Check
        </h2>
        <p className="text-sm text-slate-500 mb-6">
          Please enter the OTP sent to <span className="font-semibold">{email}</span>
        </p>
        
        <form onSubmit={handleVerify} className="space-y-4">
          <input
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-center tracking-widest text-lg"
            type="text"
            placeholder="6-digit OTP"
            maxLength="6"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />
          <button
            type="submit"
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors shadow-md active:transform active:scale-[0.98]"
          >
            Verify & Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminOtp;