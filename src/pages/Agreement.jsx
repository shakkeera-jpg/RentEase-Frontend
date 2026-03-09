import React from 'react';
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/ProfileStore";

const Agreement = () => {
  const navigate = useNavigate();
  
  const { acceptAgreement, loading } = useAuthStore();
  const { fetchProfile } = useProfileStore();

  const handleAccept = async () => {
    const result = await acceptAgreement();
    
    if (result && result.success) {
      localStorage.setItem("access", result.data.tokens.access);
      localStorage.setItem("refresh", result.data.tokens.refresh);
      localStorage.setItem("role", "USER");
      
      const profileData = await fetchProfile();
      
      if (profileData?.is_completed) {
          navigate("/user/dashboard");
      } else {
          navigate("/profile"); 
      }
    } else {
      alert("Failed to accept agreement. Please try logging in again.");
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-slate-100 text-center">
        {/* Icon/Header */}
        <div className="mb-6 inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-full">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-slate-800 mb-4">
          Terms and Conditions
        </h1>
        
        <p className="text-slate-600 mb-8 leading-relaxed">
          To provide you with a secure experience, please review and accept our 
          updated terms of service to complete your login.
        </p>

        <div className="space-y-4">
          <button 
            onClick={handleAccept} 
            disabled={loading}
            className={`w-full py-3.5 px-6 rounded-xl font-semibold text-white transition-all duration-200 
              ${loading 
                ? "bg-slate-400 cursor-not-allowed" 
                : "bg-blue-600 hover:bg-blue-700 active:scale-[0.98] shadow-lg shadow-blue-200"
              }`}
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </span>
            ) : (
              "I Accept & Login"
            )}
          </button>

          <button 
            onClick={() => navigate("/login")}
            className="w-full py-3 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default Agreement;