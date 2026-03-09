import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import useAuthStore from "../store/authStore";
import { connectSocket } from "../services/Socket";

import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "../firebase";

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {

    const accessToken = localStorage.getItem("access");

    console.log("DEBUG: Home Component useEffect triggered!");
    console.log("DEBUG: Auth Status:", { isAuthenticated, hasToken: !!accessToken });


    if (!isAuthenticated || !accessToken) {
      console.log("DEBUG: Logic halted - User not fully logged in or token missing.");
      return;
    }


    connectSocket(accessToken);

    const setupFCM = async () => {
      try {
        console.log("DEBUG: Starting FCM Setup...");


        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          console.warn("DEBUG: Notification permission denied.");
          return;
        }


        const fcmToken = await getToken(messaging, {
          vapidKey: "BLPdeSng1cHGdE7iqDN-E0QM8zORR55i-wwx8aSuTTVn7-su2vyYQ5WvueN1cn2MpBWEeErFL7Xu6o-ByHDygiI"
        });

        if (!fcmToken) {
          console.error("DEBUG: No FCM token generated.");
          return;
        }

        console.log("DEBUG: FCM Token retrieved:", fcmToken);


        console.log("DEBUG: Triggering API Call to save token...");
        const response = await axios.post(
          "http://127.0.0.1:8000/api/save-fcm-token/",
          { device_token: fcmToken },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        console.log("DEBUG: API Success! Token saved to DB:", response.data);

      } catch (error) {
        console.error("DEBUG: FCM Flow Error:", error.response?.data || error.message);
      }
    };

    setupFCM();


    const audio = new Audio("/notification.mp3");

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log("FCM Event:", payload);

      const eventType = payload?.data?.event_type;

      if (payload.notification) {
        new Notification(payload.notification.title, {
          body: payload.notification.body,
          icon: "/logo192.png"
        });
      }

      audio.play();

      switch (eventType) {

        case "RENT_REQUEST_CREATED":
          window.dispatchEvent(new Event("new_request"));
          window.dispatchEvent(new Event("new_notification"));
          break;

        case "RENT_REQUEST_APPROVED":
          window.dispatchEvent(new Event("request_approved"));
          window.dispatchEvent(new Event("new_notification"));
          break;

        case "RENT_REQUEST_REJECTED":
          window.dispatchEvent(new Event("request_rejected"));
          window.dispatchEvent(new Event("new_notification"));
          break;

        default:
          window.dispatchEvent(new Event("new_notification"));
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };


  }, [isAuthenticated]);

  const handleDashboardClick = () => {
    if (isAuthenticated) {
      navigate("/my-rentals");
    } else {
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-10 font-sans text-center">
      <div className="max-w-3xl">
        <h1 className="text-5xl md:text-6xl font-extrabold text-slate-900 mb-5 leading-tight tracking-tight">
          REUSE & RETURN
        </h1>

        <p className="text-lg md:text-xl text-slate-500 mb-10 leading-relaxed">
          Welcome to the future of sustainable sharing. Our platform allows you
          to rent high-quality assets easily and securely.
        </p>

        <div className="flex flex-wrap justify-center gap-5">
          <button
            onClick={handleDashboardClick}
            className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-lg font-semibold"
          >
            {isAuthenticated ? "Go to Dashboard" : "Login to Start"}
          </button>

          <button
            onClick={() => navigate("/products")}
            className="bg-white text-blue-600 border-2 border-blue-600 px-7 py-3.5 rounded-lg font-semibold"
          >
            Explore Products
          </button>
        </div>
      </div>
    </div>
  );
};

export default Home;