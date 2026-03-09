import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000/api/",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access");
  const publicEndpoints = ["login/", "register/", "verify-email-otp/", "admin-verify-otp/","forgot-password/", 
    "reset-password/"];

  
  const isPublic = publicEndpoints.some((url) => config.url.endsWith(url));

  if (token && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;