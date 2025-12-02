// main.jsx
// Entry point for the Weather Voice Assistant React application.
// Imports React library, ReactDOM for rendering, the main App component, and global styles.
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// ReactDOM = renders the App component within a StrictMode wrapper for highlighting potential problems in the application.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
