import { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/authStore";
import useProfileStore from "../store/ProfileStore";
import { getFingerprint } from "../utils/fingerprint";
import { GoogleLogin } from "@react-oauth/google";

const Login = () => {
    const navigate = useNavigate();
    const { login, loading, error, googleLogin } = useAuthStore();
    const { fetchProfile } = useProfileStore();
    const [formData, setFormData] = useState({ email: "", password: "" });

    const handleGoogleSuccess = async (credentialResponse) => {
        const payload = {
            token: credentialResponse.credential,
            fingerprint: getFingerprint(),
        };
        
        const result = await googleLogin(payload);

        if (result.success) {
            if (result.data.mfa_required) {
                localStorage.setItem("temp_mfa_email", result.data.email);
                navigate("/verify-mfa-login");
                return;
            }

            if (result.agreementRequired) {
                navigate("/agreement");
                return;
            }

            const { role, tokens, otp_required, name } = result.data;

            if (role === "USER") {
                localStorage.clear();
                localStorage.setItem("name", name || "User");
                localStorage.setItem("access", tokens.access);
                localStorage.setItem("refresh", tokens.refresh);
                localStorage.setItem("role", "USER");

                useAuthStore.setState({
                    isAuthenticated: true,
                    user: name || "User",
                });

                const profileData = await fetchProfile();

                if (
                    profileData?.is_completed &&
                    (profileData?.verification_status === "PENDING" ||
                        profileData?.verification_status === "APPROVED")
                ) {
                    navigate("/");
                } else {
                    navigate("/profile");
                }
            } else if (role === "ADMIN") {
                if (otp_required === true) {
                    localStorage.setItem("admin_email", result.data.email);
                    navigate("/admin-verify-otp");
                } else {
                    localStorage.setItem("access", tokens.access);
                    localStorage.setItem("refresh", tokens.refresh);
                    localStorage.setItem("role", "ADMIN");
                    navigate("/admin/verification");
                }
            }
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        const payload = { ...formData, fingerprint: getFingerprint() };
        const result = await login(payload);

        if (result.success) {
            if (result.data.mfa_required) {
                localStorage.setItem("temp_mfa_email", result.data.email);
                navigate("/verifymfalogin");
                return;
            }

            if (result.agreementRequired) {
                navigate("/agreement");
                return;
            }

            const { role, tokens, otp_required, name } = result.data;

            if (role === "USER") {
                localStorage.clear();
                localStorage.setItem("name", name || "User");
                localStorage.setItem("access", tokens.access);
                localStorage.setItem("refresh", tokens.refresh);
                localStorage.setItem("role", "USER");

                useAuthStore.setState({
                    isAuthenticated: true,
                    user: name || "User"
                });

                const profileData = await fetchProfile();

                if (profileData?.is_completed &&
                    (profileData?.verification_status === "PENDING" ||
                        profileData?.verification_status === "APPROVED")) {
                    navigate("/");
                } else {
                    navigate("/profile");
                }
            }
            else if (role === "ADMIN") {
                if (otp_required === true) {
                    localStorage.setItem("admin_email", formData.email);
                    navigate("/admin-verify-otp");
                } else {
                    localStorage.setItem("access", tokens.access);
                    localStorage.setItem("refresh", tokens.refresh);
                    localStorage.setItem("role", "ADMIN");
                    navigate("/admin/verification");
                }
            }
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-blue-50 font-sans p-4">
            <div className="bg-white p-8 rounded-[20px] shadow-sm w-full max-w-[340px] text-center border border-gray-100">
                <span className="text-blue-600 text-xl font-extrabold mb-1 block tracking-wider uppercase">
                    REUSE & RETURN
                </span>
                <p className="text-slate-500 text-sm mb-6">Welcome back! Please login.</p>

                <form onSubmit={handleLogin} className="space-y-3">
                    {error && (
                        <div className="text-rose-600 text-xs mb-4 bg-rose-50 p-2 rounded-md border border-rose-100">
                            {error}
                        </div>
                    )}

                    <input
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                        type="email"
                        placeholder="Email Address"
                        required
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />

                    <input
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 transition-colors"
                        type="password"
                        placeholder="Password"
                        required
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />

                    <button 
                        disabled={loading}
                        className="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-600 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95 disabled:opacity-70"
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p className="mt-5 text-xs text-slate-400">
                    Don't have an account?{" "}
                    <span 
                        onClick={() => navigate("/register")} 
                        className="text-blue-600 cursor-pointer font-semibold hover:underline"
                    >
                        Sign Up
                    </span>
                </p>

                <div className="mt-5 flex justify-center">
                    <GoogleLogin
                        onSuccess={handleGoogleSuccess}
                        onError={() => console.log("Google Login Failed")}
                    />
                </div>

                <p className="mt-4">
                    <span
                        onClick={() => navigate("/forgot-password")}
                        className="text-blue-500 text-xs cursor-pointer font-medium hover:underline"
                    >
                        Forgot Password?
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Login;