import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { GoogleOAuthProvider } from "@react-oauth/google";

ReactDOM.createRoot(document.getElementById("root")).render(

  <BrowserRouter>
  <GoogleOAuthProvider clientId="974705624635-5a0ilus3ec95qebo3uog8f9aac4h7sm1.apps.googleusercontent.com">
    <App />
  </GoogleOAuthProvider>  
  </BrowserRouter>
);
