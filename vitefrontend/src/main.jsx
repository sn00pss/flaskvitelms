import React from "react";
import ReactDOM from "react-dom/client";
import App from "./app/App.jsx";
import "./sw/sw-register";            // PWA service worker registration
import "./styles/global.css";         // Tailwind v4 + your custom styles

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);