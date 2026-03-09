import { initializeApp } from "firebase/app";
import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyD3qcja2lbwKcPsqecbEcYsInWyxm5jXHg",
  authDomain: "rentease-3cf26.firebaseapp.com",
  projectId: "rentease-3cf26",
  storageBucket: "rentease-3cf26.firebasestorage.app",
  messagingSenderId: "78195206223",
  appId: "1:78195206223:web:cf188b0d5f3f1ca25b223a",
};

const app = initializeApp(firebaseConfig);
export const messaging = getMessaging(app);
