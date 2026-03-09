import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/ProfileStore";

const VerifyMfaLogin = () => {
    const [otp, setOtp] = useState("");
    const { verifyMfaLogin, loading, error } = useAuthStore();
    const { fetchProfile } = useProfileStore();
    const navigate = useNavigate();
    const email = localStorage.getItem("temp_mfa_email");

    const handleSubmit = async (e) => {
        e.preventDefault();
        const res = await verifyMfaLogin(email, otp);
        if (res.success) {
            const { tokens, name } = res.data;
            localStorage.setItem("access", tokens.access);
            localStorage.setItem("refresh", tokens.refresh);
            localStorage.setItem("name", name);
            localStorage.setItem("role", "USER");
            localStorage.removeItem("temp_mfa_email");
            await fetchProfile();
            navigate("/");
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
            <div className="bg-white p-10 rounded-2xl shadow-xl shadow-slate-200/60 text-center w-full max-w-[400px] border border-slate-100">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">MFA Verification</h2>
                <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                    Open your Authenticator app and enter the 6-digit code.
                </p>

                {error && (
                    <div className="mb-6 p-3 bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <input 
                        className="w-full p-4 rounded-xl border border-slate-300 bg-slate-50 text-2xl text-center tracking-[0.5em] font-mono focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all placeholder:tracking-normal placeholder:text-slate-300"
                        type="text" 
                        maxLength="6" 
                        placeholder="000000" 
                        value={otp} 
                        onChange={(e) => setOtp(e.target.value)} 
                    />
                    
                    <button 
                        className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Verifying...
                            </span>
                        ) : "Verify & Login"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default VerifyMfaLogin;