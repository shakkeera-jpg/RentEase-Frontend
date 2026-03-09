import { useState } from "react";
import useAuthStore from "../store/authStore";
import { useNavigate } from "react-router-dom";
import { getFingerprint } from "../utils/fingerprint";

const Register = () => {
  const { register, verifyOtp, loading, error, otpStep } = useAuthStore();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm_password: "",
    otp: "",
  });

  const handleRegister = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm_password) {
      alert("Passwords do not match");
      return;
    }
    await register({ ...form, fingerprint: getFingerprint() });
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const success = await verifyOtp({ email: form.email, otp: form.otp });
    if (success) navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 font-sans p-4">
      <div className="bg-white p-6 pb-8 rounded-[20px] shadow-sm w-full max-w-[340px] text-center border border-white">
        <span className="text-blue-600 text-xl font-extrabold mb-1 block tracking-wider">
          REUSE & RETURN
        </span>
        <p className="text-slate-500 text-sm mb-5">
          {otpStep ? "Verify your email" : "Join our community"}
        </p>

        <form onSubmit={otpStep ? handleVerifyOtp : handleRegister} className="space-y-2.5">
          {!otpStep ? (
            <>
              <input
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                placeholder="Full Name"
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                type="email"
                placeholder="Email"
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <input
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                type="password"
                placeholder="Password"
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              <input
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                type="password"
                placeholder="Confirm"
                onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
              />
            </>
          ) : (
            <input
              className="w-full px-4 py-3 rounded-xl border-2 border-blue-500 bg-slate-50 text-center text-xl tracking-[5px] outline-none font-bold"
              placeholder="000000"
              maxLength="6"
              onChange={(e) => setForm({ ...form, otp: e.target.value })}
            />
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl text-sm shadow-md shadow-orange-200 active:scale-95 transition-all disabled:opacity-70 mt-1"
          >
            {loading ? "..." : otpStep ? "Verify" : "Register"}
          </button>

          {error && (
            <p className="text-red-500 text-[11px] mt-2 bg-red-50 py-1 rounded border border-red-100">
              {error}
            </p>
          )}
        </form>

        <p className="mt-4 text-xs text-slate-400">
          Have an account?{" "}
          <span
            onClick={() => navigate("/login")}
            className="text-blue-600 cursor-pointer font-semibold hover:underline"
          >
            Log In
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;