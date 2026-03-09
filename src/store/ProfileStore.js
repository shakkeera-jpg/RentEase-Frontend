import { create } from "zustand";
import api from "../api/axios";

const useProfileStore = create((set, get) => ({
  profile: null,
  loading: false,

  fetchProfile: async () => {
    set({ loading: true });
    try {
      const res = await api.get("profile/");
      set({ profile: res.data, loading: false });
      return res.data;
    } catch (err) {
      set({ loading: false });
      return null;
    }
  },

  updateBasicDetails: async (data) => {
    set({ loading: true });
    try {
     
      const res = await api.put("profile/", data);
    
      set({ profile: res.data, loading: false }); 
      return { success: true };
    } catch (err) {
      set({ loading: false });
      return { success: false, error: err.response?.data };
    }
  },
  uploadID: async (file) => {
    const formData = new FormData();
    formData.append("id_document", file);
    try {
      await api.put("profile/verification/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      
      await get().fetchProfile();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.response?.data };
    }
  },
}));

export default useProfileStore;