import { create } from "zustand";
import axios from "axios";

const useProductStore = create((set, get) => ({
  products: [],
  ownerRequests: [],
  loading: false,

  fetchProducts: async () => {
    set({ loading: true });
    try {
      const token = localStorage.getItem("access");
      const res = await axios.get("http://127.0.0.1:8000/api/assets/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ products: res.data, loading: false });
    } catch (err) {
      set({ loading: false });
      console.error("Error fetching products", err);
    }
  },

  fetchOwnerRequests: async () => {
    try {
      const token = localStorage.getItem("access");
      const res = await axios.get("http://127.0.0.1:8000/api/owner/requests/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      set({ ownerRequests: res.data });
    } catch (err) {
      console.error("Error fetching owner requests", err);
    }
  },

  manageRequest: async (bookingId, action) => {
    try {
      const token = localStorage.getItem("access");
      await axios.post(`http://127.0.0.1:8000/api/owner-action/${bookingId}/`,
        { action },
        { headers: { Authorization: `Bearer ${token}` } });

      set((state) => ({
        ownerRequests: state.ownerRequests.map(req =>
          req.id === bookingId ? { ...req, status: action === "approve" ? "APPROVED" : "REJECTED" } : req
        )
      }));
      alert(`Request ${action}ed successfully`);
    } catch (err) {
      alert(err.response?.data?.error || "Action failed");
    }
  },

  createBookingAndPayment: async (assetId, dates) => {
    try {
      const token = localStorage.getItem("access");

      // 1. Create the Booking entry (booking.urls)
      const bookingRes = await axios.post(
        "http://127.0.0.1:8000/api/create/",
        { asset: assetId, ...dates },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const bookingId = bookingRes.data.booking_id;

      // 2. Create Razorpay Order (payments.urls - uses 'payment/' prefix)
      const paymentRes = await axios.post(
        `http://127.0.0.1:8000/api/payment/create/${bookingId}/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      return {
        success: true,
        orderData: {
          id: paymentRes.data.order_id,
          amount: paymentRes.data.amount
        },
        bookingId: bookingId
      };
    } catch (err) {
      alert(err.response?.data?.error || "Booking failed");
      return { success: false };
    }
  },

  verifyPayment: async (paymentData) => {
    try {
      const token = localStorage.getItem("access");
      // Matches path('api/payment/', include('payments.urls')) -> path('verify/')
      await axios.post(
        "http://127.0.0.1:8000/api/payment/verify/",
        paymentData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return true;
    } catch (err) {
      console.error("Verification failed", err);
      return false;
    }
  },

  finalizeBooking: async (bookingId, penalty) => {
    try {
      const token = localStorage.getItem("access");
      const res = await axios.post(`http://127.0.0.1:8000/api/finalize/${bookingId}/`, { penalty }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update local state to hide the button after finalization
      set((state) => ({
        ownerRequests: state.ownerRequests.map(req =>
          req.id === bookingId ? { ...req, status: "COMPLETED" } : req
        )
      }));

      alert(res.data.message);
      return true;
    } catch (err) {
      alert(err.response?.data?.error || "Finalization failed");
      return false;
    }
  },

updateRenterStatus: async (bookingId, newStatus) => {
    try {
        const token = localStorage.getItem("access");
        const res = await axios.post(
            `http://127.0.0.1:8000/api/update-status/${bookingId}/`, 
            { status: newStatus },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return true;
    } catch (err) {
        console.error("Status update failed:", err.response?.data);
        return false;
    }
},

  cancelBooking: async (bookingId) => {
    try {
      const token = localStorage.getItem("access");
      const res = await axios.post(`http://127.0.0.1:8000/api/cancel/${bookingId}/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert(res.data.message);
      return true;
    } catch (err) {
      alert(err.response?.data?.error || "Cancellation failed");
      return false;
    }
  }
}));

export default useProductStore;