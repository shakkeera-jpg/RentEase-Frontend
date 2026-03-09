import React, { useEffect, useState } from "react";

const OwnerBankDetailsPage = () => {
  const [form, setForm] = useState({
    account_holder_name: "",
    bank_name: "",
    account_number: "",
    ifsc_code: "",
    upi_id: "",
  });

  const [isVerified, setIsVerified] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false); // New state to toggle view

  const token = localStorage.getItem("access");

  useEffect(() => {
    fetchBankDetails();
  }, []);

  const fetchBankDetails = async () => {
    try {
      const res = await fetch("http://127.0.0.1:8000/api/owner/bank-details/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        const data = await res.json();
        if (data.account_holder_name) {
          setForm(data);
          setIsVerified(data.is_verified);
          setIsEditing(false); // If data exists, show the details view
        } else {
          setIsEditing(true); // If no data, show the form
        }
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://127.0.0.1:8000/api/owner/bank-details/", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ error: "Server error" }));
        alert(errorData.error || "Something went wrong");
        return;
      }

      const data = await res.json();
      alert("Bank details saved successfully!");
      setIsVerified(data.is_verified);
      setIsEditing(false); // Switch back to detail view
    } catch (err) {
      alert("Could not connect to the server.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Header Section */}
        <div className="p-8 border-b border-slate-100 bg-white flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">Bank Account</h2>
            <p className="text-slate-500 text-sm mt-1">Manage your payout destination</p>
          </div>
          {!isEditing && !isVerified && (
            <button 
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 text-sm font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
              Edit Details
            </button>
          )}
        </div>

        <div className="p-8">
          {isVerified && (
            <div className="mb-8 flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-sm font-semibold">
              <span>✔</span> Verified. Editing disabled for security.
            </div>
          )}

          {isEditing ? (
            /* FORM VIEW */
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Account Holder</label>
                  <input type="text" name="account_holder_name" value={form.account_holder_name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:border-blue-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Bank Name</label>
                    <input type="text" name="bank_name" value={form.bank_name} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:border-blue-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">IFSC Code</label>
                    <input type="text" name="ifsc_code" value={form.ifsc_code} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:border-blue-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Account Number</label>
                  <input type="text" name="account_number" value={form.account_number} onChange={handleChange} required className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 font-mono focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg hover:bg-blue-700 transition-all active:scale-[0.98]">
                  Save Details
                </button>
                {form.account_holder_name && (
                  <button type="button" onClick={() => setIsEditing(false)} className="px-6 py-4 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-all">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            /* DETAILS VIEW (The Card) */
            <div className="space-y-6">
              <div className="p-6 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl text-white shadow-xl relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{form.bank_name}</p>
                  <p className="text-2xl font-mono mt-4 tracking-wider">
                    {form.account_number.replace(/\d(?=\d{4})/g, "•")}
                  </p>
                  <div className="flex justify-between mt-8 items-end">
                    <div>
                      <p className="text-slate-400 text-[10px] uppercase font-bold">Account Holder</p>
                      <p className="font-semibold tracking-wide uppercase">{form.account_holder_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-slate-400 text-[10px] uppercase font-bold">IFSC</p>
                      <p className="font-mono text-sm">{form.ifsc_code}</p>
                    </div>
                  </div>
                </div>
                {/* Decorative Circles */}
                <div className="absolute -right-4 -bottom-4 w-24 h-24 bg-white/5 rounded-full"></div>
                <div className="absolute right-8 top-8 w-12 h-12 bg-white/5 rounded-full"></div>
              </div>

              {form.upi_id && (
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 text-sm font-medium">UPI ID</span>
                  <span className="text-slate-800 font-bold font-mono">{form.upi_id}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OwnerBankDetailsPage;