import axios from "./axios";


export const registerAPI = (data) =>
  axios.post("register/", data);


export const verifyOtpAPI = (data) =>
  axios.post("verify-email-otp/", data);


export const loginAPI = (data) =>
  axios.post("login/", data);

export const googleLoginAPI = (data) => {
  return api.post("auth/google/", data);
};