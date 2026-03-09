import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Smartphone, ArrowRight, Loader2 } from "lucide-react";

const SetupMFA = () => {
  const [qrCode, setQrCode] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("access");

  useEffect(() => {
    const getQR = async () => {
      try {
        const res = await axios.post("http://127.0.0.1:8000/api/generate-qr/", {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setQrCode(res.data.qr_code);
      } catch (err) {
        setError("Failed to load QR code. Please try again.");
      }
    };
    getQR();
  }, [token]);

  const handleVerifyAndEnable = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post("http://127.0.0.1:8000/api/verify-setup/", { otp }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert("MFA Enabled Successfully!");
      navigate("/profile");
    } catch (err) {
      setError("Invalid OTP. Please check your Authenticator app.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl shadow-lg p-8">
        <div className="text-center space-y-4">
          <div className="inline-flex p-3 bg-blue-50 rounded-full text-blue-600">
            <ShieldCheck size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Secure Your Account</h2>
          <p className="text-gray-500 text-sm">Scan this QR code with Microsoft Authenticator or Google Authenticator.</p>
        </div>

        <div className="mt-8 flex justify-center border-2 border-dashed border-gray-100 p-4 rounded-lg">
          {qrCode ? (
            <img src={`data:image/png;base64,${qrCode}`} alt="MFA QR Code" className="w-48 h-48" />
          ) : (
            <div className="w-48 h-48 flex items-center justify-center bg-gray-50">
              <Loader2 className="animate-spin text-gray-300" />
            </div>
          )}
        </div>

        <form onSubmit={handleVerifyAndEnable} className="mt-8 space-y-4">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Enter 6-Digit Code</label>
            <input 
              type="text"
              maxLength="6"
              className="w-full mt-1 p-3 text-center text-2xl tracking-[1em] font-mono border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              required
            />
          </div>
          {error && <p className="text-red-500 text-xs text-center font-medium">{error}</p>}
          <button 
            type="submit" 
            disabled={loading || !otp}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify & Activate"} <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetupMFA;